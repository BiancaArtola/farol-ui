import { describe, expect, it } from "vitest";
import { pushModal } from "./modalStack";

// Caso real: una confirmación abierta sobre un panel lateral. Escape tiene que cerrar solo la
// confirmación; al cerrarla, el panel vuelve a ser el de arriba.
describe("pushModal", () => {
  it("solo el último abierto está arriba, y al sacarlo vuelve a estarlo el anterior", () => {
    const panel = pushModal();
    const confirmacion = pushModal();
    expect(confirmacion.isTop()).toBe(true);
    expect(panel.isTop()).toBe(false);
    confirmacion.release();
    expect(panel.isTop()).toBe(true);
    panel.release();
  });

  it("sacar uno del medio no cambia cuál está arriba", () => {
    const primero = pushModal();
    const segundo = pushModal();
    const tercero = pushModal();
    segundo.release();
    expect(tercero.isTop()).toBe(true);
    tercero.release();
    expect(primero.isTop()).toBe(true);
    primero.release();
  });

  it("sacarlo dos veces no saca a otro", () => {
    const primero = pushModal();
    const segundo = pushModal();
    segundo.release();
    segundo.release();
    expect(primero.isTop()).toBe(true);
    primero.release();
  });
});
