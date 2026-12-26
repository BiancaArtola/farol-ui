import { describe, expect, it } from "vitest";
import { formatDateText, parseDateText } from "./dateText";

// Caso real: las fechas se escriben "dd/mm/aaaa" y se guardan en ISO. Una fecha inexistente no
// puede correrse sola al mes siguiente.
describe("parseDateText", () => {
  it("lee una fecha completa", () => {
    expect(parseDateText("03/11/2026")).toBe("2026-11-03");
    expect(parseDateText("29/02/2028")).toBe("2028-02-29");
  });

  it.each(["", "03/11", "03/11/20", "31/02/2026", "29/02/2026", "10/13/2026"])(
    "rechaza %j",
    (text) => {
      expect(parseDateText(text)).toBeNull();
    },
  );
});

describe("formatDateText", () => {
  it("escribe la fecha con día primero", () => {
    expect(formatDateText("2026-11-03")).toBe("03/11/2026");
  });

  it.each([null, "", "2026-02-31"])("deja vacío %j", (iso) => {
    expect(formatDateText(iso)).toBe("");
  });
});
