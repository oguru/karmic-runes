export const IMAGE_ID = /^[A-Za-z0-9_-]{22}$/;

export const IMAGE_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Content-Security-Policy": "default-src 'none'; sandbox",
  "Cross-Origin-Resource-Policy": "same-site"
};
