import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../Button/Button";
import { Select } from "../Select/Select";
import { Stack } from "../Stack/Stack";
import { ConfirmDialog } from "./ConfirmDialog";

const WithField = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [category, setCategory] = useState("C");
  const close = () => setIsOpen(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Ya la presenté</Button>
      <ConfirmDialog
        open={isOpen}
        title="Recategorización presentada"
        confirmLabel={`Pasar a la ${category}`}
        cancelLabel="Todavía no"
        onCancel={close}
        onConfirm={async () => {
          await new Promise((resolve) => setTimeout(resolve, 800));
          if (category === "A") {
            return "La categoría A es menor que la actual.";
          }
          close();
        }}
      >
        <Stack gap={3}>
          <p>Cambia la categoría en la ficha de Juan Pérez.</p>
          <Select
            label="Categoría con la que quedó"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {["A", "B", "C", "D"].map((option) => (
              <option key={option}>{option}</option>
            ))}
          </Select>
        </Stack>
      </ConfirmDialog>
    </>
  );
};

const meta = {
  title: "Components/ConfirmDialog",
  component: ConfirmDialog,
  args: {
    open: false,
    title: "",
    children: null,
    onCancel: () => {},
    onConfirm: () => {},
  },
} satisfies Meta<typeof ConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

// El contenido cambia con el diálogo abierto. Con la categoría A la acción falla.
export const ConCampo: Story = { render: () => <WithField /> };
