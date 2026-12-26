import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DialogProvider, useDialog, type ConfirmOptions } from "./Dialog";

interface HarnessProps {
  onResult: (result: boolean | string | null) => void;
}

const Harness = ({ onResult }: HarnessProps) => {
  const { confirm, prompt } = useDialog();
  return (
    <>
      <button
        onClick={async () =>
          onResult(
            await confirm({ message: "¿Borrar el emisor?", isDanger: true }),
          )
        }
      >
        Borrar
      </button>
      <button
        onClick={async () =>
          onResult(
            await prompt({
              message: "Nombre del banco",
              initialValue: "Santa",
            }),
          )
        }
      >
        Pedir nombre
      </button>
    </>
  );
};

const renderHarness = () => {
  const onResult = vi.fn();
  render(
    <DialogProvider>
      <Harness onResult={onResult} />
    </DialogProvider>,
  );
  return { onResult };
};

// Caso real: borrar un emisor o nombrar un banco nuevo reemplaza al confirm()/prompt()
// nativo; el código que llama espera una promesa que resuelva una sola vez.
describe("DialogProvider", () => {
  it("confirmar resuelve true al aceptar", async () => {
    const { onResult } = renderHarness();
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(
      screen.getByRole("dialog", { name: "Confirmar" }),
    ).toBeInTheDocument();
    expect(screen.getByText("¿Borrar el emisor?")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(onResult).toHaveBeenCalledExactlyOnceWith(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("confirmar resuelve false con Cancelar y con Escape", async () => {
    const { onResult } = renderHarness();
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    await userEvent.keyboard("{Escape}");
    expect(onResult).toHaveBeenNthCalledWith(1, false);
    expect(onResult).toHaveBeenNthCalledWith(2, false);
  });

  it("pedir texto resuelve el valor editado, y acepta con Enter", async () => {
    const { onResult } = renderHarness();
    await userEvent.click(screen.getByRole("button", { name: "Pedir nombre" }));
    const input = screen.getByLabelText("Nombre del banco");
    expect(input).toHaveValue("Santa");
    await userEvent.type(input, " Fe{Enter}");
    expect(onResult).toHaveBeenCalledExactlyOnceWith("Santa Fe");
  });

  it("pedir texto resuelve null al cancelar", async () => {
    const { onResult } = renderHarness();
    await userEvent.click(screen.getByRole("button", { name: "Pedir nombre" }));
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onResult).toHaveBeenCalledExactlyOnceWith(null);
  });

  it("los textos se pueden traducir", async () => {
    render(
      <DialogProvider
        labels={{ cancel: "Cancelar", confirmTitle: "Confirmar" }}
      >
        <Harness onResult={vi.fn()} />
      </DialogProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(
      screen.getByRole("dialog", { name: "Confirmar" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Cancelar" }),
    ).toBeInTheDocument();
  });

  it("sin provider se comporta como cancelar y no se cuelga", async () => {
    const onResult = vi.fn();
    render(<Harness onResult={onResult} />);
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(onResult).toHaveBeenCalledExactlyOnceWith(false);
  });
});

// Caso real: Cota armó su propio diálogo porque este se cerraba antes de saber si la acción
// (borrar un cliente, revocar un token) había salido bien.
describe("confirmar con onConfirm", () => {
  const renderConfirm = (onConfirm: ConfirmOptions["onConfirm"]) => {
    const onResult = vi.fn();
    const ConfirmHarness = () => {
      const { confirm } = useDialog();
      return (
        <button
          onClick={async () =>
            onResult(await confirm({ message: "¿Borrar?", onConfirm }))
          }
        >
          Borrar
        </button>
      );
    };
    render(
      <DialogProvider>
        <ConfirmHarness />
      </DialogProvider>,
    );
    return { onResult };
  };

  const openAndConfirm = async () => {
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
  };

  it("espera la acción: mientras tanto no se cierra ni se puede repetir", async () => {
    let finishAction = () => {};
    const handleConfirm = vi.fn(
      () => new Promise<void>((resolve) => (finishAction = resolve)),
    );
    const { onResult } = renderConfirm(handleConfirm);
    await openAndConfirm();
    expect(screen.getByRole("button", { name: "Confirmar" })).toBeDisabled();
    await userEvent.keyboard("{Escape}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(onResult).not.toHaveBeenCalled();
    finishAction();
    await waitFor(() => expect(onResult).toHaveBeenCalledExactlyOnceWith(true));
    expect(handleConfirm).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("si devuelve un texto lo muestra y se puede reintentar", async () => {
    const handleConfirm = vi
      .fn<() => Promise<string | void>>()
      .mockResolvedValueOnce("Tiene una importación en curso.")
      .mockResolvedValueOnce();
    const { onResult } = renderConfirm(handleConfirm);
    await openAndConfirm();
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Tiene una importación en curso.",
    );
    expect(screen.getByRole("button", { name: "Confirmar" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Confirmar" }));
    await waitFor(() => expect(onResult).toHaveBeenCalledExactlyOnceWith(true));
  });

  it("si lanza un error no muestra el mensaje técnico y deja cancelar", async () => {
    const consoleError = vi.spyOn(console, "error").mockReturnValue();
    const { onResult } = renderConfirm(() =>
      Promise.reject(new Error("relation cliente does not exist")),
    );
    await openAndConfirm();
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Ocurrió un error inesperado");
    expect(alert).not.toHaveTextContent("relation");
    await userEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onResult).toHaveBeenCalledExactlyOnceWith(false);
    expect(consoleError).toHaveBeenCalledOnce();
    consoleError.mockRestore();
  });
});

describe("foco inicial", () => {
  it("pedir texto deja el foco en el campo", async () => {
    renderHarness();
    await userEvent.click(screen.getByRole("button", { name: "Pedir nombre" }));
    expect(screen.getByLabelText("Nombre del banco")).toHaveFocus();
  });
});

describe("opciones del diálogo", () => {
  const Buttons = () => {
    const { confirm, prompt } = useDialog();
    return (
      <>
        <button
          onClick={() =>
            void confirm({ message: "¿Salir?", cancelLabel: "Seguir editando" })
          }
        >
          Salir
        </button>
        <button
          onClick={() =>
            void prompt({ message: "Banco", cancelLabel: "Omitir" })
          }
        >
          Banco
        </button>
      </>
    );
  };

  it("confirmar y pedir texto aceptan su propio texto para cancelar", async () => {
    render(
      <DialogProvider>
        <Buttons />
      </DialogProvider>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Salir" }));
    // Un Enter de más no confirma: el foco empieza en cancelar.
    expect(
      screen.getByRole("button", { name: "Seguir editando" }),
    ).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Banco" }));
    await userEvent.click(screen.getByRole("button", { name: "Omitir" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
