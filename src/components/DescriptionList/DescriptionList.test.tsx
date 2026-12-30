import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DescriptionList } from "./DescriptionList";

// Caso real: la tarjeta de categoría de Cota y el resumen de un extracto del Facturador armaban
// a mano la lista de datos con su valor.
describe("DescriptionList", () => {
  it("asocia cada dato con su valor", () => {
    render(
      <DescriptionList
        aria-label="Categoría"
        items={[
          { id: "tope", label: "Tope anual", value: "$ 10", hint: "Vigente" },
          { id: "uso", label: "Usado", value: "92 %", tone: "warning" },
        ]}
      />,
    );
    expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(
      ["Tope anual", "Usado"],
    );
    const [tope] = screen.getAllByRole("definition");
    expect(tope).toHaveTextContent("$ 10");
    expect(tope).toHaveTextContent("Vigente");
  });
});
