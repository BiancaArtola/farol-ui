import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Text, TEXT_TONES } from "./Text";

// Caso real: cada app escribía sus títulos a mano y el mismo "título de sección" terminaba
// con tamaños distintos según la pantalla, o se elegía un h4 solo porque se veía más chico.
describe("Text", () => {
  it.each([
    ["h1", "H1"],
    ["h2", "H2"],
    ["h3", "H3"],
    ["h4", "H4"],
    ["body", "P"],
    ["small", "P"],
    ["eyebrow", "P"],
  ] as const)("la variante %s renderiza %s con su clase", (variant, tag) => {
    render(<Text variant={variant}>Comprobantes</Text>);
    const texto = screen.getByText("Comprobantes");
    expect(texto.tagName).toBe(tag);
    expect(texto.className).toContain(variant);
  });

  it("sin variante es un párrafo de cuerpo", () => {
    render(<Text>Comprobantes</Text>);
    const texto = screen.getByText("Comprobantes");
    expect(texto.tagName).toBe("P");
    expect(texto.className).toContain("body");
  });

  it("`as` cambia la etiqueta sin cambiar la apariencia", () => {
    render(
      <Text variant="h3" as="h2">
        Emisores
      </Text>,
    );
    const titulo = screen.getByRole("heading", { level: 2, name: "Emisores" });
    expect(titulo.className).toContain("h3");
  });

  it.each(TEXT_TONES)("aplica el tono %s", (tone) => {
    render(<Text tone={tone}>Aviso</Text>);
    expect(screen.getByText("Aviso").className).toContain(tone);
  });

  it("reenvía atributos y suma la clase del usuario", () => {
    render(
      <Text id="resumen" className="extra">
        Resumen
      </Text>,
    );
    const texto = screen.getByText("Resumen");
    expect(texto).toHaveAttribute("id", "resumen");
    expect(texto).toHaveClass("extra");
  });

  // Caso real: la descripción de un cobro ocupaba media tabla en el Facturador.
  it("con maxLines limita los renglones y conserva el estilo propio", () => {
    render(
      <Text maxLines={3} style={{ opacity: 0.5 }}>
        Descripción larga
      </Text>,
    );
    const texto = screen.getByText("Descripción larga");
    expect(texto.className).toContain("clamped");
    expect(texto.style.webkitLineClamp).toBe("3");
    expect(texto.style.opacity).toBe("0.5");
  });
});
