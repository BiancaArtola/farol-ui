import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Checkbox } from "./Checkbox";

// Caso real: seleccionar filas o aceptar una opción; hacer clic en el texto tiene que
// alternar la casilla igual que en una casilla nativa.
describe("Checkbox", () => {
  it("expone un checkbox con su etiqueta", () => {
    render(<Checkbox label="Recordarme" />);
    expect(
      screen.getByRole("checkbox", { name: "Recordarme" }),
    ).toBeInTheDocument();
  });

  it("alterna al hacer clic en la casilla o en la etiqueta", async () => {
    const handleChange = vi.fn();
    render(<Checkbox label="Recordarme" onChange={handleChange} />);
    const checkbox = screen.getByRole("checkbox");
    await userEvent.click(checkbox);
    expect(checkbox).toBeChecked();
    await userEvent.click(screen.getByText("Recordarme"));
    expect(checkbox).not.toBeChecked();
    expect(handleChange).toHaveBeenCalledTimes(2);
  });

  it("se puede alternar con la barra espaciadora", async () => {
    render(<Checkbox label="Aceptar" />);
    await userEvent.tab();
    await userEvent.keyboard(" ");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("enlaza la ayuda con aria-describedby", () => {
    render(<Checkbox label="Notificaciones" hint="Una vez por semana" />);
    expect(screen.getByRole("checkbox")).toHaveAccessibleDescription(
      "Una vez por semana",
    );
  });

  it("no alterna cuando está deshabilitado", async () => {
    render(<Checkbox label="Bloqueado" disabled />);
    await userEvent.click(screen.getByText("Bloqueado"));
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("admite un estado controlado con checked", () => {
    render(<Checkbox label="Activo" checked onChange={() => undefined} />);
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});

// Caso real: en una tabla, cada fila lleva su casillero "Seleccionar a Juan Pérez" sin texto
// visible; el nombre tiene que seguir llegando a los lectores de pantalla.
describe("Checkbox con la etiqueta oculta", () => {
  it("conserva el nombre accesible y oculta el texto", () => {
    render(<Checkbox label="Seleccionar a Juan Pérez" hideLabel />);
    const checkbox = screen.getByRole("checkbox", {
      name: "Seleccionar a Juan Pérez",
    });
    expect(checkbox).toBeInTheDocument();
    expect(screen.getByText("Seleccionar a Juan Pérez").className).toMatch(
      /visuallyHidden/,
    );
  });
});

// Caso real: "seleccionar todo" en una tabla con solo algunas filas marcadas. Se veía como
// destildado y cada app tenía que poner `indeterminate` a mano con un efecto.
describe("Checkbox indeterminado", () => {
  it("aplica y quita el estado mixto según la prop", () => {
    const { rerender } = render(
      <Checkbox label="Seleccionar todo" indeterminate />,
    );
    const checkbox = screen.getByRole<HTMLInputElement>("checkbox");
    expect(checkbox.indeterminate).toBe(true);
    rerender(<Checkbox label="Seleccionar todo" indeterminate={false} />);
    expect(checkbox.indeterminate).toBe(false);
  });

  it("sigue entregando el input al ref de quien lo usa", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Checkbox label="Seleccionar todo" ref={ref} indeterminate />);
    expect(ref.current?.indeterminate).toBe(true);
  });
});
