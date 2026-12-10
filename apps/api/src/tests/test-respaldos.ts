// Pruebas de la descarga de respaldos desde el panel (GET /api/admin/respaldos y /api/admin/respaldos/:tipo, src/admin/respaldos.ts),
// sin base de datos: las sesiones son de mentira (un repositorio en memoria) y los respaldos, archivos en una carpeta temporal con los
// nombres que deja despliegue/respaldar.sh. Levanta servidores HTTP efímeros en 127.0.0.1 y borra la carpeta al terminar.
//
// Uso: npm run test:respaldos
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { request, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Rol } from "@evaristo/compartido/permisos";
import { crearApp } from "../app.js";
import { fechaDelNombre, ultimoRespaldo } from "../admin/respaldos.js";
import type { Repositorio, UsuarioFila } from "../auth/repositorio.js";
import { NOMBRE_COOKIE } from "../auth/rutas.js";

let ok = 0;
const pruebas: Array<[string, () => Promise<void> | void]> = [];
const t = (nombre: string, fn: () => Promise<void> | void) => pruebas.push([nombre, fn]);

// ---------- Carpetas de respaldos ----------
const raiz = mkdtempSync(join(tmpdir(), "evaristo-respaldos-"));
const conRespaldos = join(raiz, "con");
const vacia = join(raiz, "vacia");
const sinSubcarpetas = join(raiz, "sin-subcarpetas");
mkdirSync(join(conRespaldos, "base"), { recursive: true });
mkdirSync(join(conRespaldos, "subidas"), { recursive: true });
mkdirSync(join(vacia, "base"), { recursive: true });
mkdirSync(join(vacia, "subidas"), { recursive: true });
mkdirSync(sinSubcarpetas, { recursive: true });
const escribir = (ruta: string, contenido: string | Buffer) => writeFileSync(join(conRespaldos, ruta), contenido);
const BASE_NUEVA = Buffer.from([0x1f, 0x8b, 0x08, 0x00, 1, 2, 3, 4, 5]); // empieza como un .gz de verdad
escribir("base/evaristo_cms-2026-12-08T041500Z.sql.gz", "vieja");
escribir("base/evaristo_cms-2026-12-10T041502Z.sql.gz", BASE_NUEVA);
escribir("base/evaristo_cms-2026-12-09T041500Z.sql.gz", "del medio");
// Lo que no es un respaldo terminado no se ofrece nunca, aunque sea más nuevo
escribir("base/.evaristo_cms-2026-12-11T041500Z.sql.gz", "temporal de mysqldump a medio comprimir");
escribir("base/evaristo_cms-2026-12-11T041500Z.sql", "volcado sin comprimir");
escribir("base/evaristo_cms-2026-12-12T041500Z.sql.gz.part", "a medias");
escribir("base/notas.txt", "otra cosa");
escribir("base/evaristo_cms-2026-13-40T999999Z.sql.gz", "fecha imposible");
mkdirSync(join(conRespaldos, "base", "evaristo_cms-2026-12-30T041500Z.sql.gz")); // una carpeta con nombre de respaldo
escribir("subidas/subidas-2026-12-10T041503Z.tar.gz", "imagenes");
escribir("subidas/subidas-2026-12-11T041503Z.tar.gz.part", "a medias");

// ---------- Sesiones de mentira ----------
const usuario = (id: number, rol: Rol, debeCambiarClave = false): UsuarioFila => ({ id, email: `u${id}@ejemplo.org`, nombre: `Usuario ${id}`, rol, activo: true, debeCambiarClave, passwordHash: "x" });
const sesiones = new Map<string, UsuarioFila>();
const tokens: Record<string, string> = {};
for (const [clave, u] of [["admin", usuario(1, "ADMINISTRADOR")], ["editor", usuario(2, "EDITOR")], ["redactor", usuario(3, "REDACTOR")], ["provisoria", usuario(4, "ADMINISTRADOR", true)]] as const) {
  const token = `token-${clave}`;
  tokens[clave] = token;
  sesiones.set(createHash("sha256").update(token).digest("hex"), u);
}
const repo = {
  sesionPorHash: async (hash: string) => {
    const u = sesiones.get(hash);
    return u ? { venceEn: new Date(Date.now() + 3_600_000), usuario: u } : null;
  },
  borrarSesion: async () => undefined,
} as unknown as Repositorio;

// ---------- Servidores ----------
const sinPrisma = {} as never;
const servidores: Server[] = [];
async function levantar(dirRespaldos: string | undefined): Promise<number> {
  const server = await new Promise<Server>((listo) => {
    const s = crearApp(sinPrisma, { dirRespaldos, auth: { repo } }).listen(0, "127.0.0.1", () => listo(s));
  });
  servidores.push(server);
  return (server.address() as AddressInfo).port;
}
const principal = await levantar(conRespaldos);
const sinConfigurar = await levantar(undefined);
const sinRespaldos = await levantar(vacia);
const sinCarpetas = await levantar(sinSubcarpetas);

interface Respuesta {
  estado: number;
  cabeceras: Record<string, string | string[] | undefined>;
  cuerpo: Buffer;
  json: Record<string, any>;
}
function pedir(puerto: number, ruta: string, quien?: string, metodo = "GET"): Promise<Respuesta> {
  return new Promise((resolver, rechazar) => {
    const headers: Record<string, string> = quien ? { Cookie: `${NOMBRE_COOKIE}=${tokens[quien]}` } : {};
    const req = request({ host: "127.0.0.1", port: puerto, method: metodo, path: ruta, headers }, (res) => {
      const partes: Buffer[] = [];
      res.on("data", (p: Buffer) => partes.push(p));
      res.on("end", () => {
        const cuerpo = Buffer.concat(partes);
        let json: Record<string, any> = {};
        try {
          json = JSON.parse(cuerpo.toString("utf8")) as Record<string, any>;
        } catch {
          /* no es JSON */
        }
        resolver({ estado: res.statusCode ?? 0, cabeceras: res.headers, cuerpo, json });
      });
    });
    req.on("error", rechazar);
    req.end();
  });
}

// ---------- Nombres y elección del último ----------
t("fechaDelNombre: lee la fecha que pone respaldar.sh y rechaza todo lo demás", () => {
  assert.equal(fechaDelNombre("base", "evaristo_cms-2026-12-10T041502Z.sql.gz"), "2026-12-10T04:15:02.000Z");
  assert.equal(fechaDelNombre("subidas", "subidas-2026-12-10T041503Z.tar.gz"), "2026-12-10T04:15:03.000Z");
  for (const nombre of [".evaristo_cms-2026-12-10T041502Z.sql.gz", "evaristo_cms-2026-12-10T041502Z.sql", "evaristo_cms-2026-12-10T041502Z.sql.gz.part", "evaristo_cms-2026-13-40T999999Z.sql.gz", "../evaristo_cms-2026-12-10T041502Z.sql.gz", "evaristo cms-2026-12-10T041502Z.sql.gz", "subidas-2026-12-10T041503Z.tar.gz"])
    assert.equal(fechaDelNombre("base", nombre), null, nombre);
  assert.equal(fechaDelNombre("subidas", "evaristo_cms-2026-12-10T041502Z.sql.gz"), null, "un respaldo de la base no pasa por uno de subidas");
});

t("ultimoRespaldo: elige el más nuevo terminado e ignora temporales, carpetas y otros archivos", async () => {
  const base = await ultimoRespaldo(conRespaldos, "base");
  assert.equal(base?.nombre, "evaristo_cms-2026-12-10T041502Z.sql.gz");
  assert.equal(base?.bytes, BASE_NUEVA.length);
  assert.equal((await ultimoRespaldo(conRespaldos, "subidas"))?.nombre, "subidas-2026-12-10T041503Z.tar.gz");
  assert.equal(await ultimoRespaldo(vacia, "base"), null, "sin respaldos");
  assert.equal(await ultimoRespaldo(sinSubcarpetas, "subidas"), null, "la carpeta todavía no existe");
});

// ---------- Permisos ----------
t("solo el administrador: sin sesión 401; editor, redactor y contraseña provisoria, 403", async () => {
  for (const ruta of ["/api/admin/respaldos", "/api/admin/respaldos/base", "/api/admin/respaldos/subidas"]) {
    assert.equal((await pedir(principal, ruta)).estado, 401, `${ruta} sin sesión`);
    for (const quien of ["editor", "redactor"]) {
      const r = await pedir(principal, ruta, quien);
      assert.equal(r.estado, 403, `${ruta} como ${quien}`);
      assert.ok(!r.cuerpo.includes(BASE_NUEVA), "y no se lleva nada");
    }
    const provisoria = await pedir(principal, ruta, "provisoria");
    assert.equal(provisoria.estado, 403, `${ruta} con la contraseña provisoria`);
    assert.equal(provisoria.json["codigo"], "cambiar_clave");
  }
});

// ---------- Estado ----------
t("GET /respaldos: el último de cada tipo, con fecha y tamaño, sin la ruta del servidor", async () => {
  const r = await pedir(principal, "/api/admin/respaldos", "admin");
  assert.equal(r.estado, 200);
  assert.equal(r.cabeceras["cache-control"], "no-store");
  assert.deepEqual(r.json, {
    estado: "ok",
    configurado: true,
    base: { nombre: "evaristo_cms-2026-12-10T041502Z.sql.gz", fecha: "2026-12-10T04:15:02.000Z", bytes: BASE_NUEVA.length },
    subidas: { nombre: "subidas-2026-12-10T041503Z.tar.gz", fecha: "2026-12-10T04:15:03.000Z", bytes: 8 },
  });
  assert.ok(!r.cuerpo.toString().includes(raiz.replace(/\\/g, "\\\\")) && !r.cuerpo.toString().includes("ruta"), "no muestra dónde están en el disco");
});

t("GET /respaldos: sin carpeta configurada lo dice; sin respaldos todavía, null", async () => {
  assert.deepEqual((await pedir(sinConfigurar, "/api/admin/respaldos", "admin")).json, { estado: "ok", configurado: false, base: null, subidas: null });
  assert.deepEqual((await pedir(sinRespaldos, "/api/admin/respaldos", "admin")).json, { estado: "ok", configurado: true, base: null, subidas: null });
  assert.deepEqual((await pedir(sinCarpetas, "/api/admin/respaldos", "admin")).json, { estado: "ok", configurado: true, base: null, subidas: null });
});

// ---------- Descarga ----------
t("GET /respaldos/base: baja el último, como adjunto, con su nombre y sin caché", async () => {
  const r = await pedir(principal, "/api/admin/respaldos/base", "admin");
  assert.equal(r.estado, 200);
  assert.deepEqual(r.cuerpo, BASE_NUEVA, "el archivo entero, byte por byte");
  assert.match(String(r.cabeceras["content-disposition"]), /^attachment; filename="evaristo_cms-2026-12-10T041502Z\.sql\.gz"$/);
  assert.equal(r.cabeceras["content-type"], "application/gzip");
  assert.equal(r.cabeceras["cache-control"], "no-store");
  assert.equal(r.cabeceras["content-length"], String(BASE_NUEVA.length));
});

t("GET /respaldos/subidas: baja el último de las imágenes", async () => {
  const r = await pedir(principal, "/api/admin/respaldos/subidas", "admin");
  assert.equal(r.estado, 200);
  assert.equal(r.cuerpo.toString(), "imagenes");
  assert.match(String(r.cabeceras["content-disposition"]), /filename="subidas-2026-12-10T041503Z\.tar\.gz"/);
});

t("GET /respaldos/:tipo: otro tipo, otro nombre o una ruta armada no bajan nada", async () => {
  for (const ruta of ["/api/admin/respaldos/otro", "/api/admin/respaldos/..%2Fbase", "/api/admin/respaldos/base/evaristo_cms-2026-12-08T041500Z.sql.gz", "/api/admin/respaldos/BASE"]) {
    const r = await pedir(principal, ruta, "admin");
    assert.equal(r.estado, 404, ruta);
    assert.ok(!r.cuerpo.includes(BASE_NUEVA) && !r.cuerpo.toString().includes("vieja"), ruta);
  }
  assert.equal((await pedir(principal, "/api/admin/respaldos/base", "admin", "POST")).estado, 404, "solo se lee");
});

t("GET /respaldos/:tipo: sin carpeta configurada o sin respaldos, 404 con un mensaje claro", async () => {
  const sinConf = await pedir(sinConfigurar, "/api/admin/respaldos/base", "admin");
  assert.equal(sinConf.estado, 404);
  assert.equal(sinConf.json["mensaje"], "En esta instalación no hay respaldos configurados.");
  const vacio = await pedir(sinRespaldos, "/api/admin/respaldos/subidas", "admin");
  assert.equal(vacio.estado, 404);
  assert.equal(vacio.json["mensaje"], "Todavía no hay ningún respaldo para bajar.");
});

// ---------- Correr ----------
const registro = console.log;
try {
  for (const [nombre, fn] of pruebas) {
    console.log = () => undefined; // el aviso de cada descarga en el registro del servicio
    try {
      await fn();
    } finally {
      console.log = registro;
    }
    ok++;
    console.log(`ok ${nombre}`);
  }
} catch (e) {
  console.log = registro;
  console.error(e);
  process.exitCode = 1;
} finally {
  for (const s of servidores) s.close();
  rmSync(raiz, { recursive: true, force: true });
}
if (!process.exitCode) console.log(`\n${ok} pruebas de los respaldos ok`);
