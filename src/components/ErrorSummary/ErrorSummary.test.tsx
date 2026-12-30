import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Input } from "../Input/Input";
import { RadioGroup } from "../Radio/RadioGroup";
import { ErrorSummary } from "./ErrorSummary";

const errors = [
  { fieldId: "cuit", label: "CUIT", message: "Falta un número" },
  { fieldId: "actividad", label: "Actividad", message: "Elegir una" },
];

// Caso real: en la ficha de un cliente de Cota el error podía quedar fuera de la pantalla, y al
// guardar parecía que no pasaba nada.
describe("ErrorSummary", () => {
  it("sin errores no dibuja nada", () => {
    const { container } = render(<ErrorSummary errors={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("se anuncia y cada enlace enfoca su campo, también dentro de un grupo", async () => {
    render(
      <>
        <ErrorSummary errors={errors} />
        <Input id="cuit" label="CUIT" />
        <RadioGroup
          id="actividad"
          legend="Actividad"
          options={[{ value: "servicios", label: "Servicios" }]}
          value=""
          onChange={() => undefined}
        />
      </>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Falta un número");
    await userEvent.click(screen.getByRole("link", { name: "CUIT" }));
    expect(screen.getByRole("textbox", { name: "CUIT" })).toHaveFocus();
    await userEvent.click(screen.getByRole("link", { name: "Actividad" }));
    expect(screen.getByRole("radio", { name: "Servicios" })).toHaveFocus();
  });
});
