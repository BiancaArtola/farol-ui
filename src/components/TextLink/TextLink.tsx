import { forwardRef, type AnchorHTMLAttributes } from "react";
import { cx } from "../../utils/classNames";
import styles from "./TextLink.module.css";

export const TEXT_LINK_UNDERLINES = ["always", "hover"] as const;
export type TextLinkUnderline = (typeof TEXT_LINK_UNDERLINES)[number];

interface TextLinkStyleOptions {
  /**
   * "always" (por defecto) para un enlace dentro de un párrafo, donde el color solo no alcanza
   * para distinguirlo; "hover" para uno suelto, como el nombre en la celda de una tabla.
   */
  underline?: TextLinkUnderline;
  className?: string;
}

/**
 * Clases de un enlace de texto para otro elemento, por ejemplo el `Link` de Next
 * (`<Link href="/x" className={textLinkClassName()}>`).
 */
export const textLinkClassName = ({
  underline = "always",
  className,
}: TextLinkStyleOptions = {}): string =>
  cx(styles.link, styles[underline], className);

export interface TextLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement>, TextLinkStyleOptions {
  href: string;
}

/** Enlace de texto en el color primario. Con el aspecto de un botón está `ButtonLink`. */
export const TextLink = forwardRef<HTMLAnchorElement, TextLinkProps>(
  function TextLink({ underline, className, children, ...rest }, ref) {
    return (
      <a
        {...rest}
        ref={ref}
        className={textLinkClassName({ underline, className })}
      >
        {children}
      </a>
    );
  },
);
