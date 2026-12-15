/**
 * A random URL-safe token of the given number of random bytes, from Web Crypto so it runs
 * unchanged in the Worker and in Node.
 */
export const createRandomToken = (byteLength: number): string => {
  const randomBytes = crypto.getRandomValues(new Uint8Array(byteLength));

  return btoa(String.fromCharCode(...randomBytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
};
