import { z } from "zod";

import { STONE_LIMITS } from "@/constants/stones";
import { type Trait } from "@/models/stones/Trait";

export const traitsSchema: z.ZodType<Trait[]> = z
  .array(
    z.object({
      label: z.string().trim().min(1).max(STONE_LIMITS.traitLabel),
      value: z.string().trim().min(1).max(STONE_LIMITS.traitValue)
    })
  )
  .max(STONE_LIMITS.traits);

export const parseTraits = (json: string): Trait[] => traitsSchema.parse(JSON.parse(json));
