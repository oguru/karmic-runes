import { expect, type Page } from "@playwright/test";

const GOOGLE_SIGN_IN_ADDRESS = /^https:\/\/accounts\.google\.com\//;
const GOOGLE_SIGN_IN_ROUTE = "https://accounts.google.com/**";

/**
 * Goes to the admin area with Google's sign-in answered locally, so the scenario never needs the
 * network or an account. Resolves with the address the admin area was served from.
 */
export const goToAdminArea = async (page: Page) => {
  await page.route(GOOGLE_SIGN_IN_ROUTE, (route) =>
    route.fulfill({ contentType: "text/html", body: "<title>Sign in with Google</title>" })
  );
  await page.goto("/admin", { waitUntil: "commit" });

  return new URL(page.url()).pathname;
};

export const expectSignInOffered = async (page: Page) => {
  await expect(page).toHaveURL(GOOGLE_SIGN_IN_ADDRESS);
};
