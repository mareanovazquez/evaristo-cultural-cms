import { useEffect, useState } from "react";
import { useAtraparFoco } from "./editor/useAtraparFoco";

// Ventana de confirmación del panel, en lugar del window.confirm del navegador (5/12/2026).
//  - confirmar({ titulo, texto, boton }) se usa como window.confirm, pero devuelve una promesa: true si la persona confirma.
//  - Se puede llamar desde cualquier lado (pantallas, funciones sueltas como eliminarArticulo): la ventana la dibuja <VentanaConfirmar />,
//    que va una sola vez en App.
//  - El foco empieza en «Cancelar» (lo seguro), Tab da la vuelta dentro de la ventana y Escape cancela. Si está arriba de otra ventana
//    (la biblioteca de imágenes), Escape cierra solo esta.
//  - Con `peligro`, el botón de confirmar va en rojo (eliminar, despublicar, revocar…).

export interface OpcionesConfirmar {
  /** Pregunta corta, en el encabezado: «¿Publicar los cambios?». */
  titulo: string;
  /** La explicación: qué va a pasar y si se puede deshacer. */
  texto: string;
  /** El botón que confirma, con el verbo de la acción: «Publicar cambios», «Eliminar». */
  boton: string;
  /** Botón en rojo, para lo que borra, despublica o no se puede deshacer. */
  peligro?: boolean;
  /** Texto del botón que cancela. Por defecto, «Cancelar». */
  cancelar?: string;
}

interface Pedido extends OpcionesConfirmar {
  responder: (si: boolean) => void;
}

let mostrar: ((pedido: Pedido | null) => void) | null = null;
let pendiente: Pedido | null = null;

/** Solo para las pruebas de las pantallas: si está puesto, contesta en lugar de la persona, sin mostrar la ventana. */
export const confirmarEnPruebas: { responder: ((opciones: OpcionesConfirmar) => boolean) | null } = { responder: null };

/** Muestra la ventana y espera la respuesta. Si ya había una abierta, esa se da por cancelada. */
export function confirmar(opciones: OpcionesConfirmar): Promise<boolean> {
  return new Promise((resolver) => {
    if (confirmarEnPruebas.responder) {
      resolver(confirmarEnPruebas.responder(opciones));
      return;
    }
    if (!mostrar) {
      // Sin la ventana montada (no debería pasar en el panel): el aviso del navegador, para no hacer nada sin preguntar.
      resolver(window.confirm(`${opciones.titulo}\n\n${opciones.texto}`));
      return;
    }
    pendiente?.responder(false);
    const pedido: Pedido = {
      ...opciones,
      responder: (si) => {
        if (pendiente !== pedido) return;
        pendiente = null;
        mostrar?.(null);
        resolver(si);
      },
    };
    pendiente = pedido;
    mostrar(pedido);
  });
}

/** Dibuja la ventana de confirmación. Va una sola vez, en App. */
export function VentanaConfirmar() {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  useEffect(() => {
    mostrar = setPedido;
    return () => {
      mostrar = null;
      pendiente?.responder(false);
    };
  }, []);
  return pedido ? <Ventana key={pedido.titulo + pedido.texto} pedido={pedido} /> : null;
}

function Ventana({ pedido }: { pedido: Pedido }) {
  useAtraparFoco(true);
  useEffect(() => {
    // En la fase de captura y frenando el evento: así Escape no cierra también la ventana de abajo.
    const alApretar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      pedido.responder(false);
    };
    document.addEventListener("keydown", alApretar, true);
    return () => document.removeEventListener("keydown", alApretar, true);
  }, [pedido]);

  return (
    <div className="modal-overlay ventana-confirmar" role="alertdialog" aria-modal="true" aria-labelledby="confirmar-titulo" aria-describedby="confirmar-texto">
      <div className="modal-container modal-confirmar">
        <div className="modal-header">
          <h3 id="confirmar-titulo">{pedido.titulo}</h3>
        </div>
        <div className="modal-body">
          <p id="confirmar-texto">{pedido.texto}</p>
        </div>
        <div className="modal-footer">
          <div className="modal-footer-right">
            <button type="button" className="btn-secondary" onClick={() => pedido.responder(false)}>
              {pedido.cancelar ?? "Cancelar"}
            </button>
            <button type="button" className={pedido.peligro ? "btn-danger" : "btn-primary"} onClick={() => pedido.responder(true)}>
              {pedido.boton}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
