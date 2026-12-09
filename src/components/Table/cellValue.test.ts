import { describe, expect, it } from "vitest";
import { getDefaultCellContent } from "./cellValue";

// Caso real (Cota): columnas simples como { key: "tipo", header: "Tipo" } salían vacías y había
// que escribir `render: (fila) => fila.tipo` en cada una.
describe("getDefaultCellContent", () => {
  const factura = {
    tipo: "Factura C",
    importe: 1200,
    anulada: false,
    nota: null,
  };

  it("devuelve texto y números tal cual", () => {
    expect(getDefaultCellContent(factura, "tipo")).toBe("Factura C");
    expect(getDefaultCellContent(factura, "importe")).toBe(1200);
  });

  it("deja vacío un valor nulo o una clave que no existe", () => {
    expect(getDefaultCellContent(factura, "nota")).toBeNull();
    expect(getDefaultCellContent(factura, "inexistente")).toBeNull();
  });

  it("pasa a texto lo que React no sabe dibujar, como un booleano", () => {
    expect(getDefaultCellContent(factura, "anulada")).toBe("false");
  });

  it("no falla si la fila no es un objeto", () => {
    expect(getDefaultCellContent("texto", "tipo")).toBeNull();
  });
});
