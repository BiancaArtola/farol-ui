import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Modal } from "../Modal/Modal";
import { Tour, type TourProps, type TourStep } from "./Tour";

const paso = (id: string): TourStep => ({
  id,
  target: `[data-tour='${id}']`,
  title: `Título ${id}`,
  content: `Texto ${id}`,
});
const STEPS = [paso("uno"), paso("dos"), paso("tres")];

const Pantalla = ({
  visibles = ["uno", "dos", "tres"],
  ...props
}: Partial<TourProps> & { visibles?: string[] }) => (
  <>
    {visibles.map((id) => (
      <button key={id} data-tour={id}>
        {`Botón ${id}`}
      </button>
    ))}
    <Tour open steps={STEPS} onClose={() => undefined} {...props} />
  </>
);

const guia = () => screen.queryByRole("dialog");
const apretar = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));
const marcados = () =>
  screen
    .getAllByRole("button")
    .filter((boton) => boton.hasAttribute("data-farol-tour-target"))
    .map((boton) => boton.textContent);

// jsdom no la tiene: solo la define el test que la necesita.
afterEach(() => {
  Reflect.deleteProperty(HTMLElement.prototype, "checkVisibility");
});

describe("Tour", () => {
  it("explica de a un elemento, lo marca y avisa que se terminó", async () => {
    const onClose = vi.fn();
    render(<Pantalla onClose={onClose} />);
    expect(guia()).toHaveAccessibleName("Título uno");
    expect(guia()).toHaveAccessibleDescription("Texto uno");
    expect(guia()).toHaveTextContent("1 de 3");
    expect(marcados()).toEqual(["Botón uno"]);

    await apretar("Siguiente");
    expect(guia()).toHaveAccessibleName("Título dos");
    expect(marcados()).toEqual(["Botón dos"]);
    await apretar("Anterior");
    expect(guia()).toHaveAccessibleName("Título uno");
    await apretar("Siguiente");
    await apretar("Siguiente");
    expect(
      screen.queryByRole("button", { name: "Saltear" }),
    ).not.toBeInTheDocument();
    await apretar("Listo");
    expect(onClose).toHaveBeenCalledExactlyOnceWith({
      completed: true,
      stepId: "tres",
    });
  });

  it("el foco va a cada paso, para que se lea", async () => {
    render(<Pantalla />);
    expect(guia()).toHaveFocus();
    await apretar("Siguiente");
    expect(guia()).toHaveFocus();
  });

  it("al saltearla dice en qué paso", async () => {
    const onClose = vi.fn();
    render(<Pantalla onClose={onClose} />);
    await apretar("Siguiente");
    await apretar("Saltear");
    expect(onClose).toHaveBeenCalledExactlyOnceWith({
      completed: false,
      stepId: "dos",
    });
  });

  it("deja afuera lo que no está en la pantalla", () => {
    render(<Pantalla visibles={["uno", "tres"]} />);
    expect(guia()).toHaveTextContent("1 de 2");
  });

  // El menú de la computadora y el del celular están los dos en la página, y uno oculto.
  it("de varios elementos iguales usa el que se ve", () => {
    HTMLElement.prototype.checkVisibility = function checkVisibility() {
      return this.textContent !== "Oculto";
    };
    render(
      <>
        <button data-tour="uno">Oculto</button>
        <Pantalla visibles={["uno"]} />
      </>,
    );
    expect(marcados()).toEqual(["Botón uno"]);
  });

  it("sin nada para explicar no aparece ni se da por vista", () => {
    const onClose = vi.fn();
    render(<Pantalla visibles={[]} onClose={onClose} />);
    expect(guia()).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("si lo que sigue desapareció, pasa al siguiente", async () => {
    const { rerender } = render(<Pantalla />);
    rerender(<Pantalla visibles={["uno", "tres"]} />);
    await apretar("Siguiente");
    expect(guia()).toHaveAccessibleName("Título tres");
  });

  it("al cerrarla quita la marca y devuelve el foco a quien la abrió", async () => {
    const ConBoton = () => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button onClick={() => setOpen(true)}>Ver la guía</button>
          <Pantalla open={open} onClose={() => setOpen(false)} />
        </>
      );
    };
    render(<ConBoton />);
    await apretar("Ver la guía");
    await userEvent.keyboard("{Escape}");
    expect(guia()).not.toBeInTheDocument();
    expect(marcados()).toEqual([]);
    expect(screen.getByRole("button", { name: "Ver la guía" })).toHaveFocus();
  });

  // Se puede probar lo que se explica: el diálogo que se abre queda arriba de la guía.
  it("Escape en un Modal abierto encima cierra el Modal y no la guía", async () => {
    const onClose = vi.fn();
    const onCloseModal = vi.fn();
    render(
      <>
        <Pantalla onClose={onClose} />
        <Modal open title="Nuevo" onClose={onCloseModal}>
          <input aria-label="Nombre" />
        </Modal>
      </>,
    );
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.keyboard("{Escape}");
    expect(onCloseModal).toHaveBeenCalledTimes(1);
    expect(onClose).not.toHaveBeenCalled();
  });
});
