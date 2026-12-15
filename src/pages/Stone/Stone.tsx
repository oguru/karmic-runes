import { Link, useLoaderData } from "react-router";

import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { TraitBadge } from "@/components/atoms/TraitBadge/TraitBadge";
import { Ledger, LedgerRow } from "@/components/molecules/Ledger/Ledger";
import { StoneSection } from "@/components/molecules/StoneSection/StoneSection";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import { StoneHeaderPanel } from "@/components/organisms/StoneHeaderPanel/StoneHeaderPanel";
import { StoneJourney } from "@/components/organisms/StoneJourney/StoneJourney";
import { PROPERTIES_HEADING } from "@/constants/pageHeadings";
import { CURSE_LABEL, STONE_PORTRAIT_SIZES } from "@/constants/stones";
import { formatDate } from "@/utils/view/dates";
import { getStoneTitle } from "@/utils/view/stones";
import { capitalise } from "@/utils/view/text";

import { ReportChapter } from "./ReportChapter";
import { ShareRune } from "./ShareRune";
import styles from "./Stone.module.css";
import { type StoneLoaderData } from "./stoneLoader";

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
      <StoneHeaderPanel
        number={stone.id}
        element={stone.element}
        floating
        heading={<h1>{getStoneTitle(stone)}</h1>}
        tagline={stone.tagline}
        portrait={
          portrait && (
            <StonePhoto
              image={portrait}
              sizes={STONE_PORTRAIT_SIZES}
              shape="niche"
              rarity={stone.rarity}
              priority
            />
          )
        }
        badges={
          <>
            {stone.element && <TraitBadge type="element" value={stone.element} />}
            {stone.rarity && <TraitBadge type="rarity" value={stone.rarity} />}
          </>
        }
      >
        {stone.paintedOn && <p>Painted on {formatDate(new Date(stone.paintedOn))}</p>}
      </StoneHeaderPanel>
      {stone.visibility === "archived" && (
        <p className={styles.retired}>
          This rune has retired. Its story stays here, but it no longer takes new finds.
        </p>
      )}
      <Whereabouts text={stone.whereabouts} />
      {stone.visibility === "published" && (
        <p className={styles.foundBar}>
          <Link className={styles.foundLink} to={`/${stone.id}/found`}>
            I found this rune
          </Link>
        </p>
      )}
      {stone.lore && (
        <StoneSection headingId="story-heading" heading="The story">
          {stone.lore.split("\n\n").map((paragraph, index) => (
            <p key={index} className={styles.lore}>
              {paragraph}
            </p>
          ))}
        </StoneSection>
      )}
      {properties.length > 0 && (
        <StoneSection headingId="properties-heading" heading={PROPERTIES_HEADING}>
          <Ledger>
            {properties.map(({ label, value }, index) => (
              <LedgerRow key={index} label={label} curse={label === CURSE_LABEL}>
                {value}
              </LedgerRow>
            ))}
          </Ledger>
        </StoneSection>
      )}
      <StoneJourney
        eventsPath={`/api/stones/${stone.id}/events`}
        firstPage={events}
        renderActions={(chapter) =>
          chapter.images.length > 0 && <ReportChapter chapter={chapter} />
        }
      />
      <ShareRune title={getStoneTitle(stone)} />
    </article>
  );
};
