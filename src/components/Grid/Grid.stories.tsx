import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatCard } from "../StatCard/StatCard";
import { Grid } from "./Grid";

const meta = {
  title: "Components/Grid",
  component: Grid,
  args: {
    children: (
      <>
        <StatCard label="Clientes" value="138" mobileLayout="compact" />
        <StatCard label="En regla" value="121" mobileLayout="compact" />
        <StatCard label="Exceden" value="17" mobileLayout="compact" />
      </>
    ),
  },
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const ThreeOnMobile: Story = { args: { mobileColumns: 3, gap: 2 } };
