import type { ReactNode } from "react";

/**
 * Contenido por defecto de una celda sin `render`: el valor de `row[key]`. Un valor que no se
 * puede dibujar tal cual (objeto, booleano) se pasa a texto; `null` y `undefined` dejan la celda
 * vacía en vez de escribir "null".
 */
export const getDefaultCellContent = (row: unknown, key: string): ReactNode => {
  if (typeof row !== "object" || row === null) return null;
  const value = (row as Record<string, unknown>)[key];
  if (value === null || value === undefined) return null;
  if (typeof value === "string" || typeof value === "number") return value;
  return String(value);
};
