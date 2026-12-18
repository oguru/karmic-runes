import { createMiddleware } from "hono/factory";

const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";
const KOFI_ORIGIN = "https://ko-fi.com";

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  `script-src 'self' ${TURNSTILE_ORIGIN}`,
  `frame-src ${TURNSTILE_ORIGIN} ${KOFI_ORIGIN}`,
  `connect-src 'self' ${TURNSTILE_ORIGIN}`,
  "img-src 'self' data: blob:",
  "style-src 'self'",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'"
].join("; ");

const SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "geolocation=(self), camera=(), microphone=()",
  ...(import.meta.env.DEV ? {} : { "Content-Security-Policy": CONTENT_SECURITY_POLICY })
};

/**
 * Adds the security headers to every response, keeping any a route already set (photographs
 * carry a stricter policy of their own). The policy is skipped under `vite dev`, whose hot
 * reloading relies on inline scripts and styles.
 */
export const securityHeaders = createMiddleware<{ Bindings: Env }>(async (context, next) => {
  await next();

  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (!context.res.headers.has(name)) context.res.headers.set(name, value);
  }
});
