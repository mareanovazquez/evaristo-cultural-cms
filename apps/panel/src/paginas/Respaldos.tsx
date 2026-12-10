import { useCallback, useEffect, useState } from "react";
import { ErrorApi, pedirApi } from "../api";
import { formatoFecha } from "../fechas";
import { useSesion } from "../sesion";
import { useTitulo } from "../titulo";

// Respaldos (solo administrador, decidido el 10/12/2026): bajar el último respaldo diario del servidor (la base y las imágenes subidas desde
// el panel) para tener una copia afuera, en la computadora o en un pendrive. La página no puede escribir sola en el disco: en Chrome y Edge
// abre la ventana de «Guardar como» (ahí se elige el pendrive); en los demás navegadores el archivo va adonde el navegador guarde las descargas.

type Tipo = "base" | "subidas";
interface Archivo {
  nombre: string;
  fecha: string;
  bytes: number;
}
interface Estado {
  configurado: boolean;
  base: Archivo | null;
  subidas: Archivo | null;
}

const TITULOS: Record<Tipo, { titulo: string; ayuda: string }> = {
  base: { titulo: "La base de datos", ayuda: "Todos los artículos, autores, secciones, categorías, usuarios y la configuración del sitio." },
  subidas: { titulo: "Las imágenes subidas desde el panel", ayuda: "Las imágenes migradas de WordPress no entran: no cambian y ya tienen sus copias aparte." },
};

const fechaHora = formatoFecha({ dateStyle: "long", timeStyle: "short" });
/** Con más de dos días, el respaldo diario probablemente está fallando. */
const DIAS_DE_AVISO = 2;

export function tamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`;
  const unidades = ["KB", "MB", "GB"];
  let valor = bytes / 1024;
  let i = 0;
  while (valor >= 1024 && i < unidades.length - 1) {
    valor /= 1024;
    i++;
  }
  return `${valor.toLocaleString("es-AR", { maximumFractionDigits: valor < 10 ? 1 : 0 })} ${unidades[i]}`;
}

/** La ventana de «Guardar como» del navegador (Chrome y Edge). En los demás no existe. */
type ElegirDondeGuardar = (opciones: { suggestedName: string; types: Array<{ description: string; accept: Record<string, string[]> }> }) => Promise<{
  createWritable: () => Promise<WritableStream<Uint8Array>>;
}>;
const ventanaGuardar = (): ElegirDondeGuardar | undefined => (window as unknown as { showSaveFilePicker?: ElegirDondeGuardar }).showSaveFilePicker;

const ruta = (tipo: Tipo) => `/api/admin/respaldos/${tipo}`;

export function Respaldos() {
  useTitulo("Respaldos");
  const { sesionVencida } = useSesion();
  const [estado, setEstado] = useState<Estado | null>(null);
  const [errorCarga, setErrorCarga] = useState<string | null>(null);
  const [bajando, setBajando] = useState<Tipo | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: "ok" | "error"; texto: string } | null>(null);

  const cargar = useCallback(
    (signal?: AbortSignal) =>
      pedirApi<Estado>("/api/admin/respaldos", signal ? { signal } : {})
        .then((r) => {
          setEstado({ configurado: r.configurado, base: r.base, subidas: r.subidas });
          setErrorCarga(null);
        })
        .catch((e: unknown) => {
          if (e instanceof DOMException && e.name === "AbortError") return;
          if (e instanceof ErrorApi && e.estado === 401) sesionVencida();
          setErrorCarga(e instanceof ErrorApi ? e.message : "No pudimos cargar los respaldos. Recargá la pantalla.");
        }),
    [sesionVencida],
  );

  useEffect(() => {
    const control = new AbortController();
    void cargar(control.signal);
    return () => control.abort();
  }, [cargar]);

  async function descargar(tipo: Tipo, archivo: Archivo) {
    setMensaje(null);
    const elegir = ventanaGuardar();
    if (!elegir) {
      // Sin la ventana de «Guardar como»: una descarga común (el navegador la escribe directo al disco, sin pasar por la memoria).
      const enlace = document.createElement("a");
      enlace.href = ruta(tipo);
      enlace.download = archivo.nombre;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      setMensaje({ tipo: "ok", texto: `Empezó la descarga de ${archivo.nombre}. El navegador la guarda en la carpeta de descargas (o te pregunta dónde, si se lo configuraste).` });
      return;
    }
    let destino;
    try {
      destino = await elegir({ suggestedName: archivo.nombre, types: [{ description: "Respaldo comprimido", accept: { "application/gzip": [".gz"] } }] });
    } catch (e) {
      // Cerrar la ventana sin elegir no es un error.
      if (e instanceof DOMException && e.name === "AbortError") return;
      setMensaje({ tipo: "error", texto: "No se pudo abrir la ventana para elegir dónde guardar. Probá de nuevo." });
      return;
    }
    setBajando(tipo);
    let escritura: WritableStream<Uint8Array> | undefined;
    try {
      escritura = await destino.createWritable();
      const respuesta = await fetch(ruta(tipo), { credentials: "same-origin" });
      if (!respuesta.ok || !respuesta.body) {
        await escritura.abort().catch(() => undefined);
        if (respuesta.status === 401) sesionVencida();
        const datos = (await respuesta.json().catch(() => null)) as { mensaje?: string } | null;
        setMensaje({ tipo: "error", texto: datos?.mensaje ?? "No pudimos bajar el respaldo. Probá de nuevo en un momento." });
        return;
      }
      // pipeTo cierra el archivo al terminar, o lo descarta si la descarga se corta.
      await respuesta.body.pipeTo(escritura);
      setMensaje({ tipo: "ok", texto: `Listo: guardamos ${archivo.nombre} (${tamano(archivo.bytes)}).` });
    } catch {
      setMensaje({ tipo: "error", texto: "La descarga se cortó y el archivo quedó incompleto. Borralo y probá de nuevo." });
    } finally {
      setBajando(null);
    }
  }

  if (errorCarga)
    return (
      <section className="pantalla">
        <h1>Respaldos</h1>
        <p className="aviso aviso-error" role="alert">
          {errorCarga}
        </p>
      </section>
    );
  if (!estado) return <p className="cargando" role="status">Cargando…</p>;

  const viejo = (a: Archivo) => Date.now() - new Date(a.fecha).getTime() > DIAS_DE_AVISO * 24 * 60 * 60 * 1000;

  return (
    <section className="pantalla">
      <h1>Respaldos</h1>
      <p className="ayuda">
        Todas las noches el servidor guarda una copia completa de la base de datos y de las imágenes subidas desde el panel. Esas copias quedan en el mismo servidor: si se rompe, se pierden con él. Bajalas de vez en cuando (por ejemplo, una vez por semana) a tu computadora o a un pendrive.
      </p>

      {!estado.configurado ? (
        <p className="aviso aviso-alerta" role="status">
          En esta instalación no hay respaldos configurados. En el servidor, los arma el respaldo diario.
        </p>
      ) : (
        <>
          <p className="aviso aviso-alerta">Los respaldos tienen datos privados, como los correos de los usuarios y sus contraseñas cifradas. Guardá el pendrive en un lugar seguro y no compartas los archivos.</p>
          {(["base", "subidas"] as const).map((tipo) => {
            const archivo = estado[tipo];
            return (
              <div className="grupo" key={tipo}>
                <h2 className="grupo-titulo">{TITULOS[tipo].titulo}</h2>
                <p className="ayuda">{TITULOS[tipo].ayuda}</p>
                {archivo ? (
                  <>
                    <p>
                      Último respaldo: <strong>{fechaHora.format(new Date(archivo.fecha))}</strong> ({tamano(archivo.bytes)})
                    </p>
                    {viejo(archivo) && (
                      <p className="aviso aviso-alerta" role="status">
                        Este respaldo tiene más de {DIAS_DE_AVISO} días: puede que el respaldo diario esté fallando. Avisale a quien administra el servidor.
                      </p>
                    )}
                    <button type="button" className="boton boton-primario" disabled={bajando !== null} onClick={() => void descargar(tipo, archivo)}>
                      {bajando === tipo ? "Descargando…" : "Descargar"}
                    </button>
                  </>
                ) : (
                  <p>Todavía no hay ningún respaldo.</p>
                )}
              </div>
            );
          })}
          {!ventanaGuardar() && (
            <p className="ayuda">
              Para elegir dónde se guarda (por ejemplo, el pendrive), usá Chrome o Edge, o activá en tu navegador la opción de preguntar dónde guardar cada descarga.
            </p>
          )}
        </>
      )}

      {mensaje && (
        <p className={`aviso ${mensaje.tipo === "ok" ? "aviso-ok" : "aviso-error"}`} role={mensaje.tipo === "ok" ? "status" : "alert"}>
          {mensaje.texto}
        </p>
      )}
    </section>
  );
}
