import { ContactLetter } from "@/pages/Contact/ContactLetter";

import { type ContactConcept } from "./ContactConcept";
import { ContactPostbox } from "./ContactPostbox";
import { ContactPostcard } from "./ContactPostcard";

export const CONTACT_CONCEPTS: ContactConcept[] = [
  {
    id: "letter",
    name: "The letter",
    summary: "A sheet of writing paper taped to the desk, its envelope peeking out behind.",
    rationale:
      "The most direct answer to the brief: someone sits down to write to a person. The margin rule, ruled lines and tape are the stationery the rest of the site already uses. Sending folds the sheet into the envelope, which comes forward to be postmarked.",
    watchFor:
      "It is the quietest of the three, so the success animation does the delighting. The envelope behind the sheet needs the sheet to be wide enough to hide most of it on a phone.",
    Layout: ContactLetter
  },
  {
    id: "postcard",
    name: "The postcard",
    summary: "The back of a postcard: you are the address, the stamp is waiting.",
    rationale:
      "A postcard from a rune's journey. Name and email become the address lines under the stamp, so the form explains itself. Sending postmarks the stamp and turns the card over to a night picture with a trail and a pin.",
    watchFor:
      "On a phone it stacks, so the address comes before the message and the card is tall. The turn over relies on 3D transforms, so it is worth checking in Safari.",
    Layout: ContactPostcard
  },
  {
    id: "postbox",
    name: "The woodland postbox",
    summary: "A note on the paper of the page, laid over a night window with a postbox in it.",
    rationale:
      "The only concept that uses the site's night landscape, so it sits closest to the home page and a rune's own page. The note overlaps the window and the page, which gives it depth. Sending folds the note small and posts it: the flag stands up and the lantern glows.",
    watchFor:
      "The postbox has to stay visible above the note on a phone, which fixes how tall the window is. The note's flight is tuned to the postbox's position, so moving either means retuning the other.",
    Layout: ContactPostbox
  }
];
