# Photographs are re-encoded on upload and no original is kept

Every upload is re-encoded to WebP by the Images binding (a large and a thumbnail variant), sanitised and verified, and only those bytes are stored. Keeping originals would double storage inside a 1 GB free allowance and would keep the metadata, GPS included, that we promise not to publish. The cost is that a processed photograph can never be regenerated at higher quality, so portrait originals stay with the admin. Nothing ever falls back to publishing an unvalidated original.
