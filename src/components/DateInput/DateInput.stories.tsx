import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { DateInput, type DateInputProps } from "./DateInput";

const meta = {
  title: "Components/DateInput",
  component: DateInput,
  args: { label: "Desde", value: null, onChange: () => undefined },
} satisfies Meta<typeof DateInput>;

export default meta;
type Story = StoryObj<typeof meta>;

const ControlledDateInput = (props: DateInputProps) => {
  const [value, setValue] = useState(props.value);
  return (
    <>
      <DateInput {...props} value={value} onChange={setValue} />
      <p>Valor: {value ?? "sin fecha"}</p>
    </>
  );
};

export const Default: Story = {
  render: (args) => <ControlledDateInput {...args} />,
};

export const WithValue: Story = {
  args: { value: "2026-11-03", hint: "Fecha de inicio de actividades" },
  render: (args) => <ControlledDateInput {...args} />,
};

export const WithError: Story = {
  args: { value: "2026-11-03", error: "Es posterior a la fecha final" },
};
