/**
 * The curator's inboxes from `CONTACT_INBOX`: one verified address, or several separated by
 * commas. Empty when none is set.
 */
export const readInboxes = (value: string): string[] =>
  value
    .split(",")
    .map((address) => address.trim())
    .filter(Boolean);
