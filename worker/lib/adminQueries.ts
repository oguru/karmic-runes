export const stoneExists = async (db: D1Database, id: number): Promise<boolean> =>
  (await db.prepare("SELECT 1 AS found FROM stones WHERE id = ?").bind(id).first()) !== null;
