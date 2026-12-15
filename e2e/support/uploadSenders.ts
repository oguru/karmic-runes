import { E2E_ORIGIN } from "./e2eEnvironment";

export type UploadSender = {
  origin: string;
  fetchSite: "same-origin" | "cross-site";
  sendsCsrfToken: boolean;
};

export const ADMIN_SCREENS: UploadSender = {
  origin: E2E_ORIGIN,
  fetchSite: "same-origin",
  sendsCsrfToken: true
};

/**
 * Who else could make a request that carries the admin's session cookie. Each differs from the
 * admin's own screens in one way only, so each defence is shown to work by itself: another
 * website is given the secret and still refused for where it comes from, and a script is
 * refused for not having the secret.
 */
export const uploadSenders: Record<string, UploadSender> = {
  "a page on another website": {
    origin: "https://another-website.example",
    fetchSite: "cross-site",
    sendsCsrfToken: true
  },
  "a script that cannot read the session's secret": { ...ADMIN_SCREENS, sendsCsrfToken: false }
};

export const findUploadSender = (description: string): UploadSender => {
  const sender = uploadSenders[description];

  if (!sender) throw new Error(`Unknown upload sender "${description}"`);

  return sender;
};
