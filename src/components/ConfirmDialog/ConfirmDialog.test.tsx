import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Input } from "../Input/Input";
import { ConfirmDialog, type ConfirmDialogProps } from "./ConfirmDialog";

const Harness = ({
  onConfirm,
  onPageSubmit,
}: {
  onConfirm: (reason: string) => ReturnType<ConfirmDialogProps["onConfirm"]>;
  onPageSubmit?: () => void;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  return (
    <form onSubmit={onPageSubmit}>
      <button type="button" onClick={() => setIsOpen(true)}>
        Abrir
      </button>
      <ConfirmDialog
        open={isOpen}
        title="¿Borrar a Juan Pérez?"
        confirmLabel="Borrar"
        cancelLabel="Dejarlo"
        isDanger
        onCancel={() => setIsOpen(false)}
        onConfirm={() => onConfirm(reason)}
      >
        <Input
          label="Motivo"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </ConfirmDialog>
    </form>
  );
};

const open = () =>
  userEvent.click(screen.getByRole("button", { name: "Abrir" }));

// Caso real: Cota arma su propio diálogo porque adentro se elige la categoría y el contenido
// cambia mientras está abierto; `confirm()` recibe un mensaje fijo.
describe("ConfirmDialog", () => {
  it("empieza en el botón de cancelar, que lleva su texto", async () => {
    render(<Harness onConfirm={vi.fn()} />);
    await open();
    const cancelButton = screen.getByRole("button", { name: "Dejarlo" });
    expect(cancelButton).toHaveFocus();
    await userEvent.click(cancelButton);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Abrir" })).toHaveFocus();
  });

  it("el contenido se actualiza y Enter en un campo confirma, sin enviar el formulario de la página", async () => {
    const handleConfirm = vi.fn();
    const handlePageSubmit = vi.fn();
    render(
      <Harness onConfirm={handleConfirm} onPageSubmit={handlePageSubmit} />,
    );
    await open();
    await userEvent.type(screen.getByLabelText("Motivo"), "Baja{Enter}");
    expect(handleConfirm).toHaveBeenCalledExactlyOnceWith("Baja");
    expect(handlePageSubmit).not.toHaveBeenCalled();
  });

  it("al volver a abrirlo no queda el error anterior", async () => {
    render(<Harness onConfirm={() => "Tiene una importación en curso."} />);
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Dejarlo" }));
    await open();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
