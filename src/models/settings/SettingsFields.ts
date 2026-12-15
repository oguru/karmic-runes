import { type CountLimitKey } from "./CountLimitKey";
import { type ModerationMode } from "./ModerationMode";

export type SettingsFields = {
  submissionsEnabled: boolean;
  moderationMode: ModerationMode;
  storageCapMegabytes: string;
} & Record<CountLimitKey, string>;
