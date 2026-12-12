import { describe, expect, it } from "vitest";
import { applyMask, caretAfterDigits } from "./mask";

const CUIT = "##-########-#";

// Caso real: un CUIT se pega con guiones, con espacios o todo junto y tiene que verse igual.
describe("applyMask", () => {
  it.each(["20123456786", "20-12345678-6", "20 12345678 6"])(
    "formatea %s",
    (value) => {
      expect(applyMask(value, CUIT)).toBe("20-12345678-6");
    },
  );

  it("pone el separador recién cuando llega el dígito siguiente", () => {
    expect(applyMask("20", CUIT)).toBe("20");
    expect(applyMask("201", CUIT)).toBe("20-1");
  });

  it("rechaza una máscara con dígitos fijos", () => {
    expect(() => applyMask("12", "+54 ##")).toThrow("dígitos fijos");
  });

  it("descarta letras y los dígitos que no entran", () => {
    expect(applyMask("ab", CUIT)).toBe("");
    expect(applyMask("201234567869999", CUIT)).toBe("20-12345678-6");
  });
});

// Caso real: corregir un dígito del medio no debe mandar el cursor al final.
describe("caretAfterDigits", () => {
  it("cuenta dígitos y saltea separadores", () => {
    expect(caretAfterDigits("20-12345678-6", 0)).toBe(0);
    expect(caretAfterDigits("20-12345678-6", 2)).toBe(2);
    expect(caretAfterDigits("20-12345678-6", 3)).toBe(4);
    expect(caretAfterDigits("20-1", 9)).toBe(4);
  });
});
