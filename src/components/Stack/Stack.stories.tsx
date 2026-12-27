import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../Badge/Badge";
import { Button } from "../Button/Button";
import { Stack, STACK_ALIGNS, STACK_GAPS, STACK_JUSTIFIES } from "./Stack";

const meta = {
  title: "Components/Stack",
  component: Stack,
  argTypes: {
    gap: { control: "select", options: STACK_GAPS },
    align: { control: "select", options: STACK_ALIGNS },
    justify: { control: "select", options: STACK_JUSTIFIES },
  },
  args: {
    children: (
      <>
        <Button>Guardar</Button>
        <Button variant="secondary">Cancelar</Button>
        <Badge>Borrador</Badge>
      </>
    ),
  },
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Row: Story = { args: { direction: "row", align: "center" } };

export const WideGap: Story = {
  args: { direction: "row", gap: 6, isWrapped: true },
};

export const SpaceBetween: Story = {
  args: { direction: "row", justify: "between", align: "center" },
};
