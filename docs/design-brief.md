# Design brief

The intended end-goal design: look, feel, structure and content. Behaviour is specified later by scenarios; architecture is in [docs/architecture](architecture/README.md).

## Intent

- A **cabinet of curiosities**, or a naturalist's field guide to tiny magical artefacts. Warm, crafted, slightly mysterious and playful. Not a game UI: no dark metal panels, gold-bordered buttons, medieval fonts or stat bars.
- The photographs are the stars; everything else frames them.
- Voice: warm, brief, gently whimsical, never twee. "This rune has wandered off." "Thank you. The curator checks every find; yours will appear soon."
- Light, fast and mobile first. Most visits start with a phone scanning a code outdoors.

## Visual language

### Colour

Tuned by eye and contrast-checked in Slice 1.1 (values unchanged); they are tokens in `src/styles/tokens.css`, the only place colour values live. Every text pair reaches 4.5:1 (the lowest is moss links on `--colour-paper-deep` at 4.58). `--colour-line` is only 1.4:1 against paper, so it is for decorative rules; the borders of controls use `--colour-ink-soft`.

| Token | Value | Use |
|----|----|----|
| `--colour-paper` | `#f6f0e4` | Page background (warm parchment) |
| `--colour-paper-deep` | `#ece2cf` | Cards and sections |
| `--colour-line` | `#d9cdb4` | Borders and rules |
| `--colour-ink` | `#1f1b3a` | Text and headings (deep indigo ink) |
| `--colour-ink-soft` | `#4a4663` | Secondary text |
| `--colour-night` | `#14122b` | Night panels |
| `--colour-night-glow` | `#2b2757` | Gradient partner for night panels |
| `--colour-lantern` | `#e3a53b` | Highlights, focus on dark |
| `--colour-moss` | `#2f6f62` | Links, success |
| `--colour-berry` | `#a23b5c` | Primary call to action |

### Typography

- **Fraunces** (variable serif with optical sizing and a soft, quirky character) for headings and lore.
- **Figtree** (clean, friendly sans) for forms, buttons and small text.
- Both are open-licensed (SIL OFL); self-host Latin-subset `woff2`, `font-display: swap`, preload what is above the fold, at most 100 KB in total. If either disappoints, try Young Serif for display or Atkinson Hyperlegible for UI.
- Slice 1.1 uses the Fontsource variable packages (Fraunces `opsz`, 66 KB Latin, plus Figtree, 20 KB, about 86 KB together). Fraunces' `SOFT` axis would give the softer shapes at display sizes (`@fontsource-variable/fraunces/soft.css`, 61 KB) but drops optical sizing; swapping is a one-line import. `index.html` preloads the two Latin files.
- Fluid type steps as tokens; body at least 17 px on mobile because it is read outdoors.

### Shape, space and atmosphere

- Spacing from the `--size-*` scale in `tokens.css`; generous corner radii (12 to 20 px). Rows of buttons and stacked forms use `src/styles/layout.module.css` (`actions`, `stack`), which zero their children's margins so the gap is the only spacing.
- Portraits are cropped square and cut to one of five **pebble outlines** (`--shape-pebble-N`), worked out from the rune's number unless the admin chooses one in the editor; a sixth, wider outline (cropped 5:4, for a rune that is wide) is only ever chosen by the admin; the number is written in marker on a strip of **masking tape** ("No. 8", `NumberTape`) laid across the photograph's top-left corner. It is the same tape everywhere a rune's number is shown on a photograph (rune page, grid, home hero), sized from the photograph's width and set larger against the small hero stones; a featured rune's name goes on its paper tag alone, free to wrap to two lines. The earlier wax seal (`Seal`) and the other concepts that were explored, with the paper tag before them, are kept at `/design/numbers` (dev server only).
- Paper background with a very subtle grain (one tiling file under 10 KB); no full-bleed photography.
- **Night panels** for the home hero and the stone header: indigo gradient, a soft glow behind the photograph, and stars. The hero's stars are a seeded random scatter (`Starfield`, SVG) of varied size and warmth, about half of them twinkling out of step; the stone header keeps a sparse speckle drawn in CSS.
- A small set of hand-drawn SVG glyphs (runes, stars, footprints, compass), each about 1 KB, used for dividers, markers and the timeline path.
- The **brand mark** is a yin-yang, the karma symbol, in paper and berry with an ink outline (`RuneMark`: the header, the footer, and the favicon, touch icon and default share image in `public/static/`). One `KarmaSymbol` draws it everywhere: the mark, the faint turning one in the home hero, and the small one painted on the pebble of the `Stamp`. The three **How it works** drawings are different: they share one painted stone (`PaintedStone` in `StepArt.tsx`) with the Elder Futhark rune fehu (fortune) on it, so it is clearly the same kind of stone in every step. In the second step the stone also has a web address written under the rune, drawn as lines of writing, and the phone shows the same stone.
- Motion is progressive enhancement and switched off by `prefers-reduced-motion`: a slow float on the hero photograph, fade-up reveals using CSS scroll-driven animation where supported, a hover lift on cards, the timeline path drawing in, and links to a section of the page being read (`scrollToSectionOnClick`) scrolling to it rather than jumping. Route changes and Back stay instant so the router can restore the scroll position. No animation libraries.
- A **back-to-top** button (`BackToTop`, in `Layout`, so on every public page and not in the admin) appears in the bottom corner once the visitor has scrolled a screen and a half, so a short page never shows it. It is a 44 px paper pebble with an ink outline and a drawn arrow, above the page but below dialogs, hidden in print, out of the tab order while hidden, and it fades in (instantly under reduced motion). Pressing it scrolls to the top and moves focus to the header, so keyboard users carry on from the top.

## Screens

### Home `/`

1. Night hero with the premise in one sentence, "Meet the runes" and "How it works" (each scrolls smoothly to its section). The trail ends at a faint yin-yang (karma) that turns slowly behind the far ridge, and stays still under `prefers-reduced-motion`. The trail, its stones and the moon live in a reserved **trail zone**, so the copy and the stones never share space: below the copy on portrait screens, in a column to its right on landscape ones (width of 48rem or more and wider than tall). The scene is sized by one art-unit scale (`--au` in `HomeHero.module.css`) and anchored by the trail; stone positions in `WayStones.module.css` are art units from the trail, and the ground tiles mirrored so it never runs out of hills. A new overlay element goes in the zone, not over the copy.
2. How it works in three steps: find a rune, scan and share its story, leave it for the next person.
3. The first three published runes are set along the hero's trail. An admin setting picks them: featured runes first and then the newest (the default), or only the newest. Featured runes carry no badge on the public site.
4. Recently found: latest approved finds with thumbnail, rune, place and relative date.
5. All runes: a grid of cards, twelve at a time with "Show more".
6. Footer: the "Send me a little note" envelope, then the About and Privacy policy links.

### Stone `/:id`

The most important page, designed for a phone after a scan. In order:

1. Night panel: number tape, name (or "Rune No. 8"), tagline, karmic power and the date it was painted (each led by a small gold glyph, a sparkle and a paintbrush), the portrait (tap to enlarge).
2. Whereabouts banner (where it is now or last seen, with date) and the primary action "I found this rune", sticky at the bottom on mobile.
3. The story: lore with a drop cap.
4. Properties: a ledger of properties (a type and a description each) in the order the admin set; a "Curse" trait gets an emphasised row. Properties with no description gather below the ledger as starred tags, so the rows never mix two layouts.
5. Journey: newest first, each chapter with date, place, comment, photograph (tap to enlarge) and "Report this"; the origin chapter ("Painted on ...", "Released at ...") closes the list; "Earlier chapters" loads more.
6. Share: copy link and the native share sheet.

States: unknown or draft shows NotFound; archived shows a "This rune has retired" banner and no action; pending finds are never shown.

### Find form `/:id/found`

One column, large targets, usable one-handed:

1. Photograph of the rune: heading and a short hint that approved photographs are public, to show the rune if possible, and to avoid faces unless everyone pictured is happy to appear, number plates, house numbers and similar details, with a **Privacy policy** link to the Photographs section. **Take a photo** and **Choose a photo**, then a crop frame (drag to reposition, pinch or slider to zoom) that is the preview, with "Choose another" and no confirm step (the crop is applied when the find is sent), and a progress bar while sending.
2. Where did you find it? Required, with the hint "A town or landmark is plenty. No need for an exact spot."
3. Anything to say? Optional, 500 characters with a counter.
4. Email me if someone else finds it. Optional, with an envelope glyph and the hint that the address is used once the find is approved, every email has an unsubscribe link, and it is never shown on the site, ending with a "Privacy policy" link.
5. Turnstile, shown only when it needs to be.
6. Confirmation: a thank-you that says the curator checks every find, with a link back to the rune. If an email was given it adds that the finder will be emailed whenever someone else finds the rune, once theirs is approved.

The form opens with a short version of [How the runes work](#about-about): the moment a finder picks a rune up its gifts (properties) are theirs to keep, its karmic power becomes theirs too and grows with every later finder, and leaving it somewhere new and wonderful strengthens its karmic blessing. A "How the runes work" link to the About page section opens in a new tab, so a half-filled form is not lost. The wording nudges passing it on without saying the rune can be kept, and the form never asks what the finder did with it.

One line sits just above the send button: "Submissions are public. Please avoid including personal information." with a "Privacy policy" link that also opens in a new tab. It replaces the separate warnings that photographs, places and words are public.

### About `/about`

**Once upon a stone**, the story of how the project began (a painted stone found in Bristol, asking to be kept or passed on and photographed on a Facebook page that could not be found) and what Karmic Runes add; **How the runes work** (anchor `#how-the-runes-work`, `HOW_THE_RUNES_WORK_SECTION_ID`): every rune holds karmic power and properties. A rune is born with some karmic power and every discovery adds that much again (10 grows to 20, then 30), and a finder's own power grows with it; its properties are the finder's to keep from the moment they pick it up, even after it has gone. How to take part and etiquette (place stones where it is safe and allowed, not in protected sites); a short privacy summary that links to the privacy policy; short terms; a named contact; how to report something.

### Privacy `/privacy`

The privacy policy, in plain English: who is responsible, what is kept and why (each item with its lawful basis and how long it is kept), photographs, who else handles the data (Cloudflare, Resend, Ko-fi) and the transfer safeguards, cookies and similar storage (none set; the Turnstile local-storage item is disclosed), and the visitor's rights with the ICO complaint route. It is linked from the footer, the find form's email field and send button, and the contact form, and is marked `noindex` and left out of the sitemap. The controller's name is not in the page or the bundle: a "Show the name" button fetches it from `GET /api/privacy/controller` (the `CONTROLLER_NAME` secret) when pressed, and focus moves to it. Retention periods come from `src/constants/retention.ts`, so the page follows the cleanup job.

### Support `/support`

The third link in the header ("Support us"). Warm and unpushy: the runes are made for the joy of spreading a little positivity and stay free to find, follow and share; anyone who would like to help pay for supplies and running costs can leave a tip on Ko-fi, and there is no obligation. The one "Support us on Ko-fi" button sits in a taped note and opens the shared `Dialog` holding Ko-fi's own donation form in a frame (handle in `KOFI_HANDLE`, `src/constants/site.ts`), so visitors stay on the site; the dialog's two equal-width buttons are "Go to Ko-fi" (a new tab) and "Close". Ko-fi's floating-button widget was rejected: it needs Ko-fi's script and inline styles allowed by the Content-Security-Policy, a separate button, and its button cannot be used by keyboard. Nothing is requested from Ko-fi until the dialog opens, and the privacy policy says so. The header is four links wide on a phone (The runes, About, Contact, Support us), so its wordmark hides below 34rem and the rune mark stands alone, the links shrink below 24rem and "The runes" hides below 22rem.

### Contact `/contact`

"Send me a little note": a private message to the curator, written as a letter. Linked from the header and from the footer's envelope (the "Send me a little note" link), and from every rune page ("Something to tell me about this rune?", which fills the optional rune number from `?rune=N`). Fields: your name, your email address, your message and an optional rune number the visitor can remove; a privacy line says notes are private and never appear on a rune's journey, with a "Privacy policy" link that opens in a new tab; the button is "Send message"; success is "Your little note is on its way!". Entered text stays on a failure, and the error is announced and takes focus.

The page is a sheet of ruled writing paper (`Field` with `surface="ruled"`, so each line of the message sits on a rule) with a wobbly edge, taped to the desk, a hand-drawn underline under the heading and the envelope it will go in peeking out from behind. Sending folds the letter away into that `Envelope`, which comes forward to be stamped (`Stamp`) and postmarked with the date (`Postmark`); the base CSS shows the finished state and the motion is only added under `prefers-reduced-motion: no-preference`, so reduced motion shows the posted envelope at once. The Turnstile widget and any error sit just above the privacy line and the button, and a "Prefer email?" line gives the plain address.

### Unsubscribe `/unsubscribe/:token` and the watcher email

The email sent to someone watching a rune when it is found again ("Karmic Runes: *name* has been found") is built from the site's tokens: a night-coloured band with the rune's portrait, its "No. N", name and tagline, then "Someone has found it!", a "Found at" callout with the place, a lantern-coloured "See its journey" button, and a footer with a "Stop these emails" link. It is table-based with inline styles, because email apps ignore CSS variables and stylesheets, and the web fonts fall back to Georgia and system fonts. It never shows the finder's photograph or comment, and the portrait is left out when the admin has rotated or zoomed it.

The link opens a plain page ("Stop these emails?") with one button, "Stop the emails", so a mail scanner that follows links cannot unsubscribe anyone. Afterwards it says "No more emails" with a link back to the rune, or "Already stopped" for a link that was used before. It is `noindex` and linked from nowhere else.

Three arrangements were built as working examples at `/design/contact` (`npm run dev` only): the **letter** (wired to `/contact`), a **postcard** that flips to a picture of the rune's journey, and a **woodland postbox** the note is posted into under the night sky. Whichever is not chosen is deleted with that page.
### Admin `/admin`

Utilitarian, same tokens and none of the flourish, in its own layout (no public header or footer). Sections: Queue (pending finds and open reports), Stones (list, edit, chapters, portrait), Mailbox, Settings and usage. Moderation must be comfortable on a phone.

The stone list is the public grid of cards (portrait, name, tagline) with the state and a link to the public page. The editor is the public rune page with each field editable in place, plus a toolbar (Save, publish, unpublish, archive, reinstate, delete). A number is chosen from a dropdown of those no published rune has, beside the New rune button and, for a draft, in the editor. Deleting a rune, chapter or photograph asks first; archiving and unpublishing do not. **Publish** and **Reinstate** are always available: pressing one saves any unsaved changes first, and what would stop it (a number, a name, a portrait, a release chapter with a place, a valid karmic power, a type on every property) is shown under the buttons as the rune is edited, so pressing it then only moves focus to that message. A rune has a single portrait, and a chapter up to six photographs. Every photograph is framed before it is uploaded: choose or take it, then drag, pinch or use the sliders to zoom and move it. A chapter's photographs then need **Use this photo**; the portrait does not, because the chosen and framed photograph is held with the other edits ("Unsaved changes") and sent when **Save changes**, **Publish** or **Reinstate** is pressed. A portrait is changed with **Replace**, which goes through the same steps. The portrait's crop takes the proportions of its frame shape (square, or 5:4 for the wide shape), with the shape drawn over the photograph (the part outside it is dimmed and will be cut off); the shape is chosen under **Frame shape** (Automatic, which is never the wide shape, or one of six) and saved with the rune. Changing the shape does not recrop a portrait that is already stored, so the wide shape only widens a portrait that is replaced afterwards.

The mailbox (`/admin/mail`) is a plain list of messages, newest first, each a card showing who it is from or to, its subject, its date and a **New** mark until its conversation is opened. A message opens as a conversation with that person: the reply form first (the address fixed, the subject filled in with `Re:`), then every message to or from them as plain text, with a **Delete** button on each (which asks first). **Write an email** opens the same form with an address field. Mail is plain text only, never links or images, and is kept for 60 days.

### Not found and error states

Short, whimsical, never blaming. A calm "the archive is resting" state when a quota is spent.

## Components

Each exists because it has at least two real uses; everything else is page-private markup.

| Component | Used by |
|----|----|
| `StoneCard` and `StoneGrid` | Home grid, admin stone list |
| `StoneHeaderPanel`, `StoneSection`, `Ledger`, `StoneJourney` | Stone page, admin editor |
| `StonePhoto` | Stone hero, journey chapters, cards, admin previews, lightbox |
| `TapedNote` | Stone properties, support page, contact page |
| `ContactHeading` | The contact page and each of its three example arrangements |
| `Envelope`, `Stamp`, `Postmark` | Contact success state, footer link, contact examples |
| `ContactForm` | Contact page and the three examples (each arranges the fields itself) |
| `TraitBadge` | Card, stone header |
| `Whereabouts` | Stone banner, card (compact) |
| `JourneyTimeline` and `JourneyChapter` | Stone page, admin moderation preview |
| `PhotoPicker` | Admin portrait upload, admin chapter photographs |
| `PhotoChooser` and `PhotoCropper` | `PhotoPicker`, find form |
| `TurnstileWidget` | Find form, report dialog |
| `Dialog` | Lightbox, report dialog, every confirmation |
| `MailComposeForm` | Admin mailbox: a new email, and a reply |
| `ConfirmDialog` | Admin confirmations: delete a rune, chapter or photograph |
| `PhotoManager` | Admin portrait and chapter photographs |
| `Button`, `TextField`, `TextArea`, `Select`, `RadioGroup`, `Switch`, `Field` | Every form (fields have a `boxed` or a `ruled` surface) |
| `Layout` (header, footer, backdrop, back-to-top button) | Every public page |

## Accessibility

- WCAG 2.2 AA. Contrast checked for every token pair, especially on night panels and foil. A visible focus ring everywhere (lantern on dark, ink on light).
- One `h1` per page, landmarks, the journey as an ordered list, dates in `<time>`.
- Every photograph has alt text: portraits written by the admin, finds generated ("Photo of {name} found at {place}"); decorative glyphs are `aria-hidden`.
- Visible labels, inline errors linked with `aria-describedby`, focus moved to an error summary when a submit fails, native radio inputs.
- Touch targets at least 44 px (`--size-tap`; standalone links use `src/styles/targets.module.css`, inline links in text and form controls inside a 48 px label are exempt); works at 320 px width and 200% zoom. The lightbox traps focus, closes on Escape and returns focus.

## Performance budget

- Public route JavaScript at most 120 KB gzipped, CSS at most 25 KB, fonts at most 100 KB; admin and the find form are lazy-loaded.
- Stone page: the hero is the largest contentful paint, with `width` and `height`, `fetchpriority="high"` and a `srcset` across the 640 and 1,600 px variants; thumbnails are `loading="lazy"`; the page data is inlined so there is no fetch waterfall.
- No third-party scripts except Turnstile on the two forms that need it.
- Lighthouse on mobile: performance 90 or more and accessibility 100 on the stone page (Slice 5.2).

## Content notes

- Example traits: Blessing, Power, Alignment, Curse, Release.
