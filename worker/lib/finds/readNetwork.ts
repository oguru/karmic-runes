import { toHex } from "@/utils/crypto/toHex";

const HASH_BYTES = 16;
const IPV6_GROUPS = 8;
const IPV6_PREFIX_GROUPS = 4;
const IPV6_GROUP_DIGITS = 4;
const IPV4_MAPPED_IPV6 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i;
const UNKNOWN_NETWORK = "unknown";

const expandIpv6 = (address: string) => {
  const [head = "", tail = ""] = address.split("::");
  const headGroups = head ? head.split(":") : [];
  const tailGroups = tail ? tail.split(":") : [];
  const missing = Math.max(IPV6_GROUPS - headGroups.length - tailGroups.length, 0);

  return [...headGroups, ...Array<string>(missing).fill("0"), ...tailGroups];
};

/**
 * What identifies a network for limiting: an IPv4 address whole, an IPv6 address as its /64
 * prefix so a household cannot dodge a limit by rotating addresses.
 */
const toNetworkPrefix = (address: string) => {
  const mapped = IPV4_MAPPED_IPV6.exec(address);

  if (mapped?.[1]) return mapped[1];

  if (!address.includes(":")) return address;

  return expandIpv6(address)
    .slice(0, IPV6_PREFIX_GROUPS)
    .map((group) => group.padStart(IPV6_GROUP_DIGITS, "0").toLowerCase())
    .join(":");
};

const hashNetwork = async (network: string, secret: string) => {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, encoder.encode(network)));

  return toHex(mac.slice(0, HASH_BYTES));
};

/**
 * The visitor's network from `CF-Connecting-IP`: `address` for Turnstile and `hash`, a keyed hash
 * that is the only form ever stored. A request without the header (local development) shares
 * one network, which limits more strictly rather than less.
 */
export const readNetwork = async (request: Request, secret: string) => {
  const address = request.headers.get("CF-Connecting-IP");

  return {
    address,
    hash: await hashNetwork(address ? toNetworkPrefix(address) : UNKNOWN_NETWORK, secret)
  };
};
