import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./Input";

// Caso real: un campo de formulario sin etiqueta asociada es invisible para un lector de
// pantalla, y un error que no está enlazado al campo no se anuncia al enfocarlo.
describe("Input", () => {
  it("asocia la etiqueta al campo", () => {
    render(<Input label="Correo" />);
    expect(screen.getByLabelText("Correo")).toBeInTheDocument();
  });

  it("mantiene la etiqueta accesible aunque se oculte visualmente", () => {
    render(<Input label="Buscar" hideLabel />);
    expect(screen.getByRole("textbox", { name: "Buscar" })).toBeInTheDocument();
  });

  it("enlaza la ayuda con aria-describedby", () => {
    render(<Input label="Clave" hint="Mínimo 8 caracteres" />);
    expect(screen.getByLabelText("Clave")).toHaveAccessibleDescription(
      "Mínimo 8 caracteres",
    );
  });

  it("con error marca aria-invalid y anuncia el mensaje", () => {
    render(<Input label="Correo" error="Falta la arroba" />);
    const input = screen.getByLabelText("Correo");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Falta la arroba");
    expect(screen.getByRole("alert")).toHaveTextContent("Falta la arroba");
  });

  it("describe a la vez la ayuda y el error", () => {
    render(<Input label="Edad" hint="En años" error="Debe ser un número" />);
    expect(screen.getByLabelText("Edad")).toHaveAccessibleDescription(
      "En años Debe ser un número",
    );
  });

  it("sin error no declara aria-invalid", () => {
    render(<Input label="Nombre" />);
    expect(screen.getByLabelText("Nombre")).not.toHaveAttribute("aria-invalid");
  });

  it("respeta un id propio y los atributos nativos", async () => {
    const handleChange = vi.fn();
    render(
      <Input
        label="Ciudad"
        id="ciudad"
        placeholder="Bahía Blanca"
        onChange={handleChange}
      />,
    );
    const input = screen.getByLabelText("Ciudad");
    expect(input).toHaveAttribute("id", "ciudad");
    await userEvent.type(input, "Sur");
    expect(handleChange).toHaveBeenCalledTimes(3);
    expect(input).toHaveValue("Sur");
  });

  it("reenvía el ref al input nativo", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input label="Con ref" ref={ref} />);
    expect(ref.current).toBe(screen.getByLabelText("Con ref"));
  });
});

// Caso real: el CUIT se tipea sin guiones, o se pega con ellos, y tiene que quedar XX-XXXXXXXX-X.
describe("Input con máscara", () => {
  const CUIT = "##-########-#";

  it("acomoda los separadores al escribir y avisa con el valor formateado", async () => {
    const handleChange = vi.fn();
    render(
      <Input
        label="CUIT"
        mask={CUIT}
        onChange={(event) => handleChange(event.target.value)}
      />,
    );
    const input = screen.getByLabelText("CUIT");
    await userEvent.type(input, "20a123456786999");
    expect(input).toHaveValue("20-12345678-6");
    expect(handleChange).toHaveBeenLastCalledWith("20-12345678-6");
    expect(input).toHaveAttribute("inputmode", "numeric");
  });

  it('rechaza type="number", que no puede contener la máscara', () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() =>
      render(<Input label="CUIT" type="number" mask={CUIT} />),
    ).toThrow("type=");
    vi.restoreAllMocks();
  });

  it("formatea el valor inicial", () => {
    render(<Input label="CUIT" mask={CUIT} defaultValue="20123456786" />);
    expect(screen.getByLabelText("CUIT")).toHaveValue("20-12345678-6");
  });

  it("Supr sobre el separador borra el dígito siguiente", async () => {
    render(<Input label="CUIT" mask={CUIT} defaultValue="20123" />);
    const input = screen.getByLabelText("CUIT");
    await userEvent.type(input, "{Delete}", {
      initialSelectionStart: 2,
      initialSelectionEnd: 2,
    });
    expect(input).toHaveValue("20-23");
  });

  it("deja borrar a través del separador y corregir en el medio", async () => {
    render(<Input label="CUIT" mask={CUIT} defaultValue="201" />);
    const input = screen.getByLabelText<HTMLInputElement>("CUIT");
    await userEvent.type(input, "{Backspace}{Backspace}");
    expect(input).toHaveValue("2");

    await userEvent.clear(input);
    await userEvent.type(input, "2012");
    await userEvent.type(input, "9", {
      initialSelectionStart: 1,
      initialSelectionEnd: 1,
    });
    expect(input).toHaveValue("29-012");
    expect(input.selectionStart).toBe(2);
  });
});

// Caso real: la etiqueta de un campo opcional lleva "(opcional)" y un ícono de ayuda; el campo
// tiene que seguir encontrándose por su nombre, y la ayuda puede llevar énfasis.
describe("Input con etiqueta y ayuda con contenido", () => {
  it("acepta contenido en label y hint y los enlaza al control", () => {
    render(
      <Input
        label={
          <>
            Nombre <span>(opcional)</span>
          </>
        }
        hint={
          <>
            Se completa <b>sola</b>.
          </>
        }
      />,
    );
    const input = screen.getByRole("textbox", { name: /Nombre/ });
    expect(input).toHaveAccessibleName("Nombre (opcional)");
    expect(input).toHaveAccessibleDescription("Se completa sola.");
  });
});

// Caso real: formularios con campos opcionales marcados siempre igual.
describe("Input opcional", () => {
  it("suma la marca al nombre accesible", () => {
    render(<Input label="Nombre" optionalText="(opcional)" />);
    expect(
      screen.getByRole("textbox", { name: "Nombre (opcional)" }),
    ).toBeInTheDocument();
  });
});

// Caso real: el pie de emisión del Facturador pisaba el CSS del campo para poner la etiqueta al lado.
describe('labelPosition="side"', () => {
  const fieldOf = (hideLabel: boolean) => {
    render(
      <Input label="Aprobación" labelPosition="side" hideLabel={hideLabel} />,
    );
    return screen.getByLabelText("Aprobación").parentElement;
  };

  it("pone la etiqueta al costado y conserva el nombre del campo", () => {
    expect(fieldOf(false)?.className).toMatch(/side/);
  });

  it("con la etiqueta oculta no reserva el costado", () => {
    expect(fieldOf(true)?.className).not.toMatch(/side/);
  });
});

// Caso real: el Facturador armaba con CSS propio el recuadro del importe con su "$" al lado.
describe("Input con textos fijos", () => {
  it("los dice como descripción, junto con la ayuda, y no los suma al valor", async () => {
    render(
      <Input label="Importe" startText="$" endText="ARS" hint="Sin puntos" />,
    );
    const campo = screen.getByRole("textbox", { name: "Importe" });
    await userEvent.type(campo, "100");
    expect(campo).toHaveValue("100");
    expect(campo).toHaveAccessibleDescription("$ ARS Sin puntos");
  });

  it("un clic en el texto lleva el foco al campo", async () => {
    render(<Input label="Importe" startText="$" />);
    await userEvent.click(screen.getByText("$"));
    expect(screen.getByRole("textbox")).toHaveFocus();
  });

  it("con un texto que aparece al escribir no pierde el foco ni lo tipeado", async () => {
    const Distancia = () => {
      const [valor, setValor] = useState("");
      return (
        <Input
          label="Distancia"
          value={valor}
          endText={valor ? "km" : ""}
          onChange={(event) => setValor(event.target.value)}
        />
      );
    };
    render(<Distancia />);
    const campo = screen.getByRole("textbox");
    await userEvent.type(campo, "120");
    expect(screen.getByRole("textbox")).toHaveValue("120");
    expect(screen.getByRole("textbox")).toHaveFocus();
  });
});
