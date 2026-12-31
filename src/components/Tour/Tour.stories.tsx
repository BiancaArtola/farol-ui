import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../Button/Button";
import { Card } from "../Card/Card";
import { PageHeader } from "../PageHeader/PageHeader";
import { Stack } from "../Stack/Stack";
import { Tour, type TourProps } from "./Tour";

const meta = {
  title: "Components/Tour",
  component: Tour,
  args: {
    open: true,
    onClose: () => undefined,
    steps: [
      {
        id: "nuevo",
        target: "[data-tour='nuevo']",
        title: "Agregar un cliente",
        content:
          "Con el CUIT y el nombre alcanza. El resto se completa después.",
      },
      {
        id: "resumen",
        target: "[data-tour='resumen']",
        title: "Ver cómo viene cada uno",
        content: "Acá se ve quién está cerca del tope de su categoría.",
      },
      {
        id: "exportar",
        target: "[data-tour='exportar']",
        title: "Llevarse los datos",
        content: "Baja la lista en Excel, tal como está filtrada.",
        placement: "bottom-end",
      },
    ],
  },
} satisfies Meta<typeof Tour>;

export default meta;
type Story = StoryObj<typeof meta>;

const Pantalla = (props: TourProps) => {
  const [open, setOpen] = useState(props.open);
  return (
    <Stack gap={5}>
      <PageHeader
        title="Clientes"
        actions={
          <Stack direction="row" gap={2} isWrapped>
            <Button variant="ghost" onClick={() => setOpen(true)}>
              Ver la guía
            </Button>
            <Button variant="secondary" data-tour="exportar">
              Exportar
            </Button>
            <Button data-tour="nuevo">Nuevo cliente</Button>
          </Stack>
        }
      />
      <div data-tour="resumen">
        <Card title="Resumen">12 en regla, 3 cerca del tope.</Card>
      </div>
      <Tour {...props} open={open} onClose={() => setOpen(false)} />
    </Stack>
  );
};

export const Default: Story = { render: (args) => <Pantalla {...args} /> };

export const UnSoloPaso: Story = {
  args: { steps: meta.args.steps.slice(0, 1) },
  render: (args) => <Pantalla {...args} />,
};
