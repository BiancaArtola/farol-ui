import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "../Button/Button";
import { SelectionBar } from "./SelectionBar";

// Caso real: Cota (borrar clientes) y el Facturador (cobros y movimientos) armaban cada uno su
// barra para lo tildado en una tabla, y ninguna anunciaba cuántos había elegidos.
describe("SelectionBar", () => {
  it("sin nada elegido no hay barra, pero el lugar del aviso ya existe", () => {
    render(<SelectionBar count={0}>acciones</SelectionBar>);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("anuncia la cantidad, en singular y en plural, con el mismo aviso", () => {
    const { rerender } = render(<SelectionBar count={0}>x</SelectionBar>);
    const status = screen.getByRole("status");
    rerender(<SelectionBar count={1}>x</SelectionBar>);
    expect(status).toHaveTextContent("1 seleccionado");
    rerender(<SelectionBar count={3}>x</SelectionBar>);
    expect(status).toHaveTextContent("3 seleccionados");
  });

  it("agrupa las acciones con su nombre y vacía la selección", async () => {
    const onClear = vi.fn();
    render(
      <SelectionBar
        count={2}
        label="Acciones para los clientes"
        onClear={onClear}
        clearLabel="Ninguno"
      >
        <Button>Borrar</Button>
      </SelectionBar>,
    );
    expect(
      screen.getByRole("group", { name: "Acciones para los clientes" }),
    ).toContainElement(screen.getByRole("button", { name: "Borrar" }));
    await userEvent.click(screen.getByRole("button", { name: "Ninguno" }));
    expect(onClear).toHaveBeenCalledOnce();
  });
});
