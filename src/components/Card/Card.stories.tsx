import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { Stack } from "../Stack/Stack";
import { Card } from "./Card";

const meta = {
  title: "Components/Card",
  component: Card,
  args: {
    title: "Resumen",
    children: "Una tarjeta con título, contenido y pie de acciones.",
  },
  decorators: [
    (Story) => (
      <div className="story-column">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithFooter: Story = {
  args: { footer: <Button size="sm">Ver detalle</Button> },
};

export const WithoutTitle: Story = { args: { title: undefined } };

export const WithIconAndDescription: Story = {
  args: {
    icon: "⚙",
    iconTone: "warning",
    description: "Recarga la extensión si queda en un estado inesperado.",
  },
};

/** Descripciones de distinto largo, una al lado de la otra: los íconos quedan a la misma altura. */
export const IconsInARow: Story = {
  render: () => (
    <Stack direction="row" gap={3} align="stretch">
      {["Una línea.", "Una descripción que ocupa varios renglones."].map(
        (description) => (
          <Card
            key={description}
            title="Copia"
            icon="⚙"
            description={description}
          >
            Contenido
          </Card>
        ),
      )}
    </Stack>
  ),
};
