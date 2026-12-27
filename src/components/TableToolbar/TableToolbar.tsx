import { useEffect, useRef, type ReactNode } from "react";
import { cx } from "../../utils/classNames";
import { Input } from "../Input/Input";
import styles from "./TableToolbar.module.css";

export interface TableToolbarProps {
  /** Sin `onSearchChange` la barra no lleva buscador (solo filtros y contador). */
  searchLabel?: string;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  /** Filtros (por ejemplo Badge o Button) entre el buscador y el contador. */
  filters?: ReactNode;
  /** Texto del contador, por ejemplo "12 comprobantes". */
  summary?: string;
  /** Texto de ayuda dentro del buscador; si falta, se usa `searchLabel`. */
  searchPlaceholder?: string;
  /** Ícono decorativo (una lupa) a la izquierda del buscador. */
  searchIcon?: ReactNode;
  className?: string;
}

interface SearchFieldProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
}

// Aparte de la barra: usa hooks, y sin buscador la barra sirve en un Server Component.
const SearchField = ({
  label,
  placeholder,
  value,
  onChange,
}: SearchFieldProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  // En una página que viene armada del servidor se puede escribir antes de que cargue React: ese
  // texto queda a la vista, pero no dispara ningún evento. Se avisa al montar.
  useEffect(() => {
    const typed = inputRef.current?.value ?? "";
    if (typed !== value) {
      onChange(typed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Input
      ref={inputRef}
      type="search"
      label={label}
      hideLabel
      placeholder={placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
};

// Barra sobre una Table: buscador, filtros y contador. El filtrado en sí lo hace quien
// usa el componente; esto solo ordena la interfaz.
export const TableToolbar = ({
  searchLabel,
  searchValue = "",
  onSearchChange,
  filters,
  summary,
  searchPlaceholder,
  searchIcon,
  className,
}: TableToolbarProps) => (
  <div className={cx(styles.toolbar, className)}>
    {onSearchChange && (
      <div
        className={cx(styles.search, Boolean(searchIcon) && styles.withIcon)}
      >
        {searchIcon && (
          <span className={styles.icon} aria-hidden="true">
            {searchIcon}
          </span>
        )}
        <SearchField
          label={searchLabel ?? ""}
          placeholder={searchPlaceholder ?? searchLabel}
          value={searchValue}
          onChange={onSearchChange}
        />
      </div>
    )}
    {filters && <div className={styles.filters}>{filters}</div>}
    {summary && (
      <p className={styles.summary} aria-live="polite">
        {summary}
      </p>
    )}
  </div>
);
