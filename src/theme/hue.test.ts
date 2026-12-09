import { describe, expect, it } from "vitest";
import { findSimilarStatuses, getHue, hueDistance } from "./hue";

const STATUS = { success: "#0b6b3a", danger: "#b42318", info: "#1d4ed8" };

// Caso real (Cota): el verde de marca #15803d pasa AA pero es casi el tono del success, y un
// botón primario se confunde con un estado.
describe("getHue", () => {
  it("devuelve los tonos de los colores primarios", () => {
    expect(getHue("#ff0000")).toBeCloseTo(0);
    expect(getHue("#00ff00")).toBeCloseTo(120);
    expect(getHue("#0000ff")).toBeCloseTo(240);
  });

  it("un gris no tiene tono", () => {
    expect(getHue("#808080")).toBeNull();
  });
});

describe("hueDistance", () => {
  it("toma el camino corto del círculo", () => {
    expect(hueDistance(350, 10)).toBe(20);
    expect(hueDistance(90, 120)).toBe(30);
  });
});

describe("findSimilarStatuses", () => {
  it("detecta el verde de marca parecido al success", () => {
    expect(findSimilarStatuses("#15803d", STATUS)).toEqual(["success"]);
  });

  it("no avisa con un color lejano a todos", () => {
    expect(findSimilarStatuses("#7c3aed", STATUS)).toEqual([]);
  });

  it("no avisa con un color idéntico al de un estado (el azul por defecto)", () => {
    expect(findSimilarStatuses("#1d4ed8", STATUS)).toEqual([]);
  });

  it("un gris no se parece a nada", () => {
    expect(findSimilarStatuses("#777777", STATUS)).toEqual([]);
  });
});
