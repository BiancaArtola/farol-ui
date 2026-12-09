import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../../utils/classNames";
import styles from "./PageHeader.module.css";

export const PAGE_HEADER_SIZES = ["md", "lg"] as const;
export type PageHeaderSize = (typeof PAGE_HEADER_SIZES)[number];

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
  /** Tamaño del título: "md" (24 px, por defecto) o "lg" (28 px) para pantallas con tarjetas y tablas grandes. */
  size?: PageHeaderSize;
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
  size = "md",
  className,
  ...rest
}: PageHeaderProps) => (
  <div {...rest} className={cx(styles.pageHeader, className)}>
    <div>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h1 className={cx(styles.title, size === "lg" && styles.titleLarge)}>
        {title}
      </h1>
      {description && <p className={styles.description}>{description}</p>}
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
  </div>
);
