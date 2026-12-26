import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../Button/Button";
import { DialogProvider, useDialog, type ConfirmOptions } from "./Dialog";

const meta = {
  title: "Components/Dialog",
  component: DialogProvider,
  args: { children: null },
} satisfies Meta<typeof DialogProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

const ConfirmButton = (options: ConfirmOptions) => {
  const { confirm } = useDialog();
  const [answer, setAnswer] = useState("sin respuesta");
  return (
    <>
      <Button
        variant="secondary"
        onClick={() =>
          void confirm(options).then((isAccepted) =>
            setAnswer(isAccepted ? "confirmado" : "cancelado"),
          )
        }
      >
        Borrar cliente
      </Button>
      <p>Resultado: {answer}</p>
    </>
  );
};

const wait = () => new Promise((resolve) => setTimeout(resolve, 1200));

const danger = {
  title: "¿Borrar a Juan Pérez?",
  message: "Sale de la lista con sus comprobantes. Se puede recuperar.",
  confirmLabel: "Borrar cliente",
  isDanger: true,
};

export const Confirm: Story = {
  render: () => (
    <DialogProvider>
      <ConfirmButton {...danger} />
    </DialogProvider>
  ),
};

// Con `onConfirm` el diálogo espera la acción antes de cerrarse.
export const WaitsForAction: Story = {
  render: () => (
    <DialogProvider>
      <ConfirmButton
        {...danger}
        onConfirm={async () => {
          await wait();
        }}
      />
    </DialogProvider>
  ),
};

// Si la acción devuelve un texto, se muestra y el diálogo queda abierto para reintentar.
export const ActionFails: Story = {
  render: () => (
    <DialogProvider>
      <ConfirmButton
        {...danger}
        onConfirm={async () => {
          await wait();
          return "El cliente tiene una importación en curso.";
        }}
      />
    </DialogProvider>
  ),
};
