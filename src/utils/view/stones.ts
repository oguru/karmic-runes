import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";

export const getStoneTitle = ({ id, name }: Pick<PublicStoneSummary, "id" | "name">) =>
  name ?? `Rune No. ${id}`;
