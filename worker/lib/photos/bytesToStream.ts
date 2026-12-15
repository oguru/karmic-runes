export const bytesToStream = (bytes: Uint8Array<ArrayBuffer>) => new Blob([bytes]).stream();
