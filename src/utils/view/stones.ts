import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";

export const describeRuneNumber = (id: number) => `Rune No. ${id}`;

export const getStoneTitle = ({ id, name }: Pick<PublicStoneSummary, "id" | "name">) =>
  name ?? describeRuneNumber(id);
