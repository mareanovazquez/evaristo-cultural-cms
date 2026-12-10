import { existsSync } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import express, { type NextFunction, type Request, type RequestHandler, type Response } from "express";
import helmet from "helmet";
import { obtenerClientePrisma, type PrismaClient } from "@evaristo/compartido/db";
import { tienePermiso } from "@evaristo/compartido/permisos";
import { crearAuth, type OpcionesAuth } from "./auth/rutas.js";
import { repositorioPrisma } from "./auth/repositorio.js";
import { recuperacionDesdeEntorno } from "./auth/recuperacion.js";
import { crearRutasAdminArticulos } from "./admin/articulos.js";
import { crearRutasAdminAutores } from "./admin/autores.js";
import { crearRutasAdminBanner } from "./admin/banner.js";
import { crearRutasAdminClasificacion } from "./admin/clasificacion.js";
import { crearRutasAdminEdicion } from "./admin/edicion.js";
import { crearRutasAdminImagenes } from "./admin/imagenes.js";
import { crearRutasAdminPublicacion } from "./admin/publicacion.js";
import { crearRutasAdminRespaldos } from "./admin/respaldos.js";
import { crearRutasAdminRevision } from "./admin/revision.js";
import { crearRutasAdminSitio } from "./admin/sitio.js";
import { crearRutasAdminUsuarios } from "./admin/usuarios.js";
import { crearRedireccionBarraFinal } from "./barra-final.js";
import { crearRutasContacto, envioDesdeEntorno, type OpcionesContacto } from "./contacto.js";
import { crearManejadorMedia } from "./media.js";
import { destinoCategoriaWp, cargarMapeo } from "@evaristo/compartido/taxonomia";
import { cargarEtiquetasWp, rutaWordPress } from "@evaristo/compartido/rutas-wordpress";
import { crearManejadorRedirecciones } from "./redirecciones.js";
import { cabecerasDelPanel, cabecerasDelSitio, confiarEnProxy } from "./seguridad.js";

// Salida de `npm run build:sitio` (adaptador de Node de Astro, modo middleware).
const dirSitioCompilado = fileURLToPath(new URL("../../sitio/dist/", import.meta.url));
const dirCliente = `${dirSitioCompilado}client/`;
const entradaServidor = `${dirSitioCompilado}server/entry.mjs`;

// Salida de `npm run build:panel` (Vite). Se comprueba en cada pedido, así no hace falta reiniciar.
const dirPanelCompilado = fileURLToPath(new URL("../../panel/dist/", import.meta.url));
const indicePanel = `${dirPanelCompilado}index.html`;

type ManejadorAstro = (req: Request, res: Response, next: NextFunction) => void;

export interface OpcionesApp {
  /** Carpeta de los originales de las imágenes. Por defecto, la variable MEDIA_DIR. */
  dirMedia?: string | undefined;
  /** Carpeta de las imágenes subidas desde el panel. Por defecto, la variable MEDIA_DIR_SUBIDAS. */
  dirSubidas?: string | undefined;
  /** Caché en disco de las variantes de tamaño (decisión 83). Por defecto, la variable MEDIA_DIR_VARIANTES; sin ella, ?w se ignora. */
  dirVariantes?: string | undefined;
  /** Carpeta de los respaldos diarios (la de despliegue/respaldar.sh). Por defecto, la variable RESPALDOS_DIR; sin ella, no hay respaldos para bajar. */
  dirRespaldos?: string | undefined;
  /** Para las pruebas: reemplaza partes de la autenticación (repositorio, límite de intentos, cookie Secure). */
  auth?: Partial<OpcionesAuth>;
  /** Proxies de confianza (ver `confiarEnProxy`). Por defecto, la variable TRUST_PROXY; sin ella, ninguno. */
  proxy?: boolean | number | string;
  /** Formulario de contacto (envío y límite). Por defecto, el envío según el entorno (`envioDesdeEntorno`). */
  contacto?: OpcionesContacto;
}

export function crearApp(prisma: PrismaClient = obtenerClientePrisma(), opciones: OpcionesApp = {}): express.Express {
  const app = express();
  // Dirección real de quien visita (la usa el límite de intentos de ingreso): solo se lee de los encabezados del proxy si se declaró uno.
  app.set("trust proxy", "proxy" in opciones ? opciones.proxy : confiarEnProxy(process.env["TRUST_PROXY"]));
  const produccion = process.env["NODE_ENV"] === "production";
  const dirSubidas = "dirSubidas" in opciones ? opciones.dirSubidas : process.env["MEDIA_DIR_SUBIDAS"] || undefined;

  // Se carga una sola vez, la primera vez que hace falta y existe el build.
  let manejadorAstro: ManejadorAstro | undefined;
  async function cargarManejadorAstro(): Promise<ManejadorAstro | undefined> {
    if (manejadorAstro) return manejadorAstro;
    if (!existsSync(entradaServidor)) return undefined;
    const modulo = (await import(pathToFileURL(entradaServidor).href)) as { handler: ManejadorAstro };
    manejadorAstro = modulo.handler;
    return manejadorAstro;
  }

  // (1) No anunciar el framework.
  app.use((_req, res, next) => {
    res.removeHeader("X-Powered-By");
    next();
  });

  // (2) API: cabeceras de seguridad, JSON con límite (un cuerpo grande de artículo ronda los 120 KB) e ingreso/sesiones.
  app.use("/api", helmet());
  app.use("/api", express.json({ limit: "2mb" }));
  const auth = crearAuth({
    repo: repositorioPrisma(prisma),
    seguro: process.env["NODE_ENV"] === "production",
    // Recuperación de contraseña: por correo con el SMTP del .env (en desarrollo, sin SMTP, el enlace va a la consola).
    recuperacion: { enviar: recuperacionDesdeEntorno() },
    ...opciones.auth,
  });
  app.use("/api/auth", auth.router);
  // Rutas del panel: hace falta una sesión, que el pedido venga del propio sitio y que la persona ya tenga una contraseña propia.
  app.use("/api/admin", auth.protegerOrigen, auth.cargarSesion, auth.exigirSesion, auth.exigirClaveAlDia);
  // Un Redactor solo toca los artículos que creó; lo ajeno (y lo migrado, que no tiene creador) responde 404 para no revelar que existe.
  app.use("/api/admin/articulos/:id", async (req, res, next) => {
    try {
      if (tienePermiso(req.usuario!.rol, "articulos.gestionar.ajenos")) return void next();
      const id = Number(req.params["id"]);
      const fila = Number.isInteger(id) && id > 0 ? await prisma.articulo.findUnique({ where: { id }, select: { creadoPorId: true } }) : null;
      if (!fila || fila.creadoPorId !== req.usuario!.id) return void res.status(404).json({ estado: "error", mensaje: "No encontramos ese artículo." });
      next();
    } catch (e) {
      next(e);
    }
  });
  // Secciones y categorías: solo el administrador.
  app.use(["/api/admin/secciones", "/api/admin/categorias"], auth.exigirPermiso("clasificacion.gestionar"));
  // Topbar y banner del sitio: solo el administrador.
  app.use(["/api/admin/sitio", "/api/admin/banner"], auth.exigirPermiso("sitio.configurar"));
  // Bajar los respaldos diarios: solo el administrador.
  app.use("/api/admin/respaldos", auth.exigirPermiso("respaldos.descargar"));
  // Herramientas de revisión de la migración: editor y administrador.
  app.use("/api/admin/revision", auth.exigirPermiso("revision.usar"));
  // Borrar imágenes de la biblioteca: editor y administrador.
  app.delete("/api/admin/imagenes/:id", auth.exigirPermiso("imagenes.borrar"));
  app.use("/api/admin", crearRutasAdminUsuarios(prisma, auth.exigirPermiso("usuarios.gestionar")), crearRutasAdminAutores(prisma), crearRutasAdminClasificacion(prisma), crearRutasAdminRevision(prisma), crearRutasAdminSitio(prisma), crearRutasAdminBanner(prisma, { dirSubidas }), crearRutasAdminRespaldos({ dir: "dirRespaldos" in opciones ? opciones.dirRespaldos : process.env["RESPALDOS_DIR"] || undefined }), crearRutasAdminArticulos(prisma), crearRutasAdminEdicion(prisma), crearRutasAdminPublicacion(prisma), crearRutasAdminImagenes(prisma, { dirSubidas }));

  // Formulario de contacto del sitio público (no necesita sesión; sí que el pedido venga del propio sitio).
  app.use("/api/contacto", crearRutasContacto(opciones.contacto ?? { enviar: envioDesdeEntorno() }));

  app.get("/api/salud", async (_req, res) => {
    try {
      const filas = await prisma.pruebaConexion.count();
      res.json({ estado: "ok", filas });
    } catch {
      res.status(503).json({ estado: "error" });
    }
  });

  // (2b) Cualquier otra ruta bajo /api: 404 en JSON.
  app.use("/api", (_req, res) => {
    res.status(404).json({ estado: "error", mensaje: "No encontrado" });
  });

  // (3) Panel de administración (React + Vite) en /admin. Va antes que Astro.
  const archivosPanel = express.static(dirPanelCompilado, { index: false, fallthrough: true });
  app.use("/admin", cabecerasDelPanel(produccion), (req, res, next) => {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");

    // /admin sin barra final redirige a /admin/ (conservando la consulta).
    const [ruta = "", consulta] = req.originalUrl.split("?");
    if (ruta === "/admin") {
      res.redirect(301, consulta === undefined ? "/admin/" : `/admin/?${consulta}`);
      return;
    }

    if (!existsSync(indicePanel)) {
      res
        .status(503)
        .type("text/plain; charset=utf-8")
        .send("Falta compilar el panel: corré npm run build:panel");
      return;
    }

    archivosPanel(req, res, (error?: unknown) => {
      if (error) {
        next(error);
        return;
      }
      // Rutas internas del panel (sin extensión): siempre el index.html.
      const esLectura = req.method === "GET" || req.method === "HEAD";
      if (!esLectura || extname(req.path) !== "") {
        res.status(404).type("text/plain; charset=utf-8").send("No encontrado");
        return;
      }
      res.sendFile(indicePanel, (errorEnvio) => {
        if (errorEnvio) next(errorEnvio);
      });
    });
  });

  // (3a) Cabeceras de seguridad del sitio público (todo lo que no es /api ni /admin).
  app.use(cabecerasDelSitio(produccion));

  // (3b) Imágenes de la biblioteca: /media/<clave>. Va antes que los estáticos y el SSR.
  app.use(
    "/media",
    crearManejadorMedia({
      dirMedia: "dirMedia" in opciones ? opciones.dirMedia : process.env["MEDIA_DIR"] || undefined,
      dirSubidas,
      dirVariantes: "dirVariantes" in opciones ? opciones.dirVariantes : process.env["MEDIA_DIR_VARIANTES"] || undefined,
      // select explícito: solo lo que la ruta necesita
      buscar: (clave) => prisma.imagen.findMany({ where: { clave }, select: { clave: true, tipoMime: true, hash: true, ancho: true } }),
    }),
  );

  // (4) Archivos estáticos del cliente de Astro y, para todo lo demás, el SSR de Astro.
  app.use(express.static(dirCliente));

  // (4b) Redirecciones 301 de las URLs viejas de WordPress. Después de los estáticos (los archivos no consultan la base) y antes del SSR.
  // Las /category/<slug>/ de WordPress se resuelven con el mapeo de taxonomías (cada una tiene su `destino`), sin consultar la base.
  const mapeoTaxonomias = cargarMapeo();
  // Las 5.959 etiquetas de WordPress (slug → nombre), para mandar /tag/<slug>/ al buscador. Se cargan una vez, en memoria.
  const etiquetasWp = cargarEtiquetasWp();
  app.use(
    crearManejadorRedirecciones(
      (candidatos) =>
        prisma.redireccion.findMany({
          where: { origen: { in: candidatos } },
          select: {
            origen: true,
            tipo: true,
            codigo: true,
            destino: true,
            articulo: { select: { slug: true, estado: true, publicadoEn: true } },
            autor: { select: { slug: true, soloTexto: true } },
          },
        }),
      (ruta) => destinoCategoriaWp(ruta, mapeoTaxonomias),
      {
        rutaWp: (ruta, consulta) => rutaWordPress(ruta, consulta, mapeoTaxonomias, etiquetasWp),
        // select explícito: solo lo que hace falta para armar el destino
        articuloPorWpId: (wpId) => prisma.articulo.findUnique({ where: { wpId }, select: { slug: true, estado: true, publicadoEn: true } }),
        autorPorWpUserId: (wpUserId) => prisma.autor.findUnique({ where: { wpUserId }, select: { slug: true, soloTexto: true } }),
        imagenesPorNombre: (nombreOriginal) => prisma.imagen.findMany({ where: { nombreOriginal }, select: { clave: true, nombreOriginal: true }, take: 20 }),
      },
    ),
  );
  // (4c) Las páginas sin barra final redirigen a la dirección con barra (la canónica). Después de las redirecciones de WordPress.
  app.use(crearRedireccionBarraFinal());

  const ssr: RequestHandler = async (req, res, next) => {
    const manejador = await cargarManejadorAstro();
    if (!manejador) {
      res
        .status(503)
        .type("text/plain; charset=utf-8")
        .send("Falta compilar el sitio: corré npm run build:sitio");
      return;
    }
    manejador(req, res, next);
  };
  app.use(ssr);

  // (5) Cualquier otra ruta: la página 404 del sitio. En modo middleware, Astro pasa a Express lo que no reconoce;
  // acá se le pide su página /404 (que responde con estado 404).
  app.use(async (req, res, next) => {
    const manejador = req.method === "GET" || req.method === "HEAD" ? await cargarManejadorAstro() : undefined;
    if (!manejador) {
      res.status(404).type("text/plain; charset=utf-8").send("No encontrado");
      return;
    }
    req.url = "/404";
    req.originalUrl = "/404";
    manejador(req, res, next);
  });

  // Errores no previstos: sin detalles hacia afuera.
  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    const tipo = (error as { type?: string } | null)?.type;
    if (tipo === "entity.parse.failed" || tipo === "entity.too.large") {
      res.status(tipo === "entity.too.large" ? 413 : 400).json({ estado: "error", mensaje: tipo === "entity.too.large" ? "Lo que querés guardar es demasiado grande." : "No pudimos leer los datos enviados. Recargá la pantalla y probá de nuevo." });
      return;
    }
    console.error("Error no controlado:", error instanceof Error ? error.message : "error desconocido");
    if (res.headersSent) {
      next(error);
      return;
    }
    res.status(500).json({ estado: "error" });
  });

  return app;
}
