import { type CountLimitKey } from "./CountLimitKey";
import { type HomeOrder } from "./HomeOrder";
import { type ModerationMode } from "./ModerationMode";

export type SettingsFields = {
  submissionsEnabled: boolean;
  moderationMode: ModerationMode;
  homeOrder: HomeOrder;
  storageCapMegabytes: string;
} & Record<CountLimitKey, string>;
