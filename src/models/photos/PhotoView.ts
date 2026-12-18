/**
 * How a stored photograph is framed when it is shown: turned `turns` quarter turns clockwise,
 * magnified `zoom` times (1 or more) and centred on `x` and `y`, which are fractions (0 to 1) of
 * the frame's width and height. The photograph's own bytes are never changed.
 */
export type PhotoView = { turns: number; zoom: number; x: number; y: number };
