import type { ReactNode } from "react";
import { cx } from "../../utils/classNames";
import type { IconTone } from "../../utils/tones";
import tones from "../../styles/tones.module.css";
import styles from "./StatCard.module.css";

export interface StatCardProps {
  label: string;
  value: ReactNode;
  /** Ícono decorativo; el significado lo da la etiqueta. */
  icon?: ReactNode;
  hint?: string;
  /** Color del ícono; "info" por defecto. */
  tone?: IconTone;
  /** Si se pasa, la tarjeta es un botón (por ejemplo para filtrar por este dato). */
  onClick?: () => void;
  /** Con `onClick`: marca el filtro puesto (resalta la tarjeta y se anuncia como presionada). */
  isActive?: boolean;
  /**
   * En el celular (menos de 40rem). `"compact"` achica el relleno y el número y deja `hint` solo
   * para lectores de pantalla: así entran varias por fila antes de la lista que resumen.
   */
  mobileLayout?: "normal" | "compact";
  className?: string;
}

export const StatCard = ({
  label,
  value,
  icon,
  hint,
  tone = "info",
  onClick,
  isActive = false,
  mobileLayout = "normal",
  className,
}: StatCardProps) => {
  const content = (
    <>
      {icon && (
        <span className={cx(styles.icon, tones[tone])} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.label}>{label}</span>
        <span className={styles.value}>{value}</span>
        {hint && <span className={styles.hint}>{hint}</span>}
      </span>
    </>
  );

  const cardClassName = cx(
    styles.card,
    mobileLayout === "compact" && styles.compact,
    onClick && styles.interactive,
    onClick && isActive && styles.active,
    className,
  );

  return onClick ? (
    <button
      type="button"
      className={cardClassName}
      aria-pressed={isActive}
      onClick={onClick}
    >
      {content}
    </button>
  ) : (
    <div className={cardClassName}>{content}</div>
  );
};
