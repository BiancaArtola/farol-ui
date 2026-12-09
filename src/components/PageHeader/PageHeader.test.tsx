import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHeader } from "./PageHeader";

// Caso real (facturador-rcel): cada pantalla abre con su encabezado y tiene que tener un solo h1;
// la línea de contexto y la descripción no son títulos.
describe("PageHeader", () => {
  it("el título es el h1 de la pantalla y lo demás es texto", () => {
    render(
      <PageHeader
        eyebrow="Factura C · Noviembre 2026"
        title="Facturar cobros"
        description="Revisar los borradores y emitir el lote en ARCA."
      />,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Facturar cobros" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.getByText("Factura C · Noviembre 2026").tagName).toBe("P");
    expect(
      screen.getByText("Revisar los borradores y emitir el lote en ARCA."),
    ).toBeInTheDocument();
  });

  it("muestra las acciones solo si hay", () => {
    const { rerender, container } = render(<PageHeader title="Emisores" />);
    expect(container.querySelectorAll("button")).toHaveLength(0);
    rerender(
      <PageHeader title="Emisores" actions={<button>Agregar emisor</button>} />,
    );
    expect(
      screen.getByRole("button", { name: "Agregar emisor" }),
    ).toBeInTheDocument();
  });

  it("no es un <header>, para no heredar los estilos del encabezado del sitio", () => {
    const { container } = render(<PageHeader title="Historial" />);
    expect(container.querySelector("header")).toBeNull();
  });
});

// Caso real (Cota): como h1 de página el título quedaba chico al lado de las tarjetas y la tabla.
describe("PageHeader size", () => {
  it("por defecto no agrega la clase grande; con size lg sí", () => {
    const { rerender } = render(<PageHeader title="Panel" />);
    expect(screen.getByRole("heading").className).not.toMatch(/titleLarge/);
    rerender(<PageHeader title="Panel" size="lg" />);
    expect(screen.getByRole("heading").className).toMatch(/titleLarge/);
  });
});
