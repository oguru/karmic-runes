const WEBHOOK_TIMEOUT_MS = 5000;

/**
 * Pings the admin's phone that a find is waiting, naming only the rune. Does nothing without a
 * webhook address, and a failure is logged and otherwise ignored so it never affects the find.
 */
export const notifyAdmin = async (webhookUrl: string, runeNumber: number): Promise<void> => {
  if (!webhookUrl) return;

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: `A find is waiting on rune ${runeNumber}`,
      signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS)
    });
  } catch (error) {
    console.error("Admin notification failed", error instanceof Error ? error.message : "unknown");
  }
};
