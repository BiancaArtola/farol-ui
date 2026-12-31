import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "./CopyButton";

const writeText = vi.fn<(texto: string) => Promise<void>>();

const copiar = () =>
  act(async () => {
    fireEvent.click(screen.getByRole("button"));
    await Promise.resolve();
  });

// Caso real: el token de la extensión de Cota se muestra una sola vez y hay que copiarlo; si el
// navegador no deja, tiene que quedar claro que no se copió.
describe("CopyButton", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("copia el valor, lo avisa y al rato vuelve a como estaba", async () => {
    const onCopied = vi.fn();
    render(<CopyButton value="abc" onCopied={onCopied} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await copiar();
    expect(writeText).toHaveBeenCalledWith("abc");
    expect(onCopied).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button")).toHaveTextContent("Copiado");
    expect(screen.getByRole("status")).toHaveTextContent("Copiado");
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("button")).toHaveTextContent("Copiar");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("si el navegador no deja, lo dice y avisa a la app", async () => {
    const onCopyError = vi.fn();
    writeText.mockRejectedValue(new Error("denegado"));
    render(<CopyButton value="abc" onCopyError={onCopyError} />);
    await copiar();
    expect(screen.getByRole("button")).toHaveTextContent("No se pudo copiar");
    expect(onCopyError).toHaveBeenCalledTimes(1);
  });

  it("sin portapapeles (página sin HTTPS) también termina en el error", async () => {
    vi.stubGlobal("navigator", {});
    render(<CopyButton value="abc" />);
    await copiar();
    expect(screen.getByRole("button")).toHaveTextContent("No se pudo copiar");
  });

  it("si cambia el valor, deja de decir que está copiado", async () => {
    const { rerender } = render(<CopyButton value="abc" />);
    await copiar();
    rerender(<CopyButton value="otro" />);
    expect(screen.getByRole("button")).toHaveTextContent("Copiar");
  });

  it("con iconOnly conserva su nombre", async () => {
    render(<CopyButton value="abc" iconOnly label="Copiar CUIT" />);
    await copiar();
    expect(
      screen.getByRole("button", { name: "Copiar CUIT" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Copiado");
  });

  it("respeta el nombre que le pasa la app, por ejemplo uno por fila", () => {
    render(<CopyButton value="abc" aria-label="Copiar CUIT de Juan" />);
    expect(
      screen.getByRole("button", { name: "Copiar CUIT de Juan" }),
    ).toBeInTheDocument();
  });
});
