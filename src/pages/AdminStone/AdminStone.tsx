import { type CSSProperties, useState } from "react";
import { useLoaderData } from "react-router";

import { RadioGroup } from "@/components/atoms/RadioGroup/RadioGroup";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { Switch } from "@/components/atoms/Switch/Switch";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { RuneNumberSelect } from "@/components/molecules/RuneNumberSelect/RuneNumberSelect";
import { StoneSection } from "@/components/molecules/StoneSection/StoneSection";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import { PhotoManager } from "@/components/organisms/PhotoManager/PhotoManager";
import { StoneHeaderPanel } from "@/components/organisms/StoneHeaderPanel/StoneHeaderPanel";
import { ADMIN_IMAGES_PATH, ADMIN_STONES_PATH } from "@/constants/admin";
import { PROPERTIES_HEADING } from "@/constants/pageHeadings";
import { PEBBLE_ASPECTS, PEBBLE_SHAPES } from "@/constants/pebbles";
import {
  KARMIC_POWER_LIMITS,
  PORTRAIT_ASPECT,
  STONE_LIMITS,
  STONE_PORTRAIT_SIZES
} from "@/constants/stones";
import { useChosenPhoto } from "@/hooks/useChosenPhoto";
import { type AdminStoneFields } from "@/models/stones/AdminStoneFields";
import layout from "@/styles/layout.module.css";
import pebbles from "@/styles/pebbles.module.css";
import { classNames } from "@/utils/view/classNames";
import { getRunePersonality } from "@/utils/view/runePersonality";
import { formatKarmicPower } from "@/utils/view/stones";

import { AdminJourney } from "./AdminJourney";
import styles from "./AdminStone.module.css";
import { type AdminStoneLoaderData } from "./adminStoneLoader";
import { toStoneFields } from "./stoneFields";
import { StoneToolbar } from "./StoneToolbar";
import { TraitsEditor } from "./TraitsEditor";

const AUTOMATIC_SHAPE = "automatic";

type SwatchStyle = CSSProperties & { "--swatch-aspect": number };

const FRAME_SHAPE_OPTIONS = [
  { value: AUTOMATIC_SHAPE, label: "Automatic" },
  ...PEBBLE_SHAPES.map((shape) => {
    const swatchStyle: SwatchStyle = { "--swatch-aspect": PEBBLE_ASPECTS[shape] };

    return {
      value: `${shape}` as const,
      label: (
        <>
          <span
            className={classNames(styles.swatch, pebbles.pebble)}
            data-pebble={shape}
            style={swatchStyle}
            aria-hidden="true"
          />
          Shape {shape}
          {PEBBLE_ASPECTS[shape] > PORTRAIT_ASPECT && " (wide)"}
        </>
      )
    };
  })
];

/**
 * The rune's public page with every field editable in place. Edits, and a portrait chosen and
 * framed, are held here until Save or Publish; chapters and their photographs save as they are
 * changed.
 */
export const AdminStone = () => {
  const { stone, events, freeNumbers } = useLoaderData<AdminStoneLoaderData>();
  const savedFields = toStoneFields(stone);
  const savedKey = JSON.stringify([stone.id, savedFields]);
  const [loadedKey, setLoadedKey] = useState(savedKey);
  const [loadedStoneId, setLoadedStoneId] = useState(stone.id);
  const [fields, setFields] = useState(savedFields);
  const portraitDraft = useChosenPhoto();
  const [portrait] = stone.portraits;

  if (savedKey !== loadedKey) {
    setLoadedKey(savedKey);
    setFields(savedFields);
  }

  if (stone.id !== loadedStoneId) {
    setLoadedStoneId(stone.id);
    portraitDraft.choose(null);
  }

  const fieldsChanged = JSON.stringify([stone.id, fields]) !== loadedKey;
  const pebble = fields.pebble ?? getRunePersonality(fields.number ?? stone.id).pebble;

  const update = (patch: Partial<AdminStoneFields>) =>
    setFields((current) => ({ ...current, ...patch }));

  return (
    <article>
      <StoneToolbar
        stone={stone}
        fields={fields}
        fieldsChanged={fieldsChanged}
        portrait={portraitDraft}
        portraitAspect={PEBBLE_ASPECTS[pebble]}
      />
      <Switch
        label="Featured on the home page"
        checked={fields.featured}
        onChange={(event) => update({ featured: event.target.checked })}
      />
      <StoneHeaderPanel
        number={fields.number}
        heading={
          <TextField
            label="Name"
            maxLength={STONE_LIMITS.name}
            value={fields.name}
            onChange={(event) => update({ name: event.target.value })}
          />
        }
        tagline={
          <TextField
            label="Tagline"
            maxLength={STONE_LIMITS.tagline}
            value={fields.tagline}
            onChange={(event) => update({ tagline: event.target.value })}
          />
        }
        portrait={
          portrait && (
            <StonePhoto
              image={portrait}
              sizes={STONE_PORTRAIT_SIZES}
              basePath={ADMIN_IMAGES_PATH}
              pebble={pebble}
            />
          )
        }
      >
        {stone.visibility === "draft" && (
          <RuneNumberSelect
            numbers={freeNumbers}
            value={fields.number}
            onChange={(number) => update({ number })}
          />
        )}
        <TextField
          label="Painted on"
          type="date"
          value={fields.paintedOn}
          onChange={(event) => update({ paintedOn: event.target.value })}
        />
        <TextField
          label="Karmic power"
          hint={`Starting value. It is added again for every chapter after the release; now ${formatKarmicPower(stone.karmicPower)}.`}
          type="number"
          inputMode="numeric"
          min={KARMIC_POWER_LIMITS.min}
          max={KARMIC_POWER_LIMITS.max}
          step={1}
          value={fields.startingKarmicPower}
          onChange={(event) => update({ startingKarmicPower: event.target.value })}
        />
      </StoneHeaderPanel>
      <Whereabouts text={stone.whereabouts} />
      <StoneSection headingId="portrait-heading" heading="Portrait">
        <div className={layout.stack}>
          <RadioGroup
            inline
            legend="Frame shape"
            name="frame-shape"
            options={FRAME_SHAPE_OPTIONS}
            value={fields.pebble === null ? AUTOMATIC_SHAPE : `${fields.pebble}`}
            onChange={(choice) =>
              update({ pebble: PEBBLE_SHAPES.find((shape) => `${shape}` === choice) ?? null })
            }
          />
          <PhotoManager
            single
            images={stone.portraits}
            uploadPath={`${ADMIN_STONES_PATH}/${stone.id}/images`}
            frame={{ aspect: PEBBLE_ASPECTS[pebble], pebble }}
            draft={portraitDraft}
          />
          {portraitDraft.photo && <p>This photograph is used when you save or publish.</p>}
        </div>
      </StoneSection>
      <StoneSection headingId="story-heading" heading="The story">
        <TextArea
          label="Story"
          hint="Leave a blank line between paragraphs."
          rows={8}
          maxLength={STONE_LIMITS.lore}
          value={fields.lore}
          onChange={(event) => update({ lore: event.target.value })}
        />
      </StoneSection>
      <StoneSection headingId="properties-heading" heading={PROPERTIES_HEADING}>
        <TraitsEditor traits={fields.traits} onChange={(traits) => update({ traits })} />
      </StoneSection>
      <AdminJourney stoneId={stone.id} events={events} />
    </article>
  );
};
