import {
  BYTES_PER_MEGABYTE,
  COUNT_LIMIT_FIELDS,
  MAX_STORAGE_CAP_BYTES
} from "@/constants/settings";
import { type AdminSettings } from "@/models/settings/AdminSettings";
import { type SettingsFields } from "@/models/settings/SettingsFields";

const isBlank = (text: string) => text.trim() === "";

const isCount = (text: string, max = Number.MAX_SAFE_INTEGER) => {
  const value = Number(text);

  return !isBlank(text) && Number.isInteger(value) && value >= 0 && value <= max;
};

const toBytes = (megabytes: string) => Math.round(Number(megabytes) * BYTES_PER_MEGABYTE);

const isStorageCap = (megabytes: string) =>
  !isBlank(megabytes) && toBytes(megabytes) >= 0 && toBytes(megabytes) <= MAX_STORAGE_CAP_BYTES;

export const toSettingsFields = (settings: AdminSettings): SettingsFields => ({
  submissionsEnabled: settings.submissionsEnabled,
  moderationMode: settings.moderationMode,
  homeOrder: settings.homeOrder,
  limitIpHour: String(settings.limitIpHour),
  limitIpDay: String(settings.limitIpDay),
  limitStoneDay: String(settings.limitStoneDay),
  limitGlobalDay: String(settings.limitGlobalDay),
  limitPending: String(settings.limitPending),
  limitTransformationsMonth: String(settings.limitTransformationsMonth),
  storageCapMegabytes: String(settings.storageCapBytes / BYTES_PER_MEGABYTE)
});

/**
 * The settings to send for what is typed, or `null` while any value is blank, fractional,
 * negative or over its maximum.
 */
export const parseSettingsFields = (fields: SettingsFields): AdminSettings | null => {
  const isValid =
    COUNT_LIMIT_FIELDS.every(({ key, max }) => isCount(fields[key], max)) &&
    isStorageCap(fields.storageCapMegabytes);

  if (!isValid) return null;

  return {
    submissionsEnabled: fields.submissionsEnabled,
    moderationMode: fields.moderationMode,
    homeOrder: fields.homeOrder,
    limitIpHour: Number(fields.limitIpHour),
    limitIpDay: Number(fields.limitIpDay),
    limitStoneDay: Number(fields.limitStoneDay),
    limitGlobalDay: Number(fields.limitGlobalDay),
    limitPending: Number(fields.limitPending),
    limitTransformationsMonth: Number(fields.limitTransformationsMonth),
    storageCapBytes: toBytes(fields.storageCapMegabytes)
  };
};
