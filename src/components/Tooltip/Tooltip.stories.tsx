import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../Button/Button";
import { Table } from "../Table/Table";
import { TOOLTIP_PLACEMENTS, Tooltip } from "./Tooltip";

const meta = {
  title: "Components/Tooltip",
  component: Tooltip,
  argTypes: { placement: { control: "select", options: TOOLTIP_PLACEMENTS } },
  args: {
    content: "Guardar los cambios",
    children: <Button>Guardar</Button>,
  },
  decorators: [
    (Story) => (
      <div className="story-spacer">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Tooltip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Ubicaciones: Story = {
  render: () => (
    <div className="story-row">
      {TOOLTIP_PLACEMENTS.map((placement) => (
        <Tooltip
          key={placement}
          content={`Ubicación: ${placement}`}
          placement={placement}
        >
          <Button variant="secondary">{placement}</Button>
        </Tooltip>
      ))}
    </div>
  ),
};

/** Pegado al borde y dentro de algo con scroll: la ayuda se ve entera igual. */
export const EnUnaTabla: Story = {
  render: () => (
    <Table
      caption="Cobros"
      rows={[{ cliente: "Ana Gómez" }]}
      getRowKey={(row) => row.cliente}
      columns={[
        {
          key: "aviso",
          header: "Aviso",
          render: () => (
            <Tooltip
              content="El CUIT no coincide con el del receptor guardado en la agenda"
              placement="left"
            >
              <Button size="sm">Ver aviso</Button>
            </Tooltip>
          ),
        },
        { key: "cliente", header: "Cliente" },
      ]}
    />
  ),
};
