import { useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { RadioGroup } from "@/components/atoms/RadioGroup/RadioGroup";
import { Switch } from "@/components/atoms/Switch/Switch";
import { TextField } from "@/components/atoms/TextField/TextField";
import { ADMIN_SETTINGS_PATH } from "@/constants/admin";
import { SETTINGS_HEADING } from "@/constants/pageHeadings";
import {
  COUNT_LIMIT_FIELDS,
  HOME_ORDER_OPTIONS,
  MAX_STORAGE_CAP_MEGABYTES,
  MODERATION_MODE_OPTIONS
} from "@/constants/settings";
import { useAdminAction } from "@/hooks/useAdminAction";
import { type AdminSettings } from "@/models/settings/AdminSettings";
import { type SettingsFields } from "@/models/settings/SettingsFields";
import layout from "@/styles/layout.module.css";

import { parseSettingsFields, toSettingsFields } from "./settingsFields";

type SettingsFormProps = { settings: AdminSettings };

/**
 * The switches and limits held until Save. Saving reloads the page, so the form restarts from what
 * is now stored.
 */
export const SettingsForm = ({ settings }: SettingsFormProps) => {
  const { run, busy, error } = useAdminAction();
  const savedFields = toSettingsFields(settings);
  const savedKey = JSON.stringify(savedFields);
  const [loadedKey, setLoadedKey] = useState(savedKey);
  const [fields, setFields] = useState(savedFields);

  if (savedKey !== loadedKey) {
    setLoadedKey(savedKey);
    setFields(savedFields);
  }

  const dirty = JSON.stringify(fields) !== loadedKey;
  const update = (patch: Partial<SettingsFields>) =>
    setFields((current) => ({ ...current, ...patch }));
  const settingsToSave = parseSettingsFields(fields);
  const save = () => {
    if (settingsToSave) run(ADMIN_SETTINGS_PATH, { method: "PUT", body: settingsToSave });
  };

  return (
    <section className={layout.stack} aria-labelledby="settings-heading">
      <h2 id="settings-heading">{SETTINGS_HEADING}</h2>
      <Switch
        label="Accept finds"
        checked={fields.submissionsEnabled}
        onChange={(event) => update({ submissionsEnabled: event.target.checked })}
      />
      <RadioGroup
        legend="Moderation"
        name="moderation-mode"
        options={MODERATION_MODE_OPTIONS}
        value={fields.moderationMode}
        onChange={(moderationMode) => update({ moderationMode })}
      />
      <RadioGroup
        legend="First three runes on the home page"
        name="home-order"
        options={HOME_ORDER_OPTIONS}
        value={fields.homeOrder}
        onChange={(homeOrder) => update({ homeOrder })}
      />
      {COUNT_LIMIT_FIELDS.map(({ key, label, max }) => (
        <TextField
          key={key}
          label={label}
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          step={1}
          value={fields[key]}
          onChange={(event) => update({ [key]: event.target.value })}
        />
      ))}
      <TextField
        label="Storage cap in MB"
        hint={`Finds pause when it is full. At most ${MAX_STORAGE_CAP_MEGABYTES} MB.`}
        type="number"
        inputMode="decimal"
        min={0}
        max={MAX_STORAGE_CAP_MEGABYTES}
        step="any"
        value={fields.storageCapMegabytes}
        onChange={(event) => update({ storageCapMegabytes: event.target.value })}
      />
      <div className={layout.actions}>
        <Button onClick={save} disabled={busy || !dirty || !settingsToSave}>
          Save settings
        </Button>
        {dirty && <p>Unsaved changes</p>}
      </div>
      {error && <p role="alert">{error}</p>}
    </section>
  );
};
