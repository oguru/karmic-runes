import { z } from "zod";

import { type Trait } from "@/models/stones/Trait";

const traitsSchema: z.ZodType<Trait[]> = z
  .array(z.object({ label: z.string().max(24), value: z.string().max(80) }))
  .max(8);

export const parseTraits = (json: string): Trait[] => traitsSchema.parse(JSON.parse(json));
