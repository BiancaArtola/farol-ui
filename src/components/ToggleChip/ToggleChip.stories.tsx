import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Stack } from "../Stack/Stack";
import { ToggleChip } from "./ToggleChip";

const meta = {
  title: "Components/ToggleChip",
  component: ToggleChip,
  args: { children: "Revisar", isPressed: false, count: 5 },
} satisfies Meta<typeof ToggleChip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const STATUSES = [
  { label: "Todos", count: 15 },
  { label: "Revisar", count: 5 },
  { label: "Listo", count: 10 },
  { label: "Emitido", count: 0 },
];

const StatusFilter = () => {
  const [selected, setSelected] = useState("Todos");
  return (
    <Stack direction="row" gap={2} isWrapped>
      {STATUSES.map(({ label, count }) => (
        <ToggleChip
          key={label}
          count={count}
          isPressed={selected === label}
          onClick={() => setSelected(label)}
        >
          {label}
        </ToggleChip>
      ))}
    </Stack>
  );
};

export const StatusFilters: Story = { render: () => <StatusFilter /> };

export const Disabled: Story = { args: { disabled: true } };
