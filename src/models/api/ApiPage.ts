/**
 * A page of results as sent over the API. `next` is the opaque value to pass back as `before`.
 */
export type ApiPage<Item> = { items: Item[]; next: string | null };
