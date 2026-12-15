import { type ModerationMode } from "./ModerationMode";

export type AdminSettings = {
  submissionsEnabled: boolean;
  moderationMode: ModerationMode;
  limitIpHour: number;
  limitIpDay: number;
  limitStoneDay: number;
  limitGlobalDay: number;
  limitPending: number;
  limitTransformationsMonth: number;
  storageCapBytes: number;
};
