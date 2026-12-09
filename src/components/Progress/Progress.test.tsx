import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Progress } from "./Progress";

// Caso real: la importación de un Excel informa su avance; el lector de pantalla tiene
// que poder consultar el valor, y sin valor conocido no debe inventar uno.
describe("Progress", () => {
  it("expone el valor, el mínimo y el máximo", () => {
    render(<Progress label="Importación" value={40} />);
    const bar = screen.getByRole("progressbar", { name: "Importación" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
  });

  it("acota un valor que se pasa del máximo", () => {
    render(<Progress label="Importación" value={120} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute(
      "aria-valuenow",
      "100",
    );
  });

  it("sin valor es indeterminada y no declara aria-valuenow", () => {
    render(<Progress label="Procesando" />);
    expect(screen.getByRole("progressbar")).not.toHaveAttribute(
      "aria-valuenow",
    );
  });

  it("muestra el porcentaje solo si se pide y hay valor", () => {
    const { rerender } = render(<Progress label="Subida" value={25} />);
    expect(screen.queryByText("25%")).not.toBeInTheDocument();
    rerender(<Progress label="Subida" value={25} showValue />);
    expect(screen.getByText("25%")).toBeInTheDocument();
  });

  it("calcula el porcentaje con un máximo propio", () => {
    render(<Progress label="Pasos" value={3} max={4} showValue />);
    expect(screen.getByText("75%")).toBeInTheDocument();
  });
});

// Caso real (facturador-rcel): el pie muestra "Emitiendo: 2 de 5…" al lado de la barra; la
// etiqueta visible repetiría el mismo texto, pero la barra tiene que seguir teniendo nombre.
describe("Progress con hideLabel", () => {
  it("no muestra la etiqueta pero la barra conserva su nombre accesible", () => {
    render(<Progress label="Avance del lote" value={2} max={5} hideLabel />);
    expect(screen.queryByText("Avance del lote")).not.toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", { name: "Avance del lote" }),
    ).toHaveAttribute("aria-valuenow", "2");
  });

  it("con showValue sigue mostrando el porcentaje", () => {
    render(<Progress label="Avance" value={1} max={4} hideLabel showValue />);
    expect(screen.getByText("25%")).toBeInTheDocument();
    expect(screen.queryByText("Avance")).not.toBeInTheDocument();
  });
});

// Caso real (Cota): en una tabla con muchas barras "todo bien", el color de cada una le compite
// a las que piden atención; el tono neutro las deja en gris.
describe("Progress neutral", () => {
  it("el relleno usa la clase del tono neutro", () => {
    render(<Progress label="Uso" value={30} tone="neutral" />);
    const fill = screen.getByRole("progressbar").firstElementChild;
    expect(fill?.className).toMatch(/neutral/);
  });
});
