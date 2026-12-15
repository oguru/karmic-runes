import { type PublicStone } from "@/models/stones/PublicStone";
import { type PublishRequirement } from "@/models/stones/PublishRequirement";
import { type StoneVisibility } from "@/models/stones/StoneVisibility";

export type AdminStone = Omit<PublicStone, "visibility"> & {
  visibility: StoneVisibility;
  number: number | null;
  missingForPublishing: PublishRequirement[];
};
