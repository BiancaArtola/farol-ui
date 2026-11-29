import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/classNames";
import styles from "./PageHeader.module.css";

export interface PageHeaderProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "title"
> {
  /** Título de la pantalla: es su único h1. */
  title: string;
  /** Línea chica arriba del título, por ejemplo "FACTURA C · NOVIEMBRE 2026". */
  eyebrow?: string;
  /** Una oración que dice para qué es la pantalla. */
  description?: string;
  /** Acciones de la pantalla, a la derecha (por ejemplo "Agregar emisor"). */
  actions?: ReactNode;
}

/**
 * Encabezado de una pantalla: título (h1), línea de contexto, descripción y acciones. Es un
 * <div> y no un <header> para no heredar los estilos que una app pone al encabezado del sitio.
 */
export const PageHeader = ({
  title,
  eyebrow,
  description,
  actions,
  className,
  ...rest
}: PageHeaderProps) => (
  <div {...rest} className={cx(styles.pageHeader, className)}>
    <div>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h1 className={styles.title}>{title}</h1>
      {description && <p className={styles.description}>{description}</p>}
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
  </div>
);
