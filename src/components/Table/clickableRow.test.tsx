import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { clickableRowProps } from "./clickableRow";

const renderRow = (onActivate: () => void) =>
  render(
    <table>
      <tbody>
        <tr {...clickableRowProps(onActivate)}>
          <td>
            Juan Pérez
            <input aria-label="Nota" />
          </td>
        </tr>
      </tbody>
    </table>,
  );

// Caso real: una fila que abre un detalle solo con el mouse deja afuera a quien usa el teclado.
describe("clickableRowProps", () => {
  it("abre con Enter y con Espacio cuando el foco está en la fila", async () => {
    const handleActivate = vi.fn();
    renderRow(handleActivate);
    await userEvent.tab();
    expect(screen.getByRole("row")).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    expect(handleActivate).toHaveBeenCalledTimes(2);
  });

  it("no abre con otras teclas", async () => {
    const handleActivate = vi.fn();
    renderRow(handleActivate);
    await userEvent.tab();
    await userEvent.keyboard("a{Escape}");
    expect(handleActivate).not.toHaveBeenCalled();
  });

  it("no abre con las teclas de un control de adentro, que siguen funcionando", async () => {
    const handleActivate = vi.fn();
    renderRow(handleActivate);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.keyboard("a b{Enter}");
    expect(screen.getByRole("textbox", { name: "Nota" })).toHaveValue("a b");
    expect(handleActivate).not.toHaveBeenCalled();
  });
});
