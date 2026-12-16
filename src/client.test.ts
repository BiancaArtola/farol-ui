import { describe, expect, it } from "vitest";
import * as cliente from "./client";
import * as principal from "./index";

// `farol-ui/client` es la misma API que `farol-ui`, solo que marcada como módulo de cliente al empaquetar.
describe("farol-ui/client", () => {
  it("exporta lo mismo que la entrada principal", () => {
    expect(Object.keys(cliente).sort()).toEqual(Object.keys(principal).sort());
  });

  it("re-exporta los mismos valores, no copias", () => {
    expect(cliente.Modal).toBe(principal.Modal);
    expect(cliente.Tabs).toBe(principal.Tabs);
  });
});
