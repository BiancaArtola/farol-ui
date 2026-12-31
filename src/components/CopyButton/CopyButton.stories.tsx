import type { Meta, StoryObj } from "@storybook/react-vite";
import { BUTTON_SIZES, BUTTON_VARIANTS } from "../Button/Button";
import { CopyButton } from "./CopyButton";

const meta = {
  title: "Components/CopyButton",
  component: CopyButton,
  args: { value: "20-12345678-6" },
  argTypes: {
    variant: { control: "select", options: BUTTON_VARIANTS },
    size: { control: "select", options: BUTTON_SIZES },
  },
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Junto al dato que copia. */
export const IconOnly: Story = {
  render: (args) => (
    <div className="story-row">
      <span>20-12345678-6</span>
      <CopyButton
        {...args}
        iconOnly
        size="sm"
        variant="ghost"
        label="Copiar CUIT"
      />
    </div>
  ),
};
