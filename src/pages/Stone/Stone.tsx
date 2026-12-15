import { useLoaderData } from "react-router";

import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { TraitBadge } from "@/components/atoms/TraitBadge/TraitBadge";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import { PROPERTIES_HEADING } from "@/constants/pageHeadings";
import { classNames } from "@/utils/view/classNames";
import { formatDate } from "@/utils/view/dates";
import { getStoneTitle } from "@/utils/view/stones";
import { capitalise } from "@/utils/view/text";

import { ShareRune } from "./ShareRune";
import styles from "./Stone.module.css";
import { StoneJourney } from "./StoneJourney";
import { type StoneLoaderData } from "./stoneLoader";

const CURSE_LABEL = "Curse";

export const Stone = () => {
  const { stone, events } = useLoaderData<StoneLoaderData>();
  const [portrait] = stone.portraits;
  const properties = [
    ...(stone.element ? [{ label: "Element", value: capitalise(stone.element) }] : []),
    ...(stone.rarity ? [{ label: "Rarity", value: capitalise(stone.rarity) }] : []),
    ...stone.traits
  ];

  return (
    <article>
      <header
        className={classNames(styles.header, stone.element && styles[`glow-${stone.element}`])}
      >
        <p className={styles.seal}>No. {stone.id}</p>
        <h1>{getStoneTitle(stone)}</h1>
        {stone.tagline && <p className={styles.tagline}>{stone.tagline}</p>}
        {portrait && (
          <div className={styles.portrait}>
            <StonePhoto
              image={portrait}
              sizes="(min-width: 48rem) 24rem, 80vw"
              shape="niche"
              rarity={stone.rarity}
              priority
            />
          </div>
        )}
        <p className={styles.badges}>
          {stone.element && <TraitBadge type="element" value={stone.element} />}
          {stone.rarity && <TraitBadge type="rarity" value={stone.rarity} />}
        </p>
        {stone.paintedOn && <p>Painted on {formatDate(new Date(stone.paintedOn))}</p>}
      </header>
      {stone.visibility === "archived" && (
        <p className={styles.retired}>
          This rune has retired. Its story stays here, but it no longer takes new finds.
        </p>
      )}
      <Whereabouts text={stone.whereabouts} />
      {stone.lore && (
        <section className={styles.section} aria-labelledby="story-heading">
          <h2 id="story-heading">The story</h2>
          {stone.lore.split("\n\n").map((paragraph, index) => (
            <p key={index} className={styles.lore}>
              {paragraph}
            </p>
          ))}
        </section>
      )}
      {properties.length > 0 && (
        <section className={styles.section} aria-labelledby="properties-heading">
          <h2 id="properties-heading">{PROPERTIES_HEADING}</h2>
          <dl className={styles.ledger}>
            {properties.map(({ label, value }, index) => (
              <div
                key={index}
                className={classNames(styles.row, label === CURSE_LABEL && styles.curse)}
              >
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <StoneJourney key={stone.id} stoneId={stone.id} firstPage={events} />
      <ShareRune title={getStoneTitle(stone)} />
    </article>
  );
};
