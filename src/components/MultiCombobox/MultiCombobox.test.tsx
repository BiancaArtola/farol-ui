import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { MultiCombobox } from "./MultiCombobox";

const options = [
  { value: "620100", label: "Programación" },
  { value: "692000", label: "Contabilidad" },
  { value: "711001", label: "Arquitectura" },
];

const Controlled = ({ initial = [] }: { initial?: string[] }) => {
  const [values, setValues] = useState(initial);
  return (
    <form aria-label="Ficha">
      <MultiCombobox
        label="Actividades"
        name="actividad"
        options={options}
        values={values}
        onChange={setValues}
      />
    </form>
  );
};

const enviado = () =>
  new FormData(screen.getByRole<HTMLFormElement>("form")).getAll("actividad");

// Caso real: las actividades secundarias de un cliente en Cota, un campo repetido por cada una
// sobre una lista de mil.
describe("MultiCombobox", () => {
  it("suma lo elegido, lo anuncia y deja de ofrecerlo", async () => {
    const user = userEvent.setup();
    render(<Controlled initial={["620100"]} />);
    const input = screen.getByRole("combobox", { name: "Actividades" });
    await user.type(input, "conta{Enter}");
    expect(enviado()).toEqual(["620100", "692000"]);
    expect(input).toHaveValue("");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Contabilidad: agregado",
    );
    await user.click(input);
    expect(
      screen.getAllByRole("option").map((option) => option.textContent),
    ).toEqual(["Arquitectura"]);
  });

  it("escribir y borrar no deja marcada una opción que Enter agregue sin querer", async () => {
    const user = userEvent.setup();
    render(<Controlled />);
    await user.type(screen.getByRole("combobox"), "a{Backspace}{Enter}");
    expect(enviado()).toEqual([]);
  });

  it("al quitar uno, el foco vuelve al campo", async () => {
    render(<Controlled initial={["620100", "692000"]} />);
    await userEvent.click(
      screen.getByRole("button", { name: "Quitar Programación" }),
    );
    expect(enviado()).toEqual(["692000"]);
    expect(screen.getByRole("combobox")).toHaveFocus();
  });

  it("un valor que ya no está entre las opciones se ve y se puede quitar", async () => {
    render(<Controlled initial={["999"]} />);
    await userEvent.click(screen.getByRole("button", { name: "Quitar 999" }));
    expect(enviado()).toEqual([]);
  });
});
