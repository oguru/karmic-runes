import { type AdminStoneSummary } from "@/models/stones/AdminStoneSummary";
import { type PublicStoneSummary } from "@/models/stones/PublicStoneSummary";

const powerFormatter = new Intl.NumberFormat("en-GB");

export const formatKarmicPower = (power: number) => powerFormatter.format(power);

export const formatRuneNumber = (runeNumber: number) => `No. ${runeNumber}`;

export const describeRuneNumber = (runeNumber: number) => `Rune ${formatRuneNumber(runeNumber)}`;

export const getStoneTitle = ({ id, name }: Pick<PublicStoneSummary, "id" | "name">) =>
  name ?? describeRuneNumber(id);

/**
 * The title of a rune in the admin screens, where a rune that was never published has no number.
 */
export const getAdminStoneTitle = ({ number, name }: Pick<AdminStoneSummary, "number" | "name">) =>
  name ?? (number === null ? "Unnamed draft" : describeRuneNumber(number));
