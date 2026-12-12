import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Popover } from "./Popover";

const boxAt = (top: number) => new DOMRect(0, top, 100, 20);

// Caso real: un popover dentro de una lista con scroll. Si el botón queda tapado, el panel no
// puede quedar flotando solo, pero lo que la persona escribió adentro tiene que seguir ahí.
describe("useFloatingPanel", () => {
  it("oculta el panel sin desmontarlo cuando el contenedor tapa al disparador", async () => {
    const user = userEvent.setup();
    render(
      <div data-testid="lista" style={{ overflow: "auto" }}>
        <Popover trigger={<button>Filtrar</button>} label="Filtro">
          <input aria-label="Texto" />
        </Popover>
      </div>,
    );
    const list = screen.getByTestId("lista");
    vi.spyOn(list, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, 200, 300, 300),
    );
    await user.click(screen.getByRole("button", { name: "Filtrar" }));
    await user.type(screen.getByLabelText("Texto"), "borrador");
    const anchor = screen.getByRole("button").parentElement as HTMLElement;
    const anchorBox = vi.spyOn(anchor, "getBoundingClientRect");
    const panel = screen.getByRole("dialog", { hidden: true });

    anchorBox.mockReturnValue(boxAt(550));
    fireEvent.scroll(list);
    expect(panel.style.visibility).toBe("hidden");

    anchorBox.mockReturnValue(boxAt(300));
    fireEvent.scroll(list);
    expect(panel.style.visibility).toBe("");
    expect(screen.getByLabelText("Texto")).toHaveValue("borrador");
  });
});
