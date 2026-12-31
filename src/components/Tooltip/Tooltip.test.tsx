import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TOOLTIP_PLACEMENTS, Tooltip } from "./Tooltip";

const renderTooltip = () =>
  render(
    <Tooltip content="Guardar los cambios">
      <button>Guardar</button>
    </Tooltip>,
  );

// Caso real: un botón con ayuda breve. Aparece con el mouse y también con el teclado, se
// puede descartar con Escape y se enlaza al botón para que el lector la lea.
describe("Tooltip", () => {
  it("empieza oculto y sin referencia en el botón", () => {
    renderTooltip();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(screen.getByRole("button")).not.toHaveAttribute("aria-describedby");
  });

  it("aparece al pasar el mouse y desaparece al salir", async () => {
    const user = userEvent.setup();
    renderTooltip();
    await user.hover(screen.getByRole("button"));
    expect(screen.getByRole("tooltip")).toHaveTextContent(
      "Guardar los cambios",
    );
    await user.unhover(screen.getByRole("button"));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("aparece al enfocar con el teclado y desaparece al salir", async () => {
    const user = userEvent.setup();
    renderTooltip();
    await user.tab();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    await user.tab();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("se conecta al botón con aria-describedby", async () => {
    const user = userEvent.setup();
    renderTooltip();
    await user.hover(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveAccessibleDescription(
      "Guardar los cambios",
    );
  });

  it("conserva el aria-describedby que el botón ya tenía", async () => {
    const user = userEvent.setup();
    render(
      <>
        <p id="ayuda-propia">Se guarda en la nube</p>
        <Tooltip content="Guardar los cambios">
          <button aria-describedby="ayuda-propia">Guardar</button>
        </Tooltip>
      </>,
    );
    expect(screen.getByRole("button")).toHaveAccessibleDescription(
      "Se guarda en la nube",
    );
    await user.hover(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveAccessibleDescription(
      "Se guarda en la nube Guardar los cambios",
    );
  });

  it("Escape lo oculta aunque el botón siga enfocado", async () => {
    const user = userEvent.setup();
    renderTooltip();
    await user.tab();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(screen.getByRole("button")).toHaveFocus();
  });

  // Caso real: en la tabla de cobros del Facturador la ayuda quedaba recortada por el scroll.
  it.each(TOOLTIP_PLACEMENTS)("se ubica en la ventana (%s)", async (lado) => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Ayuda" placement={lado}>
        <button>Ayuda</button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole("button"));
    const { left, maxHeight } = screen.getByRole("tooltip").style;
    expect(left).toMatch(/^\d+px$/);
    expect(maxHeight).toMatch(/^\d+px$/);
  });
});
