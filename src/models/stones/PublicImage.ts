import { type PhotoView } from "@/models/photos/PhotoView";

export type PublicImage = {
  id: string;
  alt: string | null;
  width: number;
  height: number;
  view: PhotoView;
};
