import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "../Card/Card";
import { DescriptionList } from "./DescriptionList";

const meta = {
  title: "Components/DescriptionList",
  component: DescriptionList,
  args: {
    items: [
      { id: "categoria", label: "Categoría", value: "C" },
      {
        id: "facturado",
        label: "Facturado en 12 meses",
        value: "$ 18.450.000,00",
        hint: "92 % del tope",
        tone: "warning",
      },
      { id: "cuota", label: "Cuota mensual", value: "$ 48.320,22" },
      { id: "vence", label: "Vencimiento", value: "20/01/2027" },
    ],
  },
} satisfies Meta<typeof DescriptionList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const EnLinea: Story = { args: { layout: "inline" } };

export const DentroDeUnaTarjeta: Story = {
  render: (args) => (
    <Card title="Categoría actual">
      <DescriptionList {...args} />
    </Card>
  ),
};

// Angosta y dentro de una app que deja cortar cualquier palabra, como en el celular.
export const Angosta: Story = {
  render: (args) => (
    <div style={{ width: "16rem", overflowWrap: "anywhere" }}>
      <DescriptionList
        {...args}
        items={[
          {
            id: "actual",
            label: "Actual",
            value: "C",
            hint: "Cuota $ 66.020,12 por mes (ARCA) · $ 95.280,12 con IIBB",
          },
          { id: "proxima", label: "Próxima", value: "D" },
        ]}
      />
    </div>
  ),
};

// Una etiqueta sin espacios más ancha que la lista: se parte en vez de salirse.
export const EtiquetaLarga: Story = {
  render: (args) => (
    <div style={{ width: "16rem" }}>
      {(["rows", "inline"] as const).map((layout) => (
        <DescriptionList
          key={layout}
          {...args}
          layout={layout}
          items={[
            {
              id: "correo",
              label: "administracion.general@estudio-ejemplo.com",
              value: "Activo",
            },
          ]}
        />
      ))}
    </div>
  ),
};
