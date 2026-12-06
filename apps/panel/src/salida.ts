import { useEffect } from "react";
import { confirmar, type OpcionesConfirmar } from "./confirmar";

// Aviso antes de salir de una pantalla con cambios sin guardar.
//  - Cerrar o recargar la pestaña: el aviso propio del navegador (beforeunload; no se puede reemplazar por una ventana del panel).
//  - Los enlaces del panel y el botón Salir: la ventana de confirmación del panel. El clic se frena siempre y, si la persona confirma,
//    se repite el clic sobre el mismo enlace dejándolo pasar. (BrowserRouter no permite frenar el botón Atrás del navegador:
//    ahí el respaldo es el autoguardado.)

const PREGUNTA: OpcionesConfirmar = {
  titulo: "¿Salir sin guardar?",
  texto: "Hay cambios sin guardar. Si salís ahora se pueden perder.",
  boton: "Salir igual",
  cancelar: "Quedarme",
  peligro: true,
};

const estado = { haySinGuardar: false, dejarPasar: false };

/** Pregunta si se puede salir. Verdadero si no hay nada sin guardar o si la persona confirma. */
export async function confirmarSalida(): Promise<boolean> {
  return !estado.haySinGuardar || confirmar(PREGUNTA);
}

export function useAvisarAlSalir(hayCambios: boolean): void {
  useEffect(() => {
    estado.haySinGuardar = hayCambios;
    if (!hayCambios) return;

    const antesDeCerrar = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    // En la fase de captura, para llegar antes que el enrutador y poder frenar el cambio de pantalla.
    const alHacerClic = (e: MouseEvent) => {
      if (estado.dejarPasar || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const enlace = e.target instanceof Element ? e.target.closest<HTMLElement>("a[href]") : null;
      if (!enlace || enlace.getAttribute("target") === "_blank" || enlace.getAttribute("href")?.startsWith("#")) return;
      e.preventDefault();
      e.stopPropagation();
      void confirmar(PREGUNTA).then((salir) => {
        if (!salir || !enlace.isConnected) return;
        estado.dejarPasar = true;
        try {
          enlace.click();
        } finally {
          estado.dejarPasar = false;
        }
      });
    };
    window.addEventListener("beforeunload", antesDeCerrar);
    document.addEventListener("click", alHacerClic, true);
    return () => {
      estado.haySinGuardar = false;
      window.removeEventListener("beforeunload", antesDeCerrar);
      document.removeEventListener("click", alHacerClic, true);
    };
  }, [hayCambios]);
}
