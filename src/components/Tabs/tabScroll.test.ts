import { describe, expect, it } from "vitest";
import { getTabScrollDelta } from "./tabScroll";

// Caso real: en el celular, elegir desde afuera una pestaña que quedó fuera de la lista cambiaba
// el panel pero la pestaña activa no se veía.
describe("getTabScrollDelta", () => {
  const list = { left: 10, right: 330 };

  it.each([
    ["ya se ve", { left: 20, right: 120 }, 0],
    ["quedó después", { left: 400, right: 500 }, 170],
    ["quedó antes", { left: -90, right: 10 }, -100],
    ["es más ancha que la lista", { left: 200, right: 700 }, 190],
  ])("cuando la pestaña %s", (_caso, tab, expected) => {
    expect(getTabScrollDelta(list, tab)).toBe(expected);
  });
});
