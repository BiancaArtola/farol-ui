import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { PageHeader } from "./PageHeader";

const meta = {
  title: "Components/PageHeader",
  component: PageHeader,
  args: {
    eyebrow: "Factura C · Noviembre 2026",
    title: "Facturar cobros",
    description: "Revisar los borradores y emitir el lote en ARCA.",
  },
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Large: Story = { args: { size: "lg" } };

export const WithActions: Story = {
  args: {
    title: "Emisores",
    eyebrow: "Perfiles de facturación",
    description:
      "Cada perfil mantiene separados sus cobros, agenda e historial.",
    actions: <Button size="sm">Agregar emisor</Button>,
  },
};

export const OnlyTitle: Story = {
  args: { eyebrow: undefined, description: undefined, title: "Historial" },
};

/** Un nombre sin espacios, como los que traen algunos padrones. */
export const PalabraLarga: Story = {
  args: {
    eyebrow: undefined,
    title: "SERVICIOSINFORMATICOSINTEGRALESDELSURYCOMPAÑIA",
    actions: <Button size="sm">Editar</Button>,
  },
  decorators: [
    (Story) => (
      <div className="story-angosta">
        <Story />
      </div>
    ),
  ],
};
