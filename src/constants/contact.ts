import { MAX_EMAIL_ADDRESS_LENGTH } from "./email";

export const CONTACT_API_PATH = "/api/contact";

export const CONTACT_RUNE_PARAM = "rune";

export const CONTACT_LIMITS = {
  name: 80,
  email: MAX_EMAIL_ADDRESS_LENGTH,
  message: 2000,
  runeNumberDigits: 9
};

export const CONTACT_COPY = {
  heading: "Send me a little note",
  intro:
    "Have a question, a story about a stone, or just want to say hello? I'd love to hear from you.",
  privacy: "Your note is private. It comes straight to me and never appears on a rune's journey.",
  send: "Send message",
  sending: "Sending…",
  sent: "Your little note is on its way!",
  sentDetail: "I read every note, and I'll write back to the address you gave."
};
