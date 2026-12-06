// Fechas y horas del panel, en español de Argentina. Intl escribe la hora con «a. m.» y «p. m.»; el panel usa «am» y «pm»
// (pedido de Mariano, 6/12/2026): «6 dic 2026, 3:07 pm».

/** Como `new Intl.DateTimeFormat("es-AR", opciones)`, pero con «am» y «pm». */
export function formatoFecha(opciones: Intl.DateTimeFormatOptions): { format: (fecha: Date) => string } {
  const intl = new Intl.DateTimeFormat("es-AR", opciones);
  return {
    format: (fecha) =>
      intl
        .formatToParts(fecha)
        .map((p) => (p.type === "dayPeriod" ? p.value.replace(/[.\s]/g, "") : p.value))
        .join(""),
  };
}
