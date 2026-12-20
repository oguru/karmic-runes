import { Link, useLoaderData } from "react-router";

import { ButtonLink } from "@/components/atoms/Button/ButtonLink";
import { Glyph } from "@/components/atoms/Glyph/Glyph";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { Ledger, LedgerRow } from "@/components/molecules/Ledger/Ledger";
import { StoneSection } from "@/components/molecules/StoneSection/StoneSection";
import { TapedNote } from "@/components/molecules/TapedNote/TapedNote";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import { StoneHeaderPanel } from "@/components/organisms/StoneHeaderPanel/StoneHeaderPanel";
import { StoneJourney } from "@/components/organisms/StoneJourney/StoneJourney";
import { CONTACT_RUNE_PARAM } from "@/constants/contact";
import { PROPERTIES_HEADING } from "@/constants/pageHeadings";
import { CONTACT_PATH } from "@/constants/site";
import { CURSE_LABEL, STONE_PORTRAIT_SIZES } from "@/constants/stones";
import typography from "@/styles/typography.module.css";
import { classNames } from "@/utils/view/classNames";
import { formatDate } from "@/utils/view/dates";
import { getRunePersonality } from "@/utils/view/runePersonality";
import { formatKarmicPower, getStoneTitle } from "@/utils/view/stones";

import { ReportChapter } from "./ReportChapter";
import { ShareRune } from "./ShareRune";
import styles from "./Stone.module.css";
import { type StoneLoaderData } from "./stoneLoader";

export const Stone = () => {
  const { stone, events } = useLoaderData<StoneLoaderData>();
  const [portrait] = stone.portraits;
  const describedTraits = stone.traits.filter(({ value }) => value);
  const labelOnlyTraits = stone.traits.filter(({ value }) => !value);

  return (
    <article>
      <StoneHeaderPanel
        number={stone.id}
        floating
        heading={<h1>{getStoneTitle(stone)}</h1>}
        tagline={stone.tagline}
        portrait={
          portrait && (
            <StonePhoto
              image={portrait}
              sizes={STONE_PORTRAIT_SIZES}
              pebble={getRunePersonality(stone.id, stone.pebble).pebble}
              priority
              morph
            />
          )
        }
      >
        <p className={styles.detail}>
          <Glyph name="sparkle" />
          Karmic power {formatKarmicPower(stone.karmicPower)}
        </p>
        {stone.paintedOn && (
          <p className={styles.detail}>
            <Glyph name="paintbrush" />
            Painted on {formatDate(new Date(stone.paintedOn))}
          </p>
        )}
      </StoneHeaderPanel>
      <div className={styles.page}>
        {stone.visibility === "archived" && (
          <p className={styles.retired}>
            <Glyph name="moon" />
            This rune has retired. Its story stays here, but it no longer takes new finds.
          </p>
        )}
        <div className={styles.lead}>
          <Whereabouts text={stone.whereabouts} />
          {stone.visibility === "published" && (
            <p className={styles.foundBar}>
              <ButtonLink to={`/${stone.id}/found`}>
                <Glyph name="camera" />I found this rune
              </ButtonLink>
            </p>
          )}
        </div>
        <div className={styles.spread}>
          {stone.lore && (
            <StoneSection headingId="story-heading" heading="The story">
              {stone.lore.split("\n\n").map((paragraph, index) => (
                <p key={index} className={styles.lore}>
                  {paragraph}
                </p>
              ))}
            </StoneSection>
          )}
          {stone.traits.length > 0 && (
            <StoneSection headingId="properties-heading" heading={PROPERTIES_HEADING}>
              <TapedNote>
                {describedTraits.length > 0 && (
                  <Ledger readOnly>
                    {describedTraits.map(({ label, value }, index) => (
                      <LedgerRow key={index} label={label} curse={label === CURSE_LABEL}>
                        {value}
                      </LedgerRow>
                    ))}
                  </Ledger>
                )}
                {labelOnlyTraits.length > 0 && (
                  <ul
                    className={classNames(
                      styles.labelOnly,
                      describedTraits.length > 0 && styles.ruled
                    )}
                  >
                    {labelOnlyTraits.map(({ label }, index) => (
                      <li key={index} className={label === CURSE_LABEL ? styles.curse : undefined}>
                        <Glyph name="star" />
                        {label}
                      </li>
                    ))}
                  </ul>
                )}
              </TapedNote>
            </StoneSection>
          )}
        </div>
        <StoneJourney
          eventsPath={`/api/stones/${stone.id}/events`}
          firstPage={events}
          renderActions={(chapter) =>
            chapter.images.length > 0 && <ReportChapter chapter={chapter} />
          }
        />
        <ShareRune title={getStoneTitle(stone)} />
        <p className={classNames(styles.contact, typography.hand)}>
          Something to tell me about this rune?{" "}
          <Link
            to={{ pathname: `/${CONTACT_PATH}`, search: `?${CONTACT_RUNE_PARAM}=${stone.id}` }}
            viewTransition
          >
            Send me a little note
          </Link>
        </p>
      </div>
    </article>
  );
};
