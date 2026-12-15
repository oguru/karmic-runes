# Rune numbers are sequential integers and are never reused

Each rune's public address is its number (`/8`), issued by SQLite `AUTOINCREMENT` and never issued twice, even after a delete. We chose this over zero-padded or random short codes because it gives the shortest URL, the smallest QR code and a collectible "No. 8" feel; guessability does not matter because everything on a published page is public and drafts answer 404. Printed codes are permanent, so published runes are archived rather than deleted.
