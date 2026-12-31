import type { HTMLAttributes } from "react";
import { cx } from "../../utils/classNames";
import styles from "./Text.module.css";

export const TEXT_VARIANTS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "body",
  "small",
  "eyebrow",
] as const;
export type TextVariant = (typeof TEXT_VARIANTS)[number];

export const TEXT_TONES = ["muted", "danger"] as const;
export type TextTone = (typeof TEXT_TONES)[number];

export const TEXT_ELEMENTS = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "span",
  "div",
] as const;
export type TextElement = (typeof TEXT_ELEMENTS)[number];

const DEFAULT_ELEMENTS: Record<TextVariant, TextElement> = {
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  body: "p",
  small: "p",
  eyebrow: "p",
};

export interface TextProps extends HTMLAttributes<HTMLElement> {
  /** Cómo se ve: tamaño, peso y fuente. Por defecto "body". */
  variant?: TextVariant;
  /**
   * Qué etiqueta se renderiza, cuando el nivel que pide la página no coincide con el tamaño:
   * `<Text variant="h3" as="h2">` es un h2 para el lector de pantalla y se ve como h3.
   */
  as?: TextElement;
  /** Color del texto. Sin tono, el de la variante. */
  tone?: TextTone;
  /** Corta el texto con "…" a partir de esa cantidad de renglones. Lo que se corta tiene que poder leerse en otro lado. */
  maxLines?: number;
}

/**
 * Texto y títulos con la escala tipográfica de Farol. No pone márgenes: la separación
 * entre textos la da el contenedor (por ejemplo `Stack`).
 */
export const Text = ({
  variant = "body",
  as,
  tone,
  maxLines,
  style,
  className,
  ...rest
}: TextProps) => {
  const Element = as ?? DEFAULT_ELEMENTS[variant];

  return (
    <Element
      {...rest}
      style={maxLines ? { ...style, WebkitLineClamp: maxLines } : style}
      className={cx(
        styles.text,
        styles[variant],
        tone && styles[tone],
        maxLines !== undefined && styles.clamped,
        className,
      )}
    />
  );
};
