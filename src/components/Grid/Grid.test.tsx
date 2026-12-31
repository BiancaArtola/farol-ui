import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Grid } from "./Grid";

// Caso real: Cota repetía en su CSS la misma grilla para los indicadores y su esqueleto de carga.
describe("Grid", () => {
  it("pasa el ancho mínimo, la separación y las columnas del celular", () => {
    render(
      <Grid
        data-testid="grilla"
        minColumnWidth="10rem"
        gap={2}
        mobileColumns={3}
      >
        x
      </Grid>,
    );
    const grilla = screen.getByTestId("grilla");
    expect(grilla.style.getPropertyValue("--grid-min")).toBe("10rem");
    expect(grilla.style.getPropertyValue("--grid-gap")).toBe(
      "var(--farol-space-2)",
    );
    expect(grilla.style.getPropertyValue("--grid-mobile-columns")).toBe("3");
    expect(grilla.className).toContain("fixedOnMobile");
  });

  it("sin mobileColumns no fija las del celular y respeta clase y estilo propios", () => {
    render(
      <Grid data-testid="grilla" className="propia" style={{ margin: 4 }}>
        x
      </Grid>,
    );
    const grilla = screen.getByTestId("grilla");
    expect(grilla.className).not.toContain("fixedOnMobile");
    expect(grilla).toHaveClass("propia");
    expect(grilla.style.margin).toBe("4px");
  });
});
