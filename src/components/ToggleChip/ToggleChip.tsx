import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../../utils/classNames";
import styles from "./ToggleChip.module.css";

export interface ToggleChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** El filtro está puesto: queda relleno y se anuncia como presionado. */
  isPressed: boolean;
  /** Cuántos elementos hay detrás del filtro ("Revisar 5"). El 0 también se muestra. */
  count?: number;
}

/**
 * Filtro que se prende y se apaga, con contador opcional. Para mostrar los filtros ya aplicados y
 * poder quitarlos está `FilterChips`.
 */
export const ToggleChip = forwardRef<HTMLButtonElement, ToggleChipProps>(
  function ToggleChip(
    { children, isPressed, count, type = "button", className, ...rest },
    ref,
  ) {
    return (
      <button
        {...rest}
        ref={ref}
        type={type}
        aria-pressed={isPressed}
        className={cx(styles.chip, className)}
      >
        {children}
        {count !== undefined && (
          <>
            {" "}
            <span className={styles.count}>{count}</span>
          </>
        )}
      </button>
    );
  },
);
