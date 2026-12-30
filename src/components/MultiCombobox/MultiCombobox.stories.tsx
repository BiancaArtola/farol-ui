import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { MultiCombobox, type MultiComboboxProps } from "./MultiCombobox";

const meta = {
  title: "Components/MultiCombobox",
  component: MultiCombobox,
  args: {
    label: "Actividades secundarias",
    hint: "Se pueden elegir varias",
    values: ["692000", "620100"],
    onChange: () => undefined,
    options: [
      {
        value: "620100",
        label: "620100 · Servicios de consultores en informática",
      },
      {
        value: "692000",
        label: "692000 · Servicios de contabilidad y auditoría",
      },
      { value: "711001", label: "711001 · Servicios de arquitectura" },
      { value: "741000", label: "741000 · Servicios de diseño especializado" },
    ],
  },
  decorators: [
    (Story) => (
      <div className="story-column story-spacer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof MultiCombobox>;

export default meta;
type Story = StoryObj<typeof meta>;

const Interactive = (props: MultiComboboxProps) => {
  const [values, setValues] = useState(props.values);
  return <MultiCombobox {...props} values={values} onChange={setValues} />;
};

export const Default: Story = { render: (args) => <Interactive {...args} /> };

export const Vacio: Story = {
  args: { values: [], error: "Elegir al menos una" },
  render: (args) => <Interactive {...args} />,
};
