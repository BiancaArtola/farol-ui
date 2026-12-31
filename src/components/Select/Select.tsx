import { forwardRef, type SelectHTMLAttributes } from "react";
import { cx } from "../../utils/classNames";
import { Field, fieldControlClassName } from "../Field/Field";
import { splitFieldProps, type FieldOwnProps } from "../Field/fieldProps";
import styles from "./Select.module.css";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends SelectHTMLAttributes<HTMLSelectElement>, FieldOwnProps {
  /** Las opciones como datos. Para agruparlas (`<optgroup>`) van como hijas. */
  options?: readonly SelectOption[];
  /** Primera opción, con valor `""`: qué significa no elegir ("Todos", "Sin definir"). */
  emptyLabel?: string;
}

/** Selector nativo con el estilo de Farol; las opciones van en `options` o como <option> hijas. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  function Select(props, ref) {
    const { fieldProps, controlProps } = splitFieldProps(props);
    const { className, children, options, emptyLabel, ...rest } = controlProps;

    return (
      <Field {...fieldProps}>
        {(accessibilityProps) => (
          <select
            {...rest}
            {...accessibilityProps}
            ref={ref}
            className={cx(fieldControlClassName, styles.select, className)}
          >
            {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
            {options?.map(({ value, label, disabled }) => (
              <option key={value} value={value} disabled={disabled}>
                {label}
              </option>
            ))}
            {children}
          </select>
        )}
      </Field>
    );
  },
);
