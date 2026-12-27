import { FOCUSABLE_SELECTOR } from "./focus";

// Safari de Mac y iPhone no le da el foco a un botón al hacerle clic: al abrir un diálogo,
// `document.activeElement` es el <body> y no hay a quién devolverle el foco al cerrar. Se recuerda el
// último control apretado para usarlo en ese caso.
let lastPressed: HTMLElement | null = null;
let isListening = false;

const rememberPressed = (event: Event): void => {
  lastPressed =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>(FOCUSABLE_SELECTOR)
      : null;
};

/**
 * Empieza a recordar el último control apretado. Es un solo listener para toda la página y queda
 * puesto: un Modal que recién se monta al abrirse llega después del clic que lo abrió.
 */
export const watchPressedControl = (): void => {
  if (!isListening) {
    isListening = true;
    document.addEventListener("click", rememberPressed, true);
  }
};

/** Quién abrió un diálogo: el que tiene el foco o, si no lo tiene nadie, el último apretado. */
export const findOpener = (): HTMLElement | null => {
  const active = document.activeElement;
  if (active instanceof HTMLElement && active !== document.body) {
    return active;
  }
  return lastPressed?.isConnected ? lastPressed : null;
};
