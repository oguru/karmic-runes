import { type CountLimitKey } from "@/models/settings/CountLimitKey";
import { type HomeOrder } from "@/models/settings/HomeOrder";
import { type ModerationMode } from "@/models/settings/ModerationMode";

export const BYTES_PER_MEGABYTE = 1_000_000;
export const MAX_STORAGE_CAP_MEGABYTES = 950;
export const MAX_STORAGE_CAP_BYTES = MAX_STORAGE_CAP_MEGABYTES * BYTES_PER_MEGABYTE;
export const MAX_TRANSFORMATIONS_LIMIT = 5000;
export const STORAGE_WARNING_RATIO = 0.8;

export const MODERATION_MODES = ["manual", "auto"] as const satisfies ModerationMode[];

const MODERATION_MODE_LABELS: Record<ModerationMode, string> = {
  manual: "Hold every find for review before it appears",
  auto: "Publish finds first and review them afterwards"
};

export const MODERATION_MODE_OPTIONS = MODERATION_MODES.map((value) => ({
  value,
  label: MODERATION_MODE_LABELS[value]
}));

export const HOME_ORDERS = ["featured", "newest"] as const satisfies HomeOrder[];
export const DEFAULT_HOME_ORDER: HomeOrder = "featured";

const HOME_ORDER_LABELS: Record<HomeOrder, string> = {
  featured: "Featured runes first, then the newest",
  newest: "The newest runes"
};

export const HOME_ORDER_OPTIONS = HOME_ORDERS.map((value) => ({
  value,
  label: HOME_ORDER_LABELS[value]
}));

export const COUNT_LIMIT_FIELDS: { key: CountLimitKey; label: string; max?: number }[] = [
  { key: "limitIpHour", label: "Finds per network per hour" },
  { key: "limitIpDay", label: "Finds per network per day" },
  { key: "limitStoneDay", label: "Finds per rune per day" },
  { key: "limitGlobalDay", label: "Finds across the site per day" },
  { key: "limitPending", label: "Unreviewed finds before submissions pause" },
  {
    key: "limitTransformationsMonth",
    label: "Image transformations per month",
    max: MAX_TRANSFORMATIONS_LIMIT
  }
];
