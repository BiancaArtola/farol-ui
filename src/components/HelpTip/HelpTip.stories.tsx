import type { Meta, StoryObj } from "@storybook/react-vite";
import { Input } from "../Input/Input";
import { HelpTip } from "./HelpTip";

const meta = {
  title: "Components/HelpTip",
  component: HelpTip,
  args: {
    label: "Ayuda: punto de venta",
    children: "El número que ARCA le dio al talonario electrónico.",
  },
} satisfies Meta<typeof HelpTip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <p>
      Punto de venta <HelpTip {...args} />
    </p>
  ),
};

// En un campo alcanza con `help`: el "?" queda junto a la etiqueta, fuera de su nombre.
export const InField: Story = {
  render: () => (
    <div className="story-column">
      <Input
        label="CUIT"
        mask="##-########-#"
        help="Los 11 números que figuran en la constancia de inscripción."
        optionalText="(opcional)"
      />
    </div>
  ),
};
