import { type HomeOrder } from "./HomeOrder";
import { type ModerationMode } from "./ModerationMode";

export type AdminSettings = {
  submissionsEnabled: boolean;
  moderationMode: ModerationMode;
  homeOrder: HomeOrder;
  limitIpHour: number;
  limitIpDay: number;
  limitStoneDay: number;
  limitGlobalDay: number;
  limitPending: number;
  limitTransformationsMonth: number;
  storageCapBytes: number;
};
