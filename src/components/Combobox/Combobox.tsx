import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type KeyboardEvent,
} from "react";
import { cx } from "../../utils/classNames";
import {
  getNextEnabledIndex,
  isListNavigationKey,
} from "../../utils/listNavigation";
import { Field, fieldControlClassName } from "../Field/Field";
import type { FieldOwnProps } from "../Field/fieldProps";
import { useFloatingPanel } from "../Popover/useFloatingPanel";
import { filterOptions } from "./filterOptions";
import styles from "./Combobox.module.css";

export interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ComboboxProps extends FieldOwnProps {
  id?: string;
  options: ComboboxOption[];
  /** Valor de la opción elegida, o null si no hay ninguna. */
  value: string | null;
  onChange: (value: string) => void;
  /** Se llama al vaciar el texto con una opción elegida: sin esto, la elección no se puede quitar. */
  onClear?: () => void;
  /** Con `name`, el formulario envía el valor elegido (no el texto). */
  name?: string;
  /** Cuántas opciones dibujar como máximo; el resto aparece al seguir escribiendo. Para listas de cientos. */
  maxOptions?: number;
  /** Aviso al final de la lista cuando `maxOptions` deja opciones afuera. */
  formatHiddenOptions?: (hidden: number) => string;
  placeholder?: string;
  disabled?: boolean;
  /** Texto cuando lo escrito no coincide con ninguna opción. */
  emptyMessage?: string;
  className?: string;
}

/**
 * Campo de texto con lista de opciones filtrable (patrón ARIA "combobox" con lista). Se abre
 * al tocarlo o con las flechas, se escribe para filtrar y se elige con Enter o con un clic;
 * Escape cierra la lista y vuelve al texto de la opción elegida.
 */
export const Combobox = ({
  options,
  value,
  onChange,
  onClear,
  name,
  maxOptions,
  formatHiddenOptions = (hidden) =>
    `${hidden} más: seguir escribiendo para encontrarlas`,
  placeholder,
  disabled,
  emptyMessage = "Sin resultados",
  className,
  ...fieldProps
}: ComboboxProps) => {
  // null = no se está escribiendo: el campo muestra la opción elegida y la lista, todo.
  const [query, setQuery] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const selectedLabel = options.find((option) => option.value === value)?.label;
  const matches = filterOptions(options, query ?? "");
  const filtered = matches.slice(0, maxOptions);
  const hiddenCount = matches.length - filtered.length;
  // Puede no existir (índice desfasado si cambian las opciones) o estar deshabilitada.
  const activeOption = filtered[activeIndex]?.disabled
    ? undefined
    : filtered[activeIndex];

  const anchorRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLLIElement>(null);
  useFloatingPanel(isOpen, anchorRef, panelRef, "bottom-start", {
    matchWidth: true,
  });

  // Con las flechas la opción activa puede quedar fuera de la parte visible de la lista. Se mueve
  // solo la lista: `scrollIntoView` movería también la página.
  useEffect(() => {
    const option = activeRef.current;
    const list = option?.parentElement;
    if (!isOpen || !option || !list) {
      return;
    }
    const bounds = option.getBoundingClientRect();
    const view = list.getBoundingClientRect();
    if (bounds.top < view.top) {
      list.scrollTop -= view.top - bounds.top;
    } else if (bounds.bottom > view.bottom) {
      list.scrollTop += bounds.bottom - view.bottom;
    }
  }, [isOpen, activeIndex]);

  const closeList = () => {
    setIsOpen(false);
    setQuery(null);
    setActiveIndex(-1);
  };

  const select = (option: ComboboxOption) => {
    onChange(option.value);
    closeList();
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value;
    setQuery(text);
    setIsOpen(true);
    if (text === "" && value !== null) {
      onClear?.();
    }
    // Con el campo vacío no hay una opción marcada: Enter elegiría la primera sin querer.
    setActiveIndex(
      text === ""
        ? -1
        : getNextEnabledIndex(filterOptions(options, text), -1, "Home"),
    );
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape" && isOpen) {
      // No se propaga: si el combobox está dentro de un diálogo, Escape cierra solo la lista.
      event.stopPropagation();
      closeList();
    } else if (event.key === "Enter" && isOpen && activeOption) {
      event.preventDefault();
      select(activeOption);
    } else if (
      (event.key === "ArrowDown" || event.key === "ArrowUp") &&
      isListNavigationKey(event.key)
    ) {
      event.preventDefault();
      setIsOpen(true);
      setActiveIndex(getNextEnabledIndex(filtered, activeIndex, event.key));
    }
  };

  return (
    <Field {...fieldProps}>
      {(accessibilityProps) => {
        const listId = `${accessibilityProps.id}-list`;
        const optionId = (index: number) =>
          `${accessibilityProps.id}-option-${index}`;
        return (
          <div ref={anchorRef}>
            {name && (
              <input
                type="hidden"
                name={name}
                value={value ?? ""}
                disabled={disabled}
              />
            )}
            <input
              {...accessibilityProps}
              type="text"
              role="combobox"
              autoComplete="off"
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-controls={isOpen ? listId : undefined}
              aria-activedescendant={
                isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined
              }
              placeholder={placeholder}
              disabled={disabled}
              value={query ?? selectedLabel ?? ""}
              className={cx(fieldControlClassName, className)}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onClick={() => setIsOpen(true)}
              onBlur={closeList}
            />
            {isOpen && (
              // Mantener el foco en el campo: sin esto, hacer clic en una opción o en la barra de
              // desplazamiento dispara el blur y cierra la lista antes de registrar el clic.
              <div
                ref={panelRef}
                role="presentation"
                className={styles.panel}
                onMouseDown={(event) => event.preventDefault()}
              >
                {filtered.length > 0 ? (
                  <ul
                    id={listId}
                    role="listbox"
                    aria-label={
                      typeof fieldProps.label === "string"
                        ? fieldProps.label
                        : undefined
                    }
                    className={styles.list}
                  >
                    {filtered.map((option, index) => (
                      // Las flechas y Enter se manejan en el campo (aria-activedescendant); el
                      // clic es el equivalente con mouse.
                      // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                      <li
                        key={option.value}
                        ref={index === activeIndex ? activeRef : undefined}
                        id={optionId(index)}
                        role="option"
                        aria-selected={option.value === value}
                        aria-disabled={option.disabled || undefined}
                        className={cx(
                          styles.option,
                          index === activeIndex && styles.active,
                          option.disabled && styles.disabled,
                        )}
                        onMouseEnter={() =>
                          !option.disabled && setActiveIndex(index)
                        }
                        onClick={() => !option.disabled && select(option)}
                      >
                        {option.label}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.note} role="status">
                    {emptyMessage}
                  </p>
                )}
                {hiddenCount > 0 && (
                  <p className={styles.note}>
                    {formatHiddenOptions(hiddenCount)}
                  </p>
                )}
              </div>
            )}
          </div>
        );
      }}
    </Field>
  );
};
