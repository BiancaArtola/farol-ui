import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "../../utils/classNames";
import { CloseButton } from "../CloseButton/CloseButton";
import { getFocusableElements, trapTabKey } from "../../utils/focus";
import { lockScroll } from "../../utils/scrollLock";
import { focusTopModal, pushModal } from "../../utils/modalStack";
import { findOpener, watchPressedControl } from "../../utils/pressedControl";
import styles from "./Modal.module.css";

// El Modal que contiene a otro: así la pila sabe que el de adentro va encima (ver modalStack).
const ParentModalContext = createContext<symbol | null>(null);

export const MODAL_SIZES = ["md", "lg", "xl"] as const;
export type ModalSize = (typeof MODAL_SIZES)[number];

const FORM_CONTROL =
  'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])';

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
  /**
   * El contenido y el pie pasan a ser un `<form>`: Enter en un campo o un botón `type="submit"`
   * del pie lo envían. La página no se recarga.
   */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** "center" es un diálogo; "right" es un panel lateral. */
  placement?: ModalPlacement;
  /** Texto accesible del botón de cerrar (cambiarlo para traducirlo). */
  closeLabel?: string;
  /** Ancho máximo: "md" (el de siempre), "lg" o "xl" (para tablas o dos columnas). */
  size?: ModalSize;
  /**
   * Dónde queda el foco al abrir: en el primer enfocable (por defecto, suele ser Cerrar) o en
   * el primer campo de formulario. Un elemento con `data-autofocus` siempre tiene prioridad.
   */
  initialFocus?: "first" | "first-field";
  /**
   * Dibuja el diálogo en el lugar del árbol donde está, sin portal, sin bloquear el scroll ni
   * atrapar el foco: para maquetas, documentación o para renderizar el estado "abierto" en el
   * servidor. El fondo ocupa el contenedor (que debe tener alto) en vez de la pantalla.
   */
  inline?: boolean;
}

export const Modal = ({
  open,
  onClose,
  title,
  children,
  footer,
  onSubmit,
  placement = "center",
  closeLabel = "Cerrar",
  size = "md",
  initialFocus = "first",
  inline = false,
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

  useEffect(watchPressedControl, []);

  // Al abrir: guarda quién tenía el foco, lo mueve adentro, bloquea el scroll de fondo (lockScroll) y
  // escucha Escape y Tab a nivel de documento (el diálogo no es un elemento interactivo). Con
  // varios abiertos, solo el de arriba de la pila responde (ver modalStack).
  // Al cerrar: devuelve el foco y restaura todo.
  useEffect(() => {
    // En modo inline es una vista estática: nada de pila, foco ni scroll.
    if (!open || inline || !dialogRef.current) {
      return;
    }
    const dialog = dialogRef.current;
    const unlockScroll = lockScroll();
    // Un elemento con data-autofocus (por ejemplo el buscador de una paleta) tiene prioridad;
    // si no hay, el primero enfocable.
    const focusInitialElement = () =>
      (
        dialog.querySelector<HTMLElement>("[data-autofocus]") ??
        (initialFocus === "first-field"
          ? dialog.querySelector<HTMLElement>(FORM_CONTROL)
          : null) ??
        getFocusableElements(dialog)[0] ??
        dialog
      ).focus();
    const backdrop = dialog.parentElement as HTMLElement;
    const stackEntry = pushModal(stackToken, parentToken, {
      opener: findOpener(),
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
      stackEntry.opener?.focus();
      // Quien tenía el foco puede haber quedado fuera del diálogo que ahora está arriba.
      focusTopModal();
    };
    // El token y el padre no cambian mientras el Modal está montado.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open || (!inline && typeof document === "undefined")) {
    return null;
  }

  // Solo cuenta el clic que empieza y termina en el fondo, no uno que arrastra desde adentro.
  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Los eventos de React atraviesan el portal: sin esto también se enviaría el formulario de
    // la página (o del Modal) desde donde se abrió este.
    event.stopPropagation();
    onSubmit?.(event);
  };

  const content = (
    <>
      <div className={styles.body}>{children}</div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </>
  );

  const overlay = (
    // El fondo solo cierra con el mouse; el teclado cierra con Escape (listener de documento).
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div
      className={cx(
        styles.backdrop,
        styles[placement],
        inline && styles.inline,
      )}
      onMouseDown={handleBackdropMouseDown}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={cx(
          styles.dialog,
          styles[`dialog-${placement}`],
          size !== "md" && styles[`size-${size}`],
        )}
      >
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <CloseButton label={closeLabel} onClick={onClose} />
        </header>
        <ParentModalContext.Provider value={stackToken}>
          {onSubmit ? (
            <form className={styles.form} onSubmit={handleSubmit}>
              {content}
            </form>
          ) : (
            content
          )}
        </ParentModalContext.Provider>
      </div>
    </div>
  );

  return inline ? overlay : createPortal(overlay, document.body);
};
