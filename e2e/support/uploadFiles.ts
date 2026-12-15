import { readFileSync } from "node:fs";

export type UploadFile = { name: string; mimeType: string; buffer: Buffer };

export const uploadFiles: Record<string, UploadFile> = {
  "a photograph with its location embedded": {
    name: "moss-whisper.jpg",
    mimeType: "image/jpeg",
    buffer: readFileSync(`${import.meta.dirname}/../fixtures/photoWithLocation.jpg`)
  },
  "a text file named like a photograph": {
    name: "moss-whisper.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("This is a note, not a photograph.")
  }
};

export const findUploadFile = (description: string): UploadFile => {
  const file = uploadFiles[description];

  if (!file) throw new Error(`Unknown upload file "${description}"`);

  return file;
};
