import type { Meta, StoryObj } from "@storybook/react-vite";
import { CloseButton } from "./CloseButton";

const meta = {
  title: "Components/CloseButton",
  component: CloseButton,
  args: { label: "Cerrar", onClick: () => {} },
  argTypes: {
    size: { control: "select", options: ["sm", "md"] },
    tone: { control: "select", options: ["inherit", "muted"] },
  },
} satisfies Meta<typeof CloseButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = { args: { size: "sm", label: "Quitar archivo" } };
