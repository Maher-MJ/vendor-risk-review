import { useId } from "react";

interface Props<T extends string> {
  legend: string;
  options: readonly T[];
  value: T | null;
  onChange: (value: T) => void;
  label?: (option: T) => string;
}

export function Pills<T extends string>({ legend, options, value, onChange, label = o => o }: Props<T>) {
  const name = useId();
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="pills">
        {options.map(option => (
          <label key={option} className="pill">
            <input type="radio" name={name} checked={value === option} onChange={() => onChange(option)} />
            {label(option)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
