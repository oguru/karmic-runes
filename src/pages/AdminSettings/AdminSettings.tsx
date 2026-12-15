import { useLoaderData } from "react-router";

import { SETTINGS_HEADING } from "@/constants/pageHeadings";

import { type adminSettingsLoader } from "./adminSettingsLoader";
import { SettingsForm } from "./SettingsForm";
import { UsagePanel } from "./UsagePanel";

export const AdminSettings = () => {
  const { settings, usage } = useLoaderData<Awaited<ReturnType<typeof adminSettingsLoader>>>();

  return (
    <>
      <h1>{SETTINGS_HEADING}</h1>
      <UsagePanel usage={usage} settings={settings} />
      <SettingsForm settings={settings} />
    </>
  );
};
