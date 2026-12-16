import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { FilterChips, type FilterChipsProps } from "./FilterChips";

const meta = {
  title: "Components/FilterChips",
  component: FilterChips,
  args: {
    items: [
      { id: "periodo", label: "Período: marzo 2026" },
      { id: "tipo", label: "Tipo: Factura C" },
      { id: "cliente", label: "Cliente: Panadería La Espiga" },
    ],
    onRemove: () => undefined,
    onClearAll: () => undefined,
  },
} satisfies Meta<typeof FilterChips>;

export default meta;
type Story = StoryObj<typeof meta>;

const Interactive = (props: FilterChipsProps) => {
  const [items, setItems] = useState(props.items);
  return (
    <FilterChips
      {...props}
      items={items}
      onRemove={(id) =>
        setItems((current) => current.filter((item) => item.id !== id))
      }
      onClearAll={() => setItems([])}
    />
  );
};

export const Default: Story = { render: (args) => <Interactive {...args} /> };

export const UnSoloFiltro: Story = {
  args: { items: [{ id: "tipo", label: "Tipo: Factura C" }] },
  render: (args) => <Interactive {...args} />,
};
