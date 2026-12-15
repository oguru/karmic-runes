import { useState } from "react";
import { useLoaderData } from "react-router";

import { Select } from "@/components/atoms/Select/Select";
import { StonePhoto } from "@/components/atoms/StonePhoto/StonePhoto";
import { Switch } from "@/components/atoms/Switch/Switch";
import { TextArea } from "@/components/atoms/TextArea/TextArea";
import { TextField } from "@/components/atoms/TextField/TextField";
import { StoneSection } from "@/components/molecules/StoneSection/StoneSection";
import { Whereabouts } from "@/components/molecules/Whereabouts/Whereabouts";
import { PhotoManager } from "@/components/organisms/PhotoManager/PhotoManager";
import { StoneHeaderPanel } from "@/components/organisms/StoneHeaderPanel/StoneHeaderPanel";
import { ADMIN_IMAGES_PATH, ADMIN_STONES_PATH } from "@/constants/admin";
import { PROPERTIES_HEADING } from "@/constants/pageHeadings";
import { ELEMENTS, RARITIES, STONE_LIMITS, STONE_PORTRAIT_SIZES } from "@/constants/stones";
import { type AdminStoneFields } from "@/models/stones/AdminStoneFields";
import { capitalise } from "@/utils/view/text";

import { AdminJourney } from "./AdminJourney";
import { type AdminStoneLoaderData } from "./adminStoneLoader";
import { toStoneFields } from "./stoneFields";
import { StoneToolbar } from "./StoneToolbar";
import { TraitsEditor } from "./TraitsEditor";

const toOptions = (values: readonly string[]) =>
  values.map((value) => ({ value, label: capitalise(value) }));

const ELEMENT_OPTIONS = toOptions(ELEMENTS);
const RARITY_OPTIONS = toOptions(RARITIES);

/**
 * The rune's public page with every field editable in place. Edits are held here until Save;
 * photographs and chapters save as they are changed.
 */
export const AdminStone = () => {
  const { stone, events } = useLoaderData<AdminStoneLoaderData>();
  const savedFields = toStoneFields(stone);
  const savedKey = JSON.stringify([stone.id, savedFields]);
  const [loadedKey, setLoadedKey] = useState(savedKey);
  const [fields, setFields] = useState(savedFields);
  const [portrait] = stone.portraits;

  if (savedKey !== loadedKey) {
    setLoadedKey(savedKey);
    setFields(savedFields);
  }

  const dirty = JSON.stringify([stone.id, fields]) !== loadedKey;

  const update = (patch: Partial<AdminStoneFields>) =>
    setFields((current) => ({ ...current, ...patch }));

  return (
    <article>
      <StoneToolbar stone={stone} fields={fields} dirty={dirty} />
      <Switch
        label="Featured on the home page"
        checked={fields.featured}
        onChange={(event) => update({ featured: event.target.checked })}
      />
      <StoneHeaderPanel
        number={stone.number}
        element={fields.element || null}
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
              shape="niche"
              rarity={fields.rarity || null}
              basePath={ADMIN_IMAGES_PATH}
            />
          )
        }
        badges={
          <>
            <Select
              label="Element"
              emptyLabel="No element"
              options={ELEMENT_OPTIONS}
              value={fields.element}
              onChange={(event) => update({ element: event.target.value })}
            />
            <Select
              label="Rarity"
              emptyLabel="No rarity"
              options={RARITY_OPTIONS}
              value={fields.rarity}
              onChange={(event) => update({ rarity: event.target.value })}
            />
          </>
        }
      >
        <TextField
          label="Painted on"
          type="date"
          value={fields.paintedOn}
          onChange={(event) => update({ paintedOn: event.target.value })}
        />
      </StoneHeaderPanel>
      <Whereabouts text={stone.whereabouts} />
      <StoneSection headingId="portraits-heading" heading="Portraits">
        <PhotoManager
          images={stone.portraits}
          uploadPath={`${ADMIN_STONES_PATH}/${stone.id}/images`}
          addLabel="Add a portrait"
        />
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
