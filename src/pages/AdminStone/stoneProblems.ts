import { KARMIC_POWER_LIMITS } from "@/constants/stones";
import { type AdminStone } from "@/models/stones/AdminStone";
import { type AdminStoneFields } from "@/models/stones/AdminStoneFields";
import { type PublishRequirement } from "@/models/stones/PublishRequirement";
import { formatKarmicPower } from "@/utils/view/stones";

/**
 * What the server would refuse in the fields as they stand now, in words for the admin. It follows
 * the server's rules for the fields that can be typed wrongly: the other fields are limited by
 * their inputs.
 */
export const getStoneFieldProblems = ({ startingKarmicPower, traits }: AdminStoneFields) => {
  const power = Number(startingKarmicPower);
  const isPowerValid =
    startingKarmicPower.trim() !== "" &&
    Number.isInteger(power) &&
    power >= KARMIC_POWER_LIMITS.min &&
    power <= KARMIC_POWER_LIMITS.max;
  const problems: string[] = [];

  if (!isPowerValid) {
    problems.push(
      `Karmic power must be a whole number from ${formatKarmicPower(KARMIC_POWER_LIMITS.min)} to ${formatKarmicPower(KARMIC_POWER_LIMITS.max)}.`
    );
  }

  if (traits.some(({ label }) => label.trim() === "")) {
    problems.push("Every property needs a type.");
  }

  return problems;
};

/**
 * What publishing still needs. The number and name are judged as set and the portrait counts once
 * one is chosen, as all three are saved with the publish; the release chapter is only what the
 * server has.
 */
export const getMissingPublishRequirements = (
  { missingForPublishing }: AdminStone,
  { number, name }: AdminStoneFields,
  hasChosenPortrait: boolean
) => {
  const missing: PublishRequirement[] = [];

  if (number === null) missing.push("number");
  if (name.trim() === "") missing.push("name");
  if (missingForPublishing.includes("portrait") && !hasChosenPortrait) missing.push("portrait");
  if (missingForPublishing.includes("release_place")) missing.push("release_place");

  return missing;
};
