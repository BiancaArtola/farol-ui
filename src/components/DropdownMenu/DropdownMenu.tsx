import {
  cloneElement,
  useEffect,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cx } from "../../utils/classNames";
import popover from "../../styles/popover.module.css";
import {
  usePopover,
  type PopoverPlacement,
  type PopoverTrigger,
} from "../Popover/usePopover";
import {
  getNextEnabledIndex,
  getTypeaheadIndex,
  isListNavigationKey,
  isTypeaheadKey,
} from "../../utils/listNavigation";
import styles from "./DropdownMenu.module.css";

/** Tiempo sin escribir tras el cual la búsqueda por letras empieza de nuevo. */
const TYPEAHEAD_RESET_MS = 500;

export interface DropdownMenuItem {
  id: string;
  /** Texto o contenido del ítem (por ejemplo un nombre con una segunda línea y un ícono). */
  label: ReactNode;
  /** Ícono decorativo a la izquierda. */
  icon?: ReactNode;
  /** Segunda línea, más chica: por ejemplo el CUIT debajo del nombre. */
  description?: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  /** Marca el ítem de la opción vigente (aria-current) y le da un fondo suave. */
  isCurrent?: boolean;
  /** "danger" marca acciones destructivas (eliminar, cerrar sesión). */
  tone?: "default" | "danger";
}

export interface DropdownMenuProps {
  /** El botón que abre y cierra el menú. */
  trigger: PopoverTrigger;
  items: DropdownMenuItem[];
  /** Nombre accesible del menú. */
  label: string;
  placement?: PopoverPlacement;
  className?: string;
}

/**
 * Menú de acciones que se abre desde un botón. Teclado: con el foco en el botón, Enter,
 * Espacio o la flecha abajo abren el menú en el primer ítem y la flecha arriba en el último;
 * dentro, flechas, Inicio y Fin para moverse, escribir una letra para ir al ítem que empieza
 * así; Enter o Espacio para elegir; Escape para cerrar devolviendo el foco al botón.
 */
export const DropdownMenu = ({
  trigger,
  items,
  label,
  placement = "bottom-start",
  className,
}: DropdownMenuProps) => {
  const {
    panelId,
    containerRef,
    panelRef,
    isOpen,
    open,
    close,
    renderTrigger,
  } = usePopover("menu", placement);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Las letras buscan en el nombre, no en el ícono ni en la segunda línea.
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  // Por dónde entra el foco al abrir: la flecha arriba en el botón abre en el último ítem.
  const entry = useRef<"first" | "last">("first");
  const search = useRef({ text: "", timer: undefined as number | undefined });

  useEffect(() => () => window.clearTimeout(search.current.timer), []);

  // Al abrir, el foco pasa al primer ítem habilitado (o al último) para poder usar las flechas enseguida.
  useEffect(() => {
    if (isOpen) {
      const target = getNextEnabledIndex(
        items,
        -1,
        entry.current === "last" ? "End" : "Home",
      );
      itemRefs.current[target]?.focus();
    }
    entry.current = "first";
    // Cada vez que se abre o se cierra, la búsqueda por letras empieza de cero.
    window.clearTimeout(search.current.timer);
    search.current.text = "";
    // Solo al abrir: si `items` cambia con el menú abierto no hay que mover el foco.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    trigger.props.onKeyDown?.(event);
    if (
      event.defaultPrevented ||
      isOpen ||
      (event.key !== "ArrowDown" && event.key !== "ArrowUp")
    ) {
      return;
    }
    event.preventDefault();
    entry.current = event.key === "ArrowUp" ? "last" : "first";
    open();
  };

  const focusedIndex = () =>
    itemRefs.current.findIndex((element) => element === document.activeElement);

  const typeahead = (key: string) => {
    window.clearTimeout(search.current.timer);
    search.current.text += key;
    search.current.timer = window.setTimeout(() => {
      search.current.text = "";
    }, TYPEAHEAD_RESET_MS);
    const target = getTypeaheadIndex(
      items.map((item, index) => ({
        text: labelRefs.current[index]?.textContent ?? "",
        disabled: item.disabled,
      })),
      focusedIndex(),
      search.current.text,
    );
    itemRefs.current[target]?.focus();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Tab") {
      close(false);
      return;
    }
    // El Espacio es una letra más mientras se está buscando; si no, elige el ítem.
    if (isTypeaheadKey(event) && (event.key !== " " || search.current.text)) {
      event.preventDefault();
      typeahead(event.key);
      return;
    }
    if (!isListNavigationKey(event.key)) {
      return;
    }
    event.preventDefault();
    itemRefs.current[
      getNextEnabledIndex(items, focusedIndex(), event.key)
    ]?.focus();
  };

  // Firefox elige con el Espacio al soltarlo: si ese Espacio era parte de la búsqueda, no elige.
  const handleKeyUp = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === " " && search.current.text) {
      event.preventDefault();
    }
  };

  const select = (item: DropdownMenuItem) => {
    close(true);
    item.onSelect();
  };

  return (
    <div ref={containerRef} className={popover.anchor}>
      {renderTrigger(
        cloneElement(trigger, { onKeyDown: handleTriggerKeyDown }),
      )}
      {isOpen && (
        <div
          id={panelId}
          role="menu"
          tabIndex={-1}
          aria-label={label}
          ref={panelRef}
          className={cx(popover.panel, styles.menu, className)}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
        >
          {items.map((item, index) => (
            <button
              key={item.id}
              ref={(element) => {
                itemRefs.current[index] = element;
              }}
              type="button"
              role="menuitem"
              tabIndex={-1}
              disabled={item.disabled}
              aria-current={item.isCurrent ? "true" : undefined}
              className={cx(
                styles.item,
                item.tone === "danger" && styles.danger,
                item.isCurrent && styles.current,
              )}
              onClick={() => select(item)}
            >
              {item.icon && (
                <span className={styles.icon} aria-hidden="true">
                  {item.icon}
                </span>
              )}
              <span className={styles.text}>
                <span
                  ref={(element) => {
                    labelRefs.current[index] = element;
                  }}
                  className={styles.label}
                >
                  {item.label}
                </span>
                {item.description && (
                  <span className={styles.description}>{item.description}</span>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
