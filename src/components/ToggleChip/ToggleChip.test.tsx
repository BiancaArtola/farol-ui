import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ToggleChip } from "./ToggleChip";

// Caso real: los filtros por estado del Facturador ("Todos 15", "Revisar 5").
describe("ToggleChip", () => {
  it("anuncia si el filtro está puesto", () => {
    const { rerender } = render(<ToggleChip isPressed>Revisar</ToggleChip>);
    const chip = screen.getByRole("button", { name: "Revisar" });
    expect(chip).toHaveAttribute("aria-pressed", "true");
    rerender(<ToggleChip isPressed={false}>Revisar</ToggleChip>);
    expect(chip).toHaveAttribute("aria-pressed", "false");
  });

  it("el contador es parte del nombre, también en cero", () => {
    render(
      <ToggleChip isPressed={false} count={0}>
        Revisar
      </ToggleChip>,
    );
    expect(
      screen.getByRole("button", { name: "Revisar 0" }),
    ).toBeInTheDocument();
  });

  it("avisa el clic y no envía el formulario que lo contiene", async () => {
    const handleClick = vi.fn();
    const handleSubmit = vi.fn();
    render(
      <form onSubmit={handleSubmit}>
        <ToggleChip isPressed={false} onClick={handleClick}>
          Listo
        </ToggleChip>
      </form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Listo" }));
    expect(handleClick).toHaveBeenCalledOnce();
    expect(handleSubmit).not.toHaveBeenCalled();
  });
});
