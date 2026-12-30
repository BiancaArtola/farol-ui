import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../Button/Button";
import { Checkbox } from "../Checkbox/Checkbox";
import { Stack } from "../Stack/Stack";
import { SelectionBar, type SelectionBarProps } from "./SelectionBar";

const meta = {
  title: "Components/SelectionBar",
  component: SelectionBar,
  args: {
    count: 3,
    onClear: () => undefined,
    children: (
      <>
        <Button size="sm">Facturar</Button>
        <Button size="sm" variant="danger">
          Eliminar
        </Button>
      </>
    ),
  },
} satisfies Meta<typeof SelectionBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

const FILAS = Array.from({ length: 30 }, (_, i) => `Cliente ${i + 1}`);

const ListaConBarra = (props: SelectionBarProps) => {
  const [chosen, setChosen] = useState<readonly string[]>(FILAS.slice(0, 2));
  const toggle = (name: string) =>
    setChosen((current) =>
      current.includes(name)
        ? current.filter((other) => other !== name)
        : [...current, name],
    );
  return (
    <Stack>
      {FILAS.map((name) => (
        <Checkbox
          key={name}
          label={name}
          checked={chosen.includes(name)}
          onChange={() => toggle(name)}
        />
      ))}
      <SelectionBar
        {...props}
        count={chosen.length}
        onClear={() => setChosen([])}
      />
    </Stack>
  );
};

export const FijaAlRecorrerLaLista: Story = {
  args: { isSticky: true },
  render: (args) => <ListaConBarra {...args} />,
};

export const Angosta: Story = {
  render: (args) => (
    <div style={{ width: "23.5rem", maxWidth: "100%" }}>
      <SelectionBar
        {...args}
        formatCount={(count) => `${count} clientes elegidos`}
        clearLabel="Desmarcar"
      >
        <Button size="sm" variant="danger">
          Borrar 3 clientes
        </Button>
      </SelectionBar>
    </div>
  ),
};
