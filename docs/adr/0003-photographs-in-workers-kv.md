# Photographs live in Workers KV, not R2

R2 asks for a payment method even within its free allowance, which breaks the no-card requirement; KV's free 1 GB holds about 2,600 photographs at 0.3 MB each. The trade-offs are eventual consistency (so D1, not KV, decides what is public), 1,000 writes and 1,000 deletes a day, and a 25 MiB value limit that is irrelevant at our sizes. Keys are derived from image ids and all access goes through `worker/lib/photos.ts`, so moving to R2 later means reimplementing three functions and copying objects; `/images/<id>` URLs do not change.
