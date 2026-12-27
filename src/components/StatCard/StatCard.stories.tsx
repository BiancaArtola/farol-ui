import type { Meta, StoryObj } from "@storybook/react-vite";
import { StatCard } from "./StatCard";

const meta = {
  title: "Components/StatCard",
  component: StatCard,
  args: { label: "Comprobantes listos", value: 12, icon: "✓" },
} satisfies Meta<typeof StatCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

// Fila de KPIs: el número es lo más prominente y la etiqueta queda chica.
export const KpiRow: Story = {
  render: () => (
    <div className="story-grid">
      <StatCard label="Comprobantes" value={48} icon="📄" />
      <StatCard label="A revisar" value={1} icon="!" tone="warning" />
      <StatCard label="Con error" value={2} icon="×" tone="neutral" />
    </div>
  ),
};

// Textos de distinto largo: las etiquetas quedan a la misma altura.
export const UnevenRow: Story = {
  render: () => (
    <div className="story-grid story-grid-3">
      <StatCard label="Clientes" value={138} hint="en el estudio" />
      <StatCard label="Exceden el tope" value={3} />
      <StatCard
        label="Cerca del tope"
        value={12}
        hint="Facturaron más del 85 % de su categoría en doce meses"
      />
    </div>
  ),
};

// En el celular entran de a tres por fila y la aclaración queda solo para lectores de pantalla.
export const CompactOnMobile: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gap: "0.5rem",
        gridTemplateColumns: "repeat(3, 1fr)",
      }}
    >
      {["Clientes", "Exceden", "Cerca del tope"].map((label) => (
        <StatCard
          key={label}
          label={label}
          value={138}
          hint="en el estudio"
          mobileLayout="compact"
          onClick={() => undefined}
        />
      ))}
    </div>
  ),
};

export const WithHint: Story = { args: { hint: "Este mes" } };

export const Clickable: Story = { args: { onClick: () => undefined } };

export const Tones: Story = {
  render: (args) => (
    <div className="story-grid">
      <StatCard {...args} tone="info" />
      <StatCard {...args} tone="success" />
      <StatCard {...args} tone="warning" />
      <StatCard {...args} tone="neutral" />
    </div>
  ),
};

export const ActiveFilter: Story = {
  args: { onClick: () => undefined, isActive: true },
};
