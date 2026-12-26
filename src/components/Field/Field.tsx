import { useId, type ReactNode } from "react";
import { cx } from "../../utils/classNames";
import { HelpTip } from "../HelpTip/HelpTip";
import styles from "./Field.module.css";
import type { FieldOwnProps } from "./fieldProps";

/** Clase compartida por los controles de texto y selección (Input, Textarea, Select). */
export const fieldControlClassName = styles.control;

interface FieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

export interface FieldProps extends FieldOwnProps {
  id?: string;
  /** Recibe los atributos de accesibilidad que el control debe llevar. */
  children: (controlProps: FieldControlProps) => ReactNode;
}

/**
 * Envuelve un control con su etiqueta, ayuda y mensaje de error, y le da los atributos
 * que los conectan (id, aria-describedby, aria-invalid). Es interno: se usa desde
 * Input, Textarea y Select para no repetir esta lógica.
 */
export const Field = ({
  label,
  hint,
  error,
  hideLabel = false,
  optionalText,
  help,
  helpLabel,
  labelPosition = "top",
  id: idProp,
  children,
}: FieldProps) => {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  // Una etiqueta que no se ve no ocupa el costado.
  const isSide = labelPosition === "side" && !hideLabel;
  const labelElement = (
    <label
      htmlFor={id}
      className={cx(styles.label, hideLabel && styles.visuallyHidden)}
    >
      {label}
      {optionalText && " "}
      {optionalText && <span className={styles.optional}>{optionalText}</span>}
    </label>
  );

  return (
    // La barra de filtros (TableToolbar) alinea distinto si hay etiquetas a la vista.
    <div
      className={cx(styles.field, isSide && styles.side)}
      data-farol-field={hideLabel || isSide ? "plain" : "labeled"}
    >
      {help ? (
        // El "?" va fuera del <label>: así no cambia el nombre del campo ni le pasa el clic.
        <div className={styles.labelRow}>
          {labelElement}
          <HelpTip
            label={
              helpLabel ??
              (typeof label === "string" ? `Ayuda: ${label}` : undefined)
            }
          >
            {help}
          </HelpTip>
        </div>
      ) : (
        labelElement
      )}
      {children({
        id,
        "aria-describedby": describedBy,
        "aria-invalid": error ? true : undefined,
      })}
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
