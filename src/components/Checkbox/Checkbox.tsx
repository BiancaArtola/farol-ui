import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  type InputHTMLAttributes,
} from "react";
import { cx } from "../../utils/classNames";
import { ChoiceField } from "../ChoiceField/ChoiceField";
import styles from "./Checkbox.module.css";

export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> {
  label: string;
  hint?: string;
  /** Oculta la etiqueta visualmente (por ejemplo en una celda de tabla) pero la conserva. */
  hideLabel?: boolean;
  /**
   * Estado mixto, por ejemplo "seleccionar todo" con solo algunas filas marcadas. HTML no lo
   * tiene como atributo (es una propiedad del elemento), por eso lo aplica el componente.
   */
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    { label, hint, hideLabel, id, className, indeterminate = false, ...rest },
    ref,
  ) {
    const inputRef = useRef<HTMLInputElement | null>(null);
    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);
    // El ref interno y el de quien usa el componente apuntan al mismo input.
    const setRefs = useCallback(
      (input: HTMLInputElement | null) => {
        inputRef.current = input;
        if (typeof ref === "function") {
          ref(input);
        } else if (ref) {
          ref.current = input;
        }
      },
      [ref],
    );

    return (
      <ChoiceField label={label} hint={hint} hideLabel={hideLabel} id={id}>
        {(controlProps) => (
          <input
            {...rest}
            {...controlProps}
            ref={setRefs}
            type="checkbox"
            className={cx(styles.checkbox, className)}
          />
        )}
      </ChoiceField>
    );
  },
);
