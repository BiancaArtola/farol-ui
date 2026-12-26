import type { HTMLAttributes } from "react";
import { cx } from "../../utils/classNames";
import { Button } from "../Button/Button";
import { CloseButton } from "../CloseButton/CloseButton";
import styles from "./FilterChips.module.css";

export interface FilterChip {
  id: string;
  /** Texto del chip, por ejemplo "Tipo: Factura C". */
  label: string;
  /** Nombre accesible del botón "×"; si falta, "Quitar " más `label`. */
  removeLabel?: string;
}

export interface FilterChipsProps extends Omit<
  HTMLAttributes<HTMLUListElement>,
  "children"
> {
  items: readonly FilterChip[];
  onRemove: (id: string) => void;
  /** Quita todos de una vez. El botón aparece con dos o más filtros; sin esto, nunca. */
  onClearAll?: () => void;
  /** Nombre accesible de la lista. */
  label?: string;
  clearAllLabel?: string;
}

/** Los filtros aplicados a un listado, como chips que se quitan de a uno. Sin filtros no dibuja nada. */
export const FilterChips = ({
  items,
  onRemove,
  onClearAll,
  label = "Filtros aplicados",
  clearAllLabel = "Limpiar todo",
  className,
  ...rest
}: FilterChipsProps) => {
  if (items.length === 0) {
    return null;
  }
  return (
    <ul {...rest} aria-label={label} className={cx(styles.list, className)}>
      {items.map((item) => (
        <li key={item.id} className={styles.chip}>
          <span className={styles.label}>{item.label}</span>
          <CloseButton
            size="sm"
            label={item.removeLabel ?? `Quitar ${item.label}`}
            onClick={() => onRemove(item.id)}
          />
        </li>
      ))}
      {onClearAll && items.length > 1 && (
        <li>
          <Button type="button" variant="ghost" size="sm" onClick={onClearAll}>
            {clearAllLabel}
          </Button>
        </li>
      )}
    </ul>
  );
};
