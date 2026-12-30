import type { Meta, StoryObj } from "@storybook/react-vite";
import { Disclosure } from "./Disclosure";

const meta = {
  title: "Components/Disclosure",
  component: Disclosure,
  args: {
    summary: "Ver las 3 filas con error",
    children: "Fila 4: falta el CUIT. Fila 9: la fecha no existe.",
  },
} satisfies Meta<typeof Disclosure>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Abierto: Story = { args: { open: true } };
