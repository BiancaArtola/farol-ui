import type { Meta, StoryObj } from "@storybook/react-vite";
import { Tabs } from "./Tabs";

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  args: {
    label: "Secciones de ejemplo",
    items: [
      { id: "resumen", label: "Resumen", content: "Contenido del resumen." },
      {
        id: "datos",
        label: "Datos",
        content: "Esta pestaña está bloqueada.",
        disabled: true,
      },
      {
        id: "historial",
        label: "Historial",
        content: "Contenido del historial.",
      },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const StartingOnAnotherTab: Story = {
  args: { defaultTabId: "historial" },
};

// En un contenedor angosto (celular) las pestañas se desplazan de costado.
export const Overflowing: Story = {
  args: {
    items: [
      ["resumen", "Resumen"],
      ["emitidos", "Comprobantes emitidos"],
      ["recibidos", "Comprobantes recibidos"],
      ["recategorizacion", "Recategorización"],
      ["historial", "Historial"],
    ].map(([id, label]) => ({ id, label, content: `Contenido de ${label}.` })),
  },
  decorators: [
    (Story) => (
      <div style={{ maxWidth: "20rem" }}>
        <Story />
      </div>
    ),
  ],
};

const icon = (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <circle cx="8" cy="8" r="5" fill="none" stroke="currentColor" />
  </svg>
);

// En el encabezado de la app: ocupan todo su alto y no suman otra línea.
export const InHeader: Story = {
  args: {
    variant: "header",
    items: ["Facturar", "Emisores", "Historial"].map((label) => ({
      id: label,
      label: (
        <>
          {icon}
          {label}
        </>
      ),
    })),
  },
  decorators: [
    (Story) => (
      <header
        style={{
          display: "flex",
          height: "3.5rem",
          borderBottom: "1px solid var(--farol-color-border)",
        }}
      >
        <Story />
      </header>
    ),
  ],
};
