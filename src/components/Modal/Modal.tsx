import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../utils/classNames";
import { CloseButton } from "../CloseButton/CloseButton";
import { getFocusableElements, trapTabKey } from "../../utils/focus";
import { lockScroll } from "../../utils/scrollLock";
import { focusTopModal, pushModal } from "../../utils/modalStack";
import styles from "./Modal.module.css";

// El Modal que contiene a otro: así la pila sabe que el de adentro va encima (ver modalStack).
const ParentModalContext = createContext<symbol | null>(null);

export const MODAL_PLACEMENTS = ["center", "right"] as const;
export type ModalPlacement = (typeof MODAL_PLACEMENTS)[number];

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Título visible; también es el nombre accesible del diálogo. */
  title: string;
  children: ReactNode;
  /** Contenido del pie, por ejemplo los botones de acción. */
  footer?: ReactNode;
  /** "center" es un diálogo; "right" es un panel lateral. */
  placement?: ModalPlacement;
  /** Texto accesible del botón de cerrar (cambiarlo para traducirlo). */
  closeLabel?: string;
}

export const Modal = ({
  open,
  onClose,
  title,
  children,
  footer,
  placement = "center",
  closeLabel = "Close",
}: ModalProps) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [stackToken] = useState(() => Symbol("modal"));
  const parentToken = useContext(ParentModalContext);
  // Se guarda en un ref para que cambiar onClose en cada render no reinicie el efecto
  // (reiniciarlo volvería a mover el foco).
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Al abrir: guarda quién tenía el foco, lo mueve adentro, bloquea el scroll de fondo (lockScroll) y
  // escucha Escape y Tab a nivel de documento (el diálogo no es un elemento interactivo). Con
  // varios abiertos, solo el de arriba de la pila responde (ver modalStack).
  // Al cerrar: devuelve el foco y restaura todo.
  useEffect(() => {
    if (!open || !dialogRef.current) {
      return;
    }
    const dialog = dialogRef.current;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const unlockScroll = lockScroll();
    // Un elemento con data-autofocus (por ejemplo el buscador de una paleta) tiene prioridad;
    // si no hay, el primero enfocable.
    const focusInitialElement = () =>
      (
        dialog.querySelector<HTMLElement>("[data-autofocus]") ??
        getFocusableElements(dialog)[0] ??
        dialog
      ).focus();
    const backdrop = dialog.parentElement as HTMLElement;
    const stackEntry = pushModal(stackToken, parentToken, {
      recoverFocus: () => {
        if (!dialog.contains(document.activeElement)) {
          focusInitialElement();
        }
      },
      setLayer: (layer) => {
        backdrop.style.zIndex = `calc(var(--farol-z-modal) + ${layer})`;
      },
    });
    // Si un hijo se abrió en el mismo render, ya está arriba y el foco es suyo.
    if (stackEntry.isTop()) {
      focusInitialElement();
    }

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!stackEntry.claim(event)) {
        return;
      }
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      trapTabKey(event, dialog);
    };
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      stackEntry.release();
      unlockScroll();
      previouslyFocused?.focus();
      // Quien tenía el foco puede haber quedado fuera del diálogo que ahora está arriba.
      focusTopModal();
    };
    // El token y el padre no cambian mientras el Modal está montado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  // Solo cuenta el clic que empieza y termina en el fondo, no uno que arrastra desde adentro.
  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return createPortal(
    // El fondo solo cierra con el mouse; el teclado cierra con Escape (listener de documento).
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={cx(styles.backdrop, styles[placement])}
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(styles.dialog, styles[`dialog-${placement}`])}
      >
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <CloseButton label={closeLabel} onClick={onClose} />
        </header>
        <ParentModalContext.Provider value={stackToken}>
          <div className={styles.body}>{children}</div>
          {footer && <footer className={styles.footer}>{footer}</footer>}
        </ParentModalContext.Provider>
      </div>
    </div>,
    document.body,
  );
};
