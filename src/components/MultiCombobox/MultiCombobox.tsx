import { useId, useState } from "react";
import { cx } from "../../utils/classNames";
import {
  Combobox,
  type ComboboxOption,
  type ComboboxProps,
} from "../Combobox/Combobox";
import { FilterChips } from "../FilterChips/FilterChips";
import styles from "./MultiCombobox.module.css";

export interface MultiComboboxProps extends Omit<
  ComboboxProps,
  "value" | "onChange" | "onClear" | "disabled"
> {
  options: ComboboxOption[];
  /** Los valores elegidos, en el orden en que se muestran. */
  values: readonly string[];
  onChange: (values: string[]) => void;
  /** Con `name`, el formulario envía un valor por cada opción elegida. */
  name?: string;
  /** Nombre accesible de la lista de elegidos. */
  selectedLabel?: string;
  /** Nombre accesible del "×" de cada elegido. */
  formatRemoveLabel?: (label: string) => string;
  /** Lo que anuncia el lector de pantalla al sumar una opción: el campo queda vacío. */
  formatAdded?: (label: string) => string;
}

/**
 * Un `Combobox` para elegir varias opciones: cada una pasa a la lista de abajo, de donde se quita
 * con su "×", y deja de ofrecerse. Un valor que ya no está en `options` se muestra tal cual, para
 * poder quitarlo.
 */
export const MultiCombobox = ({
  options,
  values,
  onChange,
  name,
  id: idProp,
  selectedLabel = "Elegidos",
  formatRemoveLabel = (label) => `Quitar ${label}`,
  formatAdded = (label) => `${label}: agregado`,
  className,
  ...comboboxProps
}: MultiComboboxProps) => {
  const generatedId = useId();
  const id = idProp ?? generatedId;
  const [announcement, setAnnouncement] = useState("");

  const labels = new Map(options.map(({ value, label }) => [value, label]));
  const labelOf = (value: string) => labels.get(value) ?? value;

  const add = (value: string) => {
    onChange([...values, value]);
    setAnnouncement(formatAdded(labelOf(value)));
  };

  const remove = (removed: string) => {
    onChange(values.filter((value) => value !== removed));
    setAnnouncement("");
    // El "×" desaparece con su chip: sin esto el foco se pierde.
    document.getElementById(id)?.focus();
  };

  return (
    <div className={cx(styles.group, className)}>
      <Combobox
        {...comboboxProps}
        id={id}
        options={options.filter(({ value }) => !values.includes(value))}
        value={null}
        onChange={add}
      />
      <FilterChips
        label={selectedLabel}
        items={values.map((value) => ({
          id: value,
          label: labelOf(value),
          removeLabel: formatRemoveLabel(labelOf(value)),
        }))}
        onRemove={remove}
      />
      <span role="status" className={styles.announcement}>
        {announcement}
      </span>
      {name &&
        values.map((value) => (
          <input key={value} type="hidden" name={name} value={value} />
        ))}
    </div>
  );
};
