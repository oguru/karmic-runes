import { Button } from "@/components/atoms/Button/Button";
import { TextField } from "@/components/atoms/TextField/TextField";
import { Ledger, LedgerRow } from "@/components/molecules/Ledger/Ledger";
import { CURSE_LABEL, STONE_LIMITS } from "@/constants/stones";
import { type Trait } from "@/models/stones/Trait";
import layout from "@/styles/layout.module.css";

import styles from "./AdminStone.module.css";

type TraitsEditorProps = { traits: Trait[]; onChange: (traits: Trait[]) => void };

export const TraitsEditor = ({ traits, onChange }: TraitsEditorProps) => {
  const update = (index: number, patch: Partial<Trait>) =>
    onChange(traits.map((trait, i) => (i === index ? { ...trait, ...patch } : trait)));

  return (
    <div className={layout.stack}>
      {traits.length > 0 && (
        <Ledger>
          {traits.map((trait, index) => (
            <LedgerRow
              key={index}
              curse={trait.label === CURSE_LABEL}
              label={
                <TextField
                  hideLabel
                  label={`Property ${index + 1} type`}
                  value={trait.label}
                  maxLength={STONE_LIMITS.traitLabel}
                  onChange={(event) => update(index, { label: event.target.value })}
                />
              }
            >
              <div className={styles.traitValue}>
                <TextField
                  hideLabel
                  label={`Property ${index + 1} description (optional)`}
                  placeholder="Optional description"
                  value={trait.value}
                  maxLength={STONE_LIMITS.traitValue}
                  onChange={(event) => update(index, { value: event.target.value })}
                />
                <Button onClick={() => onChange(traits.filter((_, i) => i !== index))}>
                  Remove property {index + 1}
                </Button>
              </div>
            </LedgerRow>
          ))}
        </Ledger>
      )}
      <div>
        <Button
          onClick={() => onChange([...traits, { label: "", value: "" }])}
          disabled={traits.length >= STONE_LIMITS.traits}
        >
          Add a property
        </Button>
      </div>
    </div>
  );
};
