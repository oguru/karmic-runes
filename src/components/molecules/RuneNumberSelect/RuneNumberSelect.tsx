import { Field } from "@/components/atoms/Field/Field";
import { formatRuneNumber } from "@/utils/view/stones";

type RuneNumberSelectProps = {
  numbers: number[];
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
};

/**
 * A dropdown for choosing the number a rune takes when it is published, from the numbers no
 * published rune has, or no number yet.
 */
export const RuneNumberSelect = ({ numbers, value, onChange, disabled }: RuneNumberSelectProps) => (
  <Field label="Number" hint="Taken when published. Only numbers no published rune has are listed.">
    {(control) => (
      <select
        {...control}
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) =>
          onChange(event.target.value === "" ? null : Number(event.target.value))
        }
      >
        <option value="">Not chosen yet</option>
        {numbers.map((number) => (
          <option key={number} value={number}>
            {formatRuneNumber(number)}
          </option>
        ))}
      </select>
    )}
  </Field>
);
