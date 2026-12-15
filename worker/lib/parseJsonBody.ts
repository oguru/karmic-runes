import { type z } from "zod";

/**
 * Validates a JSON request body against a schema. A body that is not JSON fails the same way as
 * one that does not match.
 */
export const parseJsonBody = async <Schema extends z.ZodType>(request: Request, schema: Schema) =>
  schema.safeParse(await request.json().catch(() => null));
