import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "../Input/Input";
import { Modal } from "../Modal/Modal";
import { HelpTip } from "./HelpTip";

const text = "Los 11 números de la constancia.";
const panel = () => screen.getByText(text);

afterEach(() => vi.useRealTimers());

// Caso real: el Facturador explica campos poco obvios con un "?" propio que no era un botón y en
// el celular no se podía abrir.
describe("HelpTip", () => {
  it("es un botón con nombre y con la explicación conectada aunque esté cerrada", () => {
    render(<HelpTip label="Ayuda: CUIT">{text}</HelpTip>);
    expect(
      screen.getByRole("button", { name: "Ayuda: CUIT" }),
    ).toHaveAccessibleDescription(text);
    expect(panel()).not.toBeVisible();
  });

  it("se abre con el teclado y se cierra con Escape o al salir", async () => {
    render(<HelpTip>{text}</HelpTip>);
    await userEvent.tab();
    expect(panel()).toBeVisible();
    await userEvent.keyboard("{Escape}");
    expect(panel()).not.toBeVisible();
    await userEvent.keyboard("{Enter}");
    expect(panel()).toBeVisible();
    await userEvent.tab();
    expect(panel()).not.toBeVisible();
  });

  it("se abre al tocarlo y se cierra al tocar afuera", async () => {
    render(
      <>
        <HelpTip>{text}</HelpTip>
        <p>Afuera</p>
      </>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Ayuda" }));
    expect(panel()).toBeVisible();
    await userEvent.click(screen.getByText("Afuera"));
    expect(panel()).not.toBeVisible();
  });

  it("da tiempo a pasar el mouse a la explicación", () => {
    vi.useFakeTimers();
    render(<HelpTip>{text}</HelpTip>);
    const anchor = screen.getByRole("button").parentElement as HTMLElement;
    fireEvent.mouseEnter(anchor);
    fireEvent.mouseLeave(anchor);
    expect(panel()).toBeVisible();
    fireEvent.mouseEnter(anchor);
    act(() => vi.advanceTimersByTime(1000));
    expect(panel()).toBeVisible();
    fireEvent.mouseLeave(anchor);
    act(() => vi.advanceTimersByTime(1000));
    expect(panel()).not.toBeVisible();
  });

  it("al tocarlo queda abierto aunque el navegador simule que el mouse se fue", () => {
    vi.useFakeTimers();
    render(<HelpTip>{text}</HelpTip>);
    const button = screen.getByRole("button");
    act(() => button.focus());
    fireEvent.mouseLeave(button.parentElement as HTMLElement);
    act(() => vi.advanceTimersByTime(1000));
    expect(panel()).toBeVisible();
  });

  it("dentro de un Modal, Escape cierra primero la explicación", async () => {
    const handleClose = vi.fn();
    render(
      <Modal open onClose={handleClose} title="Emisor">
        <HelpTip>{text}</HelpTip>
      </Modal>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Ayuda" }));
    await userEvent.keyboard("{Escape}");
    expect(handleClose).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(handleClose).toHaveBeenCalledOnce();
  });
});

describe("help en un campo", () => {
  it("pone el botón junto a la etiqueta sin cambiar el nombre del campo", () => {
    render(<Input label="CUIT" help={text} />);
    expect(screen.getByRole("textbox", { name: "CUIT" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Ayuda: CUIT" }),
    ).toHaveAccessibleDescription(text);
  });

  it("si la etiqueta no es texto, el botón se llama Ayuda; helpLabel lo cambia", () => {
    const { rerender } = render(<Input label={<b>CUIT</b>} help={text} />);
    expect(screen.getByRole("button", { name: "Ayuda" })).toBeInTheDocument();
    rerender(<Input label="CUIT" help={text} helpLabel="Qué es el CUIT" />);
    expect(
      screen.getByRole("button", { name: "Qué es el CUIT" }),
    ).toBeInTheDocument();
  });
});
