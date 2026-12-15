import { type AdminSettings } from "./AdminSettings";

export type CountLimitKey = Extract<keyof AdminSettings, `limit${string}`>;
