import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Stack } from "./Stack";

// Caso real: un formulario apila campos en columna y deja los botones en una fila;
// ambos necesitan la misma separación de los tokens sin repetir CSS en cada pantalla.
describe("Stack", () => {
  it("por defecto apila en columna con separación 3", () => {
    render(<Stack data-testid="pila">x</Stack>);
    const pila = screen.getByTestId("pila");
    expect(pila.className).toContain("column");
    expect(pila.className).toContain("gap3");
    expect(pila.className).toContain("align-stretch");
    expect(pila.className).toContain("justify-start");
    expect(pila.className).not.toContain("wrapped");
  });

  it("aplica dirección, separación, alineación y distribución", () => {
    render(
      <Stack
        data-testid="pila"
        direction="row"
        gap={5}
        align="center"
        justify="between"
      >
        x
      </Stack>,
    );
    const pila = screen.getByTestId("pila");
    expect(pila.className).toContain("row");
    expect(pila.className).toContain("gap5");
    expect(pila.className).toContain("align-center");
    expect(pila.className).toContain("justify-between");
  });

  it("con isWrapped permite el salto de línea", () => {
    render(
      <Stack data-testid="pila" isWrapped>
        x
      </Stack>,
    );
    expect(screen.getByTestId("pila").className).toContain("wrapped");
  });

  it("reenvía atributos y suma la clase del usuario", () => {
    render(
      <Stack role="group" aria-label="Acciones" className="extra">
        x
      </Stack>,
    );
    const grupo = screen.getByRole("group", { name: "Acciones" });
    expect(grupo).toHaveClass("extra");
  });
});
