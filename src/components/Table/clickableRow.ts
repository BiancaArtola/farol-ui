import type { KeyboardEvent } from "react";

const ACTIVATION_KEYS = ["Enter", " "];

export interface ClickableRowProps {
  tabIndex: number;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLTableRowElement>) => void;
}

/**
 * Props para que un `<tr>` se abra con clic y también con Enter o Espacio. `Table` las usa con
 * `onRowClick`; con `renderRow` se ponen a mano en la fila. El teclado cuenta solo con el foco en
 * la fila: Enter sobre un botón o un select de adentro no la abre.
 */
export const clickableRowProps = (
  onActivate: () => void,
): ClickableRowProps => ({
  tabIndex: 0,
  onClick: onActivate,
  onKeyDown: (event) => {
    if (
      event.target !== event.currentTarget ||
      !ACTIVATION_KEYS.includes(event.key)
    ) {
      return;
    }
    // Espacio desplazaría la página.
    event.preventDefault();
    onActivate();
  },
});
