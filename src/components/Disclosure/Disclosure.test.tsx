import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Disclosure } from "./Disclosure";

// Caso real: el detalle técnico de un error (Cota) y las tandas del Historial (Facturador) usaban
// un `<details>` suelto, cada uno con su estilo.
describe("Disclosure", () => {
  it("empieza cerrado y se abre desde el resumen", async () => {
    render(<Disclosure summary="Ver detalle">Contenido</Disclosure>);
    expect(screen.getByText("Contenido")).not.toBeVisible();
    await userEvent.click(screen.getByText("Ver detalle"));
    expect(screen.getByText("Contenido")).toBeVisible();
  });

  it("con `open` empieza abierto", () => {
    render(
      <Disclosure summary="Ver detalle" open>
        Contenido
      </Disclosure>,
    );
    expect(screen.getByText("Contenido")).toBeVisible();
  });
});
