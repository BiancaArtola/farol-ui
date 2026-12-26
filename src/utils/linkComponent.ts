import type { ElementType, ReactNode } from "react";

/** Lo que recibe el componente de enlace de una navegación. */
export interface LinkComponentProps {
  href: string;
  className?: string;
  "aria-current"?: "page";
  children?: ReactNode;
}

/**
 * Con qué dibujar los enlaces: `"a"` o el enlace del router (el `Link` de Next), que cambia de
 * página sin recargar. Es un componente y no una función que dibuja: así se puede pasar también
 * desde un Server Component.
 */
export type LinkComponent = ElementType<LinkComponentProps>;
