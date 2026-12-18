import { type PointerEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { Button } from "@/components/atoms/Button/Button";
import { Field } from "@/components/atoms/Field/Field";
import { CROP_PREVIEW_LONG_EDGE } from "@/constants/uploads";
import { type PhotoCrop } from "@/models/photos/PhotoCrop";
import { type PhotoFrame } from "@/models/photos/PhotoFrame";
import layout from "@/styles/layout.module.css";
import pebbles from "@/styles/pebbles.module.css";
import {
  clampCrop,
  getCropAspect,
  getInitialCrop,
  getMaxZoom,
  getPosition,
  getRegion,
  getTurnedSize,
  panCrop,
  turnCrop,
  zoomCrop
} from "@/utils/photos/cropGeometry";
import { type DecodedPhoto } from "@/utils/photos/DecodedPhoto";
import { drawCrop } from "@/utils/photos/drawCrop";
import { classNames } from "@/utils/view/classNames";

import styles from "./PhotoCropper.module.css";

type PhotoCropperProps = {
  photo: DecodedPhoto;
  busy: boolean;
  frame?: PhotoFrame;
  initialCrop?: PhotoCrop;
  cancelLabel?: string;
  onCropChange?: (crop: PhotoCrop) => void;
  onCancel: () => void;
  children?: ReactNode;
};

type Point = { x: number; y: number };
type Gesture = Point & { distance: number | null };

type CropSliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
};

const SLIDER_STEPS = 100;

const CropSlider = ({ label, value, min, max, disabled, onChange }: CropSliderProps) => (
  <Field label={label}>
    {({ id, "aria-describedby": describedBy }) => (
      <input
        id={id}
        aria-describedby={describedBy}
        className={styles.slider}
        type="range"
        min={min}
        max={max}
        step={(max - min) / SLIDER_STEPS}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
    )}
  </Field>
);

const measureGesture = (pointers: Map<number, Point>): Gesture | null => {
  const points = [...pointers.values()];
  const [first, second] = points;

  if (!first) return null;

  return {
    x: points.reduce((total, point) => total + point.x, 0) / points.length,
    y: points.reduce((total, point) => total + point.y, 0) / points.length,
    distance: second ? Math.hypot(first.x - second.x, first.y - second.y) : null
  };
};

/**
 * Lets the person choose which part of a photograph is kept: drag to move it, pinch or use the
 * slider to zoom, and rotate it a quarter turn at a time. The sliders do the same without a
 * pointer. Nothing is sent from here. The chosen crop, turns included, goes to `onCropChange` as it
 * changes, starting with the opening one. Keep `onCropChange` stable. With a `frame` the crop takes
 * the frame's proportions and its outline is drawn over the photograph, so what falls outside it is
 * plainly the part that will be cut off. It opens on `initialCrop`, or on the whole frame. The
 * cancel button says `cancelLabel` and `children` are extra buttons shown beside it.
 */
export const PhotoCropper = ({
  photo,
  busy,
  frame,
  initialCrop,
  cancelLabel = "Choose another",
  onCropChange,
  onCancel,
  children
}: PhotoCropperProps) => {
  const [crop, setCrop] = useState(
    () => initialCrop ?? getInitialCrop(photo, getCropAspect(photo, frame?.aspect))
  );
  const turned = getTurnedSize(photo, crop.turns);
  const aspect = getCropAspect(turned, frame?.aspect);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const region = getRegion(turned, aspect, crop.zoom);
  const maxZoom = getMaxZoom(turned, aspect);
  const positionX = getPosition(crop.x, turned.width, region.width);
  const positionY = getPosition(crop.y, turned.height, region.height);
  const previewWidth = Math.round(CROP_PREVIEW_LONG_EDGE * Math.min(1, aspect));
  const previewHeight = Math.round(CROP_PREVIEW_LONG_EDGE / Math.max(1, aspect));

  useEffect(() => {
    onCropChange?.(crop);
  }, [crop, onCropChange]);

  useEffect(() => {
    const context = canvas.current?.getContext("2d");

    if (!context) return;

    drawCrop(context, photo, crop, region, { width: previewWidth, height: previewHeight });
  }, [photo, crop, region, previewWidth, previewHeight]);

  const trackPointer = (event: PointerEvent<HTMLCanvasElement>) =>
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    trackPointer(event);
    gesture.current = measureGesture(pointers.current);
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const previous = gesture.current;

    if (!pointers.current.has(event.pointerId) || !previous) return;

    trackPointer(event);

    const next = measureGesture(pointers.current);

    if (!next) return;

    gesture.current = next;

    const frameWidth = event.currentTarget.getBoundingClientRect().width;
    const zoomRatio = next.distance && previous.distance ? next.distance / previous.distance : 1;

    setCrop((current) => {
      const zoomed = zoomCrop(turned, aspect, current, current.zoom * zoomRatio);
      const photoPixelsPerScreenPixel = getRegion(turned, aspect, zoomed.zoom).width / frameWidth;

      return panCrop(
        turned,
        aspect,
        zoomed,
        (previous.x - next.x) * photoPixelsPerScreenPixel,
        (previous.y - next.y) * photoPixelsPerScreenPixel
      );
    });
  };

  const handlePointerEnd = (event: PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(event.pointerId);
    gesture.current = measureGesture(pointers.current);
  };

  const moveTo = (axis: "x" | "y", position: number) => {
    const slack = axis === "x" ? turned.width - region.width : turned.height - region.height;

    setCrop(clampCrop(turned, aspect, { ...crop, [axis]: position * slack }));
  };

  return (
    <div className={layout.stack}>
      <p className={styles.hint}>
        Drag the photograph to move it. Pinch or use the slider to zoom. Rotate it if it is
        sideways.
        {frame && " Anything outside the outline is cut off."}
      </p>
      <div className={styles.frame}>
        <canvas
          ref={canvas}
          className={styles.canvas}
          width={previewWidth}
          height={previewHeight}
          role="img"
          aria-label="The part of the photograph that will be used"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
        />
        {frame && (
          <div
            className={classNames(styles.outline, pebbles.pebble)}
            data-pebble={frame.pebble}
            aria-hidden="true"
          />
        )}
      </div>
      <CropSlider
        label="Zoom"
        value={crop.zoom}
        min={1}
        max={Math.max(maxZoom, 1.01)}
        disabled={busy || maxZoom <= 1}
        onChange={(zoom) => setCrop(zoomCrop(turned, aspect, crop, zoom))}
      />
      {positionX !== null && (
        <CropSlider
          label="Move left or right"
          value={positionX}
          min={0}
          max={1}
          disabled={busy}
          onChange={(position) => moveTo("x", position)}
        />
      )}
      {positionY !== null && (
        <CropSlider
          label="Move up or down"
          value={positionY}
          min={0}
          max={1}
          disabled={busy}
          onChange={(position) => moveTo("y", position)}
        />
      )}
      <div className={layout.actions}>
        {children}
        <Button onClick={() => setCrop(turnCrop(photo, frame?.aspect, crop))} disabled={busy}>
          Rotate
        </Button>
        <Button onClick={onCancel} disabled={busy}>
          {cancelLabel}
        </Button>
      </div>
    </div>
  );
};
