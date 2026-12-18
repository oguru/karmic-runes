import { type CSSProperties } from "react";

import { classNames } from "@/utils/view/classNames";

import styles from "./ConceptPhoto.module.css";
import { MockStonePhoto } from "./MockStonePhoto";
import { type MockStone } from "./mockStones";
import { type ConceptContext, type NumberConcept } from "./NumberConcept";

type ConceptPhotoProps = {
  concept: NumberConcept;
  stone: MockStone;
  context: ConceptContext;
  className?: string;
  style?: CSSProperties;
};

type ConceptPhotoStyle = CSSProperties & { "--digits": number };

/**
 * A mock rune's photograph with one concept's number label drawn under and over it. The wrapper is
 * a size container, so every label scales from the width of the photograph it belongs to, and it
 * passes the number's digit count down as `--digits` for labels that grow with the number.
 */
export const ConceptPhoto = ({ concept, stone, context, className, style }: ConceptPhotoProps) => {
  const { Behind, Label } = concept;
  const labelProps = { number: stone.number, pebble: stone.pebble, context };
  const photoStyle: ConceptPhotoStyle = { ...style, "--digits": String(stone.number).length };

  return (
    <div className={classNames(styles.photo, className)} data-context={context} style={photoStyle}>
      {Behind && (
        <div className={styles.layer}>
          <Behind {...labelProps} />
        </div>
      )}
      <MockStonePhoto art={stone.art} pebble={stone.pebble} />
      {Label && (
        <div className={styles.layer}>
          <Label {...labelProps} />
        </div>
      )}
    </div>
  );
};
