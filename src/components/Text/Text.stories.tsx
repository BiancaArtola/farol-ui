import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "../Stack/Stack";
import { Text, TEXT_ELEMENTS, TEXT_TONES, TEXT_VARIANTS } from "./Text";

const meta = {
  title: "Components/Text",
  component: Text,
  argTypes: {
    variant: { control: "select", options: TEXT_VARIANTS },
    as: { control: "select", options: TEXT_ELEMENTS },
    tone: { control: "select", options: TEXT_TONES },
  },
  args: { children: "Comprobantes de diciembre" },
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Scale: Story = {
  render: () => (
    <Stack gap={4}>
      {TEXT_VARIANTS.map((variant) => (
        <Text key={variant} variant={variant}>
          {variant}: Comprobantes de diciembre
        </Text>
      ))}
    </Stack>
  ),
};

export const Tones: Story = {
  render: () => (
    <Stack gap={2}>
      <Text>Texto por defecto</Text>
      <Text tone="muted">Última actualización hace 5 minutos</Text>
      <Text tone="danger">No pudimos guardar los cambios</Text>
    </Stack>
  ),
};

/** El nivel lo decide la estructura de la página; el tamaño, el diseño. */
export const LevelAndSizeApart: Story = {
  args: { variant: "h4", as: "h2", children: "Un h2 que se ve como h4" },
};

/** Una descripción larga en una celda o una tarjeta. */
export const MaxLines: Story = {
  args: {
    maxLines: 2,
    className: "story-column",
    children:
      "Servicio de mantenimiento mensual de equipos, con visita semanal, repuestos menores incluidos y atención telefónica fuera del horario habitual.",
  },
};
