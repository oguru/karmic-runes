import { type ReactNode } from "react";

import { type PhotoFrame } from "@/models/photos/PhotoFrame";
import { type ChosenPhoto } from "@/utils/photos/ChosenPhoto";

import { PhotoChooser } from "./PhotoChooser";
import { PhotoCropper } from "./PhotoCropper";

type PhotoDraftPickerProps = {
  draft: ChosenPhoto;
  disabled?: boolean;
  frame?: PhotoFrame;
  children?: ReactNode;
};

/**
 * Takes or chooses a photograph into `draft` and lets the person frame it (drag or pinch, zoom,
 * move). Nothing is sent from here: whoever owns `draft` sends it, cropped to what was chosen. A
 * `frame` fixes the crop's proportions and shows its outline over the photograph, and `children`
 * are extra buttons beside the framing buttons.
 */
export const PhotoDraftPicker = ({
  draft: { photo, setCrop, choose },
  disabled = false,
  frame,
  children
}: PhotoDraftPickerProps) => {
  if (!photo) return <PhotoChooser disabled={disabled} onChoose={choose} />;

  return (
    <PhotoCropper
      photo={photo}
      busy={disabled}
      frame={frame}
      onCropChange={setCrop}
      onCancel={() => choose(null)}
    >
      {children}
    </PhotoCropper>
  );
};
