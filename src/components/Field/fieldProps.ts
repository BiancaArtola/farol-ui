// Props que comparten Input, Textarea y Select para su etiqueta, ayuda y error. Vivían
// copiadas en los tres componentes; acá hay una sola definición y una sola forma de separarlas.

import type { ReactNode } from "react";

export const LABEL_POSITIONS = ["top", "side"] as const;
export type LabelPosition = (typeof LABEL_POSITIONS)[number];

export interface FieldOwnProps {
  /**
   * La etiqueta es obligatoria: un campo sin nombre no es accesible. Puede ser contenido
   * (por ejemplo texto + "(opcional)" + un ícono de ayuda); lo que se escriba ahí forma el
   * nombre accesible del control.
   */
  label: ReactNode;
  /** Texto de ayuda debajo del control; puede llevar énfasis o un enlace. */
  hint?: ReactNode;
  error?: string;
  /** Oculta la etiqueta visualmente pero la mantiene para lectores de pantalla. */
  hideLabel?: boolean;
  /** Marca el campo como opcional con ese texto ("(opcional)") junto a la etiqueta. */
  optionalText?: string;
  /** Explicación breve en un botón "?" junto a la etiqueta (ver `HelpTip`). */
  help?: ReactNode;
  /** Nombre accesible del "?". Por defecto, "Ayuda: " + la etiqueta si es texto. */
  helpLabel?: string;
  /**
   * "side" pone la etiqueta a la izquierda del control, para una barra o un pie donde no hay alto.
   * Para alinear varios campos, darles el mismo `--farol-field-label-width`.
   */
  labelPosition?: LabelPosition;
}

/**
 * Separa las props del campo (etiqueta, ayuda, error, id) de las del control nativo, para
 * que cada componente solo reenvíe el resto al <input>, <select> o <textarea>.
 */
export const splitFieldProps = <Props extends FieldOwnProps & { id?: string }>(
  props: Props,
) => {
  const {
    label,
    hint,
    error,
    hideLabel,
    optionalText,
    help,
    helpLabel,
    labelPosition,
    id,
    ...controlProps
  } = props;
  return {
    fieldProps: {
      label,
      hint,
      error,
      hideLabel,
      optionalText,
      help,
      helpLabel,
      labelPosition,
      id,
    },
    controlProps,
  };
};
