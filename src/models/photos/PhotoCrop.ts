/**
 * The part of a photograph that is kept: its zoom and the top-left corner, in pixels of the
 * photograph once it has been turned `turns` quarter turns clockwise.
 */
export type PhotoCrop = { zoom: number; x: number; y: number; turns: number };
