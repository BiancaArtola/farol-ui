import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../Text/Text";
import { TextLink } from "./TextLink";

const meta = {
  title: "Components/TextLink",
  component: TextLink,
  args: { href: "#ficha", children: "Juan Pérez" },
} satisfies Meta<typeof TextLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const UnderlineOnHover: Story = { args: { underline: "hover" } };

export const InParagraph: Story = {
  render: (args) => (
    <Text>
      La ficha de <TextLink {...args} /> tiene sus comprobantes.
    </Text>
  ),
};
