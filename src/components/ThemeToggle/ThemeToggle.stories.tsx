import type { Meta, StoryObj } from "@storybook/react-vite";
import { ThemeProvider } from "../../theme/ThemeProvider";
import { ThemeToggle } from "./ThemeToggle";

const meta = {
  title: "Components/ThemeToggle",
  component: ThemeToggle,
  decorators: [
    (Story) => (
      <ThemeProvider storageKey="farol-historia-tema">
        <Story />
      </ThemeProvider>
    ),
  ],
} satisfies Meta<typeof ThemeToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithText: Story = {
  args: { iconOnly: false, variant: "secondary" },
};
