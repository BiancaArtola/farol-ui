import type { Meta, StoryObj } from "@storybook/react-vite";
import { Navbar } from "../Navbar/Navbar";
import { UserMenu } from "./UserMenu";

const noop = () => undefined;

const meta = {
  title: "Components/UserMenu",
  component: UserMenu,
  args: {
    name: "Ana Gómez",
    items: [
      { id: "perfil", label: "Mi perfil", onSelect: noop },
      { id: "salir", label: "Cerrar sesión", onSelect: noop, tone: "danger" },
    ],
  },
  decorators: [
    (Story) => (
      <div className="story-spacer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof UserMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const OnlyAvatar: Story = { args: { hideName: true } };

// El lugar pensado para el menú de usuario es `actions` de la Navbar.
export const InNavbar: Story = {
  render: (args) => (
    <Navbar
      brand="Cota"
      links={[{ id: "inicio", label: "Inicio", href: "#", isCurrent: true }]}
      actions={<UserMenu {...args} />}
    />
  ),
};
