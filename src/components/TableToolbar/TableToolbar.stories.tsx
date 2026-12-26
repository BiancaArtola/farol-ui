import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../Button/Button";
import { DateInput } from "../DateInput/DateInput";
import { Select } from "../Select/Select";
import { ToggleChip } from "../ToggleChip/ToggleChip";
import { TableToolbar, type TableToolbarProps } from "./TableToolbar";

const meta = {
  title: "Components/TableToolbar",
  component: TableToolbar,
  args: {
    searchLabel: "Buscar comprobante",
    searchValue: "",
    onSearchChange: () => undefined,
  },
} satisfies Meta<typeof TableToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

const SearchableToolbar = (props: TableToolbarProps) => {
  const [search, setSearch] = useState("");
  return (
    <TableToolbar {...props} searchValue={search} onSearchChange={setSearch} />
  );
};

export const Default: Story = {
  render: (args) => <SearchableToolbar {...args} />,
};

export const WithFilters: Story = {
  args: {
    summary: "12 comprobantes",
    filters: (
      <>
        <Button size="sm" variant="secondary">
          Listos
        </Button>
        <Button size="sm" variant="ghost">
          A revisar
        </Button>
      </>
    ),
  },
  render: (args) => <SearchableToolbar {...args} />,
};

// Campos con y sin etiqueta a la vista: los controles quedan en una línea, también con un error.
export const WithFields: Story = {
  args: {
    summary: "12 comprobantes",
    filters: (
      <>
        <Select label="Estado" hideLabel>
          <option>Todos los estados</option>
          <option>En regla</option>
        </Select>
        <DateInput
          label="Desde"
          value="2026-11-03"
          onChange={() => undefined}
          error="Es posterior a Hasta"
        />
        <DateInput
          label="Hasta"
          value="2026-11-01"
          onChange={() => undefined}
        />
      </>
    ),
  },
  render: (args) => <SearchableToolbar {...args} />,
};

export const WithChips: Story = {
  args: {
    summary: "15 cobros",
    filters: (
      <>
        <ToggleChip isPressed count={15}>
          Todos
        </ToggleChip>
        <ToggleChip isPressed={false} count={5}>
          Revisar
        </ToggleChip>
        <ToggleChip isPressed={false} count={10}>
          Listo
        </ToggleChip>
      </>
    ),
  },
  render: (args) => <SearchableToolbar {...args} />,
};
