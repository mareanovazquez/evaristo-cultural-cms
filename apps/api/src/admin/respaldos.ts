import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import express, { type NextFunction, type Request, type Response } from "express";

// Respaldos (solo administrador, decidido el 10/12/2026): el panel baja el último respaldo diario que arma `despliegue/respaldar.sh`
// (la base en `<dir>/base/<base>-<fecha>.sql.gz` y las imágenes subidas en `<dir>/subidas/subidas-<fecha>.tar.gz`), para tener una copia
// fuera del servidor (en la computadora o en un pendrive) sin entrar por SSH. El VPS está en un datacenter sin backup automático.
//
//  - No arma respaldos: entrega los que ya hizo y comprobó el respaldo diario. Así la app no necesita las credenciales de respaldo ni
//    permisos de más sobre la base; solo leer la carpeta (respaldar.sh se la deja legible al grupo del servicio, sin abrirla a nadie más).
//  - Solo toma archivos con el nombre exacto que deja respaldar.sh: los temporales (que empiezan con punto o terminan en .part) y
//    cualquier otra cosa se ignoran. El nombre sale de la lista de la carpeta, nunca del pedido.
//  - Sin carpeta configurada (RESPALDOS_DIR), la pantalla lo dice (en desarrollo no hay respaldos).

export type TipoRespaldo = "base" | "subidas";
export const TIPOS_RESPALDO: readonly TipoRespaldo[] = ["base", "subidas"];

const PATRONES: Record<TipoRespaldo, RegExp> = {
  base: /^[A-Za-z0-9_]+-(\d{4})-(\d{2})-(\d{2})T(\d{2})(\d{2})(\d{2})Z\.sql\.gz$/,
  subidas: /^subidas-(\d{4})-(\d{2})-(\d{2})T(\d{2})(\d{2})(\d{2})Z\.tar\.gz$/,
};

export interface ArchivoRespaldo {
  nombre: string;
  /** Cuándo se hizo, según el nombre del archivo (en UTC, ISO 8601). */
  fecha: string;
  bytes: number;
}

/** La fecha que respaldar.sh pone en el nombre, o null si el nombre no es de un respaldo de ese tipo. */
export function fechaDelNombre(tipo: TipoRespaldo, nombre: string): string | null {
  const m = PATRONES[tipo].exec(nombre);
  if (!m) return null;
  const [, a, mes, d, h, min, s] = m;
  const fecha = new Date(`${a}-${mes}-${d}T${h}:${min}:${s}Z`);
  return Number.isNaN(fecha.getTime()) ? null : fecha.toISOString();
}

/** El respaldo más nuevo de un tipo, o null si no hay ninguno (o la carpeta todavía no existe). Si no se puede leer la carpeta, falla. */
export async function ultimoRespaldo(dir: string, tipo: TipoRespaldo): Promise<(ArchivoRespaldo & { ruta: string }) | null> {
  const carpeta = join(dir, tipo);
  let entradas;
  try {
    entradas = await readdir(carpeta, { withFileTypes: true });
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw e;
  }
  const candidatos = entradas
    .filter((e) => e.isFile())
    .map((e) => ({ nombre: e.name, fecha: fechaDelNombre(tipo, e.name) }))
    .filter((c): c is { nombre: string; fecha: string } => c.fecha !== null)
    .sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : a.nombre < b.nombre ? 1 : -1));
  const ultimo = candidatos[0];
  if (!ultimo) return null;
  const ruta = join(carpeta, ultimo.nombre);
  return { ...ultimo, bytes: (await stat(ruta)).size, ruta };
}

const sinAcceso = (e: unknown) => ["EACCES", "EPERM"].includes((e as NodeJS.ErrnoException | null)?.code ?? "");
const MENSAJE_SIN_ACCESO = "El servidor no deja leer la carpeta de los respaldos. Hay que revisar sus permisos (guía de despliegue, paso 9).";

export interface OpcionesRespaldos {
  /** Carpeta de los respaldos (la de respaldar.sh, /var/backups/evaristo en el servidor). Sin ella, no hay respaldos para bajar. */
  dir: string | undefined;
}

export function crearRutasAdminRespaldos({ dir }: OpcionesRespaldos): express.Router {
  const router = express.Router();

  router.get("/respaldos", async (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("Cache-Control", "no-store");
    if (!dir) return void res.json({ estado: "ok", configurado: false, base: null, subidas: null });
    try {
      const [base, subidas] = await Promise.all(TIPOS_RESPALDO.map((tipo) => ultimoRespaldo(dir, tipo)));
      const publico = (a: (ArchivoRespaldo & { ruta: string }) | null | undefined): ArchivoRespaldo | null => (a ? { nombre: a.nombre, fecha: a.fecha, bytes: a.bytes } : null);
      res.json({ estado: "ok", configurado: true, base: publico(base), subidas: publico(subidas) });
    } catch (e) {
      if (sinAcceso(e)) return void res.status(503).json({ estado: "error", mensaje: MENSAJE_SIN_ACCESO });
      next(e);
    }
  });

  router.get("/respaldos/:tipo", async (req: Request, res: Response, next: NextFunction) => {
    res.setHeader("Cache-Control", "no-store");
    const tipo = req.params["tipo"] as TipoRespaldo;
    if (!TIPOS_RESPALDO.includes(tipo)) return void res.status(404).json({ estado: "error", mensaje: "No encontrado" });
    if (!dir) return void res.status(404).json({ estado: "error", mensaje: "En esta instalación no hay respaldos configurados." });
    try {
      const ultimo = await ultimoRespaldo(dir, tipo);
      if (!ultimo) return void res.status(404).json({ estado: "error", mensaje: "Todavía no hay ningún respaldo para bajar." });
      // Queda en el registro del servicio quién bajó cada respaldo (son datos privados).
      console.log(`Respaldo descargado desde el panel: ${ultimo.nombre} (usuario ${req.usuario?.id ?? "?"})`);
      res.download(ultimo.ruta, ultimo.nombre, { headers: { "Content-Type": "application/gzip", "Cache-Control": "no-store" }, dotfiles: "deny" }, (error) => {
        if (!error) return;
        if (res.headersSent) return void res.destroy();
        if (sinAcceso(error)) return void res.status(503).json({ estado: "error", mensaje: MENSAJE_SIN_ACCESO });
        next(error);
      });
    } catch (e) {
      if (sinAcceso(e)) return void res.status(503).json({ estado: "error", mensaje: MENSAJE_SIN_ACCESO });
      next(e);
    }
  });

  return router;
}
