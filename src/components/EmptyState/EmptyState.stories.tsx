import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { EmptyState } from "./EmptyState";

const meta = {
  title: "Components/EmptyState",
  component: EmptyState,
  args: { title: "Todavía no hay comprobantes" },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithAction: Story = {
  args: {
    description: "Cuando cargues un cobro, aparece acá.",
    action: <Button size="sm">Agregar cobro</Button>,
  },
};

// Página de error o "no encontrado": el estado vacío es lo único de la pantalla, así que es el h1.
export const PageTitle: Story = {
  args: { headingLevel: 1, title: "No encontramos esa página" },
};

export const FullScreen: Story = {
  args: {
    headingLevel: 2,
    icon: "📄",
    description: "Cuando cargues un cobro, aparece acá.",
    action: <Button size="sm">Agregar cobro</Button>,
  },
};
