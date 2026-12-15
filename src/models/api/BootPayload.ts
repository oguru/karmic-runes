import { type BootData } from "@/models/api/BootData";

/**
 * The inlined script's content. `path` is the address `data` was rendered for, so it is only ever
 * used for that address.
 */
export type BootPayload = { path: string; data: BootData };
