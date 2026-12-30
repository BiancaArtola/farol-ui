import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "../Input/Input";
import { Stack } from "../Stack/Stack";
import { ErrorSummary } from "./ErrorSummary";

const meta = {
  title: "Components/ErrorSummary",
  component: ErrorSummary,
  args: {
    errors: [
      { fieldId: "resumen-cuit", label: "CUIT", message: "falta un número" },
      { fieldId: "resumen-alta", label: "Fecha de alta", message: "no existe" },
    ],
  },
} satisfies Meta<typeof ErrorSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Stack>
      <ErrorSummary {...args} />
      <Input id="resumen-cuit" label="CUIT" error="Falta un número" />
      <Input id="resumen-alta" label="Fecha de alta" error="No existe" />
    </Stack>
  ),
};
