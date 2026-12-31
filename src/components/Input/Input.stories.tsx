import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "./Input";

const meta = {
  title: "Components/Input",
  component: Input,
  args: { label: "Correo", placeholder: "ana@ejemplo.com" },
  decorators: [
    (Story) => (
      <div className="story-column">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHint: Story = {
  args: { hint: "Usamos este correo para avisarte" },
};

export const WithError: Story = {
  args: { label: "Clave", type: "password", error: "Mínimo 8 caracteres" },
};

export const Masked: Story = {
  args: { label: "CUIT", mask: "##-########-#", placeholder: "20-12345678-6" },
};

export const Disabled: Story = { args: { disabled: true } };

export const HiddenLabel: Story = {
  args: { label: "Buscar", hideLabel: true, placeholder: "Buscar…" },
};

// En una barra o un pie, donde no hay alto para la etiqueta arriba.
export const LabelOnTheSide: Story = {
  args: {
    label: "Aprobación",
    labelPosition: "side",
    help: "Quién revisa cada comprobante antes de emitirlo.",
    error: "Elegir una opción",
  },
};

/** Un signo o una unidad que no se escribe. */
export const WithTexts: Story = {
  render: (args) => (
    <>
      <Input {...args} label="Importe" startText="$" placeholder="0,00" />
      <Input {...args} label="Descuento" endText="%" placeholder="0" />
      <Input {...args} label="Sin textos" placeholder="0" />
      <Input
        {...args}
        label="Total"
        startText="$"
        defaultValue="abc"
        error="Escribir un importe"
      />
      <Input {...args} label="Saldo" startText="$" value="100" disabled />
    </>
  ),
};
