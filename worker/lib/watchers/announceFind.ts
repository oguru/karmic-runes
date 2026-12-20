import { sendMailBatch } from "../mail/sendMail";
import { getPublicStone } from "../publicQueries";
import { composeWatcherEmail } from "./composeWatcherEmail";
import { listWatchersExcept, watchAsFinder } from "./watcherRecords";

type AnnouncementEnv = Pick<Env, "DB" | "RESEND_API_KEY" | "PUBLIC_ORIGIN">;

type ApprovedFind = {
  stone_id: number;
  stone_number: number;
  place: string | null;
  notify_email: string | null;
};

const readApprovedFind = (db: D1Database, eventId: number) =>
  db
    .prepare(
      `SELECT e.stone_id, s.number AS stone_number, e.place, e.notify_email
       FROM events e JOIN stones s ON s.id = e.stone_id
       WHERE e.id = ? AND e.type = 'found' AND e.status = 'approved'`
    )
    .bind(eventId)
    .first<ApprovedFind>();

/**
 * Does what an approved find sets in motion for the people who asked to hear about runes: the
 * finder's own address, if they left one, becomes a watcher of the rune (they are not told about
 * their own find), and every other watcher of it is emailed. Nothing is sent for a find that is
 * not approved, so a hidden find never reaches anyone's inbox. A failure is logged and otherwise
 * ignored so it never affects the find or its approval.
 */
export const announceFind = async (env: AnnouncementEnv, eventId: number): Promise<void> => {
  try {
    const find = await readApprovedFind(env.DB, eventId);

    if (!find) return;

    const watchers = await listWatchersExcept(env.DB, find.stone_id, find.notify_email);

    if (find.notify_email) {
      await watchAsFinder(env.DB, {
        eventId,
        stoneId: find.stone_id,
        email: find.notify_email
      });
    }

    if (watchers.length === 0) return;

    const stone = await getPublicStone(env.DB, find.stone_number);

    if (!stone) return;

    const result = await sendMailBatch(
      env,
      watchers.map((watcher) =>
        composeWatcherEmail({ stone, place: find.place, watcher, origin: env.PUBLIC_ORIGIN })
      )
    );

    if (result === "not_configured") console.warn("Watcher emails not sent: no mail key is set");
  } catch (error) {
    console.error("Watcher emails failed", error instanceof Error ? error.message : "unknown");
  }
};
