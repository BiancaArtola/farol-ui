import type { Meta, StoryObj } from "@storybook/react-vite";
import { BottomNav } from "./BottomNav";

const icon = (path: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d={path} />
  </svg>
);

// Solo se ve en pantallas angostas (menos de 40rem).
const meta = {
  title: "Components/BottomNav",
  component: BottomNav,
  args: {
    items: [
      {
        id: "clientes",
        label: "Clientes",
        href: "#clientes",
        icon: icon("M4 20a8 8 0 0 1 16 0M12 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8"),
        isCurrent: true,
      },
      {
        id: "escalas",
        label: "Escalas",
        href: "#escalas",
        icon: icon("M5 20V10M12 20V4M19 20v-7"),
      },
      {
        id: "historial",
        label: "Historial",
        href: "#historial",
        icon: icon("M12 7v5l3 2M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18"),
      },
    ],
  },
  decorators: [
    (Story) => (
      <div style={{ paddingBottom: "var(--farol-bottom-nav-height)" }}>
        <p>En un ancho de celular la barra aparece fija abajo.</p>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof BottomNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
