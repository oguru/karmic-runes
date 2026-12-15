import { ADMIN_SETTINGS_PATH, ADMIN_USAGE_PATH } from "@/constants/admin";
import { type AdminSettings } from "@/models/settings/AdminSettings";
import { type AdminUsage } from "@/models/settings/AdminUsage";
import { fetchJson } from "@/utils/api/fetchJson";

export const adminSettingsLoader = async () => {
  const [settings, usage] = await Promise.all([
    fetchJson<AdminSettings>(ADMIN_SETTINGS_PATH),
    fetchJson<AdminUsage>(ADMIN_USAGE_PATH)
  ]);

  return { settings, usage };
};
