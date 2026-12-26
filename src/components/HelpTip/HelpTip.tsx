import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { cx } from "../../utils/classNames";
import { useDismiss } from "../../utils/useDismiss";
import { useFloatingPanel } from "../Popover/useFloatingPanel";
import type { PopoverPlacement } from "../Popover/usePopover";
import styles from "./HelpTip.module.css";

/** Tiempo para llevar el mouse del "?" a la explicación sin que se cierre. */
const CLOSE_DELAY_MS = 150;

export interface HelpTipProps {
  /** La explicación. Puede llevar énfasis, pero nada interactivo: para eso, `Popover`. */
  children: ReactNode;
  /** Nombre accesible del botón; conviene que diga de qué es la ayuda ("Ayuda: CUIT"). */
  label?: string;
  placement?: PopoverPlacement;
  className?: string;
}

/**
 * Botón "?" con una explicación breve. Se ve al pasar el mouse, al llegar con el teclado o al
 * tocarlo en el celular; se cierra con Escape, al salir o al tocar afuera. Junto a la etiqueta de
 * un campo no hace falta ponerlo a mano: usar la prop `help` del campo.
 */
export const HelpTip = ({
  children,
  label = "Ayuda",
  placement = "top-start",
  className,
}: HelpTipProps) => {
  const panelId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [isOpen, setIsOpen] = useState(false);

  const open = () => {
    clearTimeout(closeTimer.current);
    setIsOpen(true);
  };
  const close = () => {
    clearTimeout(closeTimer.current);
    setIsOpen(false);
  };
  const closeSoon = () => {
    // Con el foco en el botón (teclado, clic o un toque en el celular, donde el navegador simula
    // que el mouse se va) queda abierta hasta salir, tocar afuera o Escape.
    if (anchorRef.current?.contains(document.activeElement)) {
      return;
    }
    clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setIsOpen(false), CLOSE_DELAY_MS);
  };
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useDismiss(isOpen, anchorRef, close);
  useFloatingPanel(isOpen, anchorRef, panelRef, placement);

  return (
    // El mouse se escucha en el contenedor para poder pasar del botón a la explicación.
    <span
      ref={anchorRef}
      className={cx(styles.anchor, className)}
      onMouseEnter={open}
      onMouseLeave={closeSoon}
    >
      <button
        type="button"
        aria-label={label}
        // Siempre conectado: un lector de pantalla lee la explicación aunque esté oculta.
        aria-describedby={panelId}
        className={styles.button}
        // El clic solo abre: en el celular llega después de que el foco ya la abrió.
        onClick={open}
        onFocus={open}
        onBlur={close}
      >
        <span aria-hidden="true">?</span>
      </button>
      <span
        id={panelId}
        role="tooltip"
        ref={panelRef}
        hidden={!isOpen}
        className={styles.panel}
      >
        {children}
      </span>
    </span>
  );
};
