import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/classNames";
import { Button } from "../Button/Button";
import styles from "./SelectionBar.module.css";

export interface SelectionBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Cuántos hay elegidos; con 0 no se dibuja la barra. */
  count: number;
  /** El texto con la cantidad, por ejemplo "3 clientes elegidos". */
  formatCount?: (count: number) => string;
  /** Las acciones: botones o campos que se aplican a lo elegido. */
  children: ReactNode;
  /** Vacía la selección. Sin esto no hay botón para hacerlo. */
  onClear?: () => void;
  clearLabel?: string;
  /** Nombre accesible de la barra. */
  label?: string;
  /** La deja a la vista abajo mientras se recorre la lista, encima de `BottomNav` en el celular. */
  isSticky?: boolean;
}

/**
 * Lo que se puede hacer con lo elegido en una lista: la cantidad, las acciones y un botón para
 * vaciar la selección. La cantidad se anuncia al cambiar, también la primera vez.
 */
export const SelectionBar = ({
  count,
  formatCount = (total) =>
    total === 1 ? "1 seleccionado" : `${total} seleccionados`,
  children,
  onClear,
  clearLabel = "Quitar selección",
  label = "Acciones para lo seleccionado",
  isSticky = false,
  className,
  ...rest
}: SelectionBarProps) => (
  <>
    {/* Existe desde antes que la barra: un aviso que se monta con su texto no se anuncia. */}
    <span role="status" className={styles.announcement}>
      {count > 0 && formatCount(count)}
    </span>
    {count > 0 && (
      <div
        role="group"
        aria-label={label}
        {...rest}
        className={cx(styles.bar, isSticky && styles.sticky, className)}
      >
        <span className={styles.count} aria-hidden="true">
          {formatCount(count)}
        </span>
        <div className={styles.actions}>{children}</div>
        {onClear && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={styles.clear}
            onClick={onClear}
          >
            {clearLabel}
          </Button>
        )}
      </div>
    )}
  </>
);
