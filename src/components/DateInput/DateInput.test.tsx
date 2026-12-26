import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DateInput, type DateInputProps } from "./DateInput";

const Harness = ({
  initial = null,
  onChange,
  ...props
}: Partial<DateInputProps> & { initial?: string | null }) => {
  const [value, setValue] = useState(initial);
  return (
    <form aria-label="Filtros">
      <DateInput
        label="Desde"
        {...props}
        value={value}
        onChange={(next) => {
          setValue(next);
          onChange?.(next);
        }}
      />
      <button type="button" onClick={() => setValue(null)}>
        Limpiar
      </button>
    </form>
  );
};

const field = () => screen.getByLabelText("Desde");

// Caso real: los filtros de fecha de Cota. `type="date"` muestra vacía una fecha inexistente y
// cambia de formato con el idioma del navegador.
describe("DateInput", () => {
  it("muestra la fecha con día primero", () => {
    render(<Harness initial="2026-11-03" />);
    expect(field()).toHaveValue("03/11/2026");
  });

  it("pone las barras solo y avisa una vez, al completar la fecha", async () => {
    const handleChange = vi.fn();
    render(<Harness onChange={handleChange} />);
    await userEvent.type(field(), "03112026");
    await userEvent.tab();
    expect(field()).toHaveValue("03/11/2026");
    expect(handleChange).toHaveBeenCalledExactlyOnceWith("2026-11-03");
  });

  it("al salir con una fecha inexistente muestra el error y conserva lo escrito", async () => {
    const handleChange = vi.fn();
    render(<Harness onChange={handleChange} />);
    await userEvent.type(field(), "31022026");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("Fecha inválida");
    expect(field()).toHaveValue("31/02/2026");
    expect(field()).toBeInvalid();
    expect(handleChange).not.toHaveBeenCalled();
  });

  // Si no avisara, el formulario guardaría la fecha anterior con otra a la vista.
  it("al dejar incompleta una fecha que era válida avisa null", async () => {
    const handleChange = vi.fn();
    render(<Harness initial="2026-11-03" onChange={handleChange} />);
    await userEvent.type(field(), "{Backspace}{Enter}");
    expect(handleChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(field()).toHaveValue("03/11/202");
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("vaciar el campo avisa null, sin error", async () => {
    const handleChange = vi.fn();
    render(<Harness initial="2026-11-03" onChange={handleChange} />);
    await userEvent.clear(field());
    await userEvent.tab();
    expect(handleChange).toHaveBeenCalledExactlyOnceWith(null);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("sigue a la fecha cuando cambia desde afuera", async () => {
    render(<Harness initial="2026-11-03" />);
    await userEvent.click(screen.getByRole("button", { name: "Limpiar" }));
    expect(field()).toHaveValue("");
  });

  it("con name el formulario envía la fecha en ISO", () => {
    render(<Harness initial="2026-11-03" name="desde" />);
    expect(screen.getByRole("form")).toHaveFormValues({ desde: "2026-11-03" });
  });

  it("el error de quien lo usa tiene prioridad", async () => {
    render(<Harness error="Es posterior a Hasta" />);
    await userEvent.type(field(), "31");
    await userEvent.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("Es posterior a Hasta");
  });
});
