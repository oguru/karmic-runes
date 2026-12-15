# Step 2: Walkthrough

Display: `Orientation → [Walkthrough] → Detail Pass → Testing`

## Follow Global Step Rules in SKILL.md

- The walkthrough explains **how the implementation works, in the order it runs** — not a list of files and not a changelog. The reader should finish able to say what happens from trigger to effect, and why it was built that way.
- It activates **design judgment**, not correctness checking: "here is what this does and why", and the human decides whether it is the right approach. Anything incomplete, inconsistent or suspicious that you hit while tracing is reported as such (see Heads-ups), never presented as intentional.
- Ground every "why" in the spec, commit message, comments, tests or the code itself. If you are reasoning from the code alone, say so ("appears to…"). If you cannot tell, say it is unclear.

## BUILD THE WALKTHROUGH

### 1. Read before you write

- Read every changed source file in full, not just the hunks — surrounding code explains intent that hunks hide. Skim tests, stories and docs afterwards. If the total exceeds ~50k tokens, read in full only the files with the largest changes and read the rest around their hunks.
- The link between two changed spots often sits in unchanged code (a caller, a selector, a provider, a type). Find it (search for callers and references) and read it rather than assuming how it connects. Cite it as unchanged context.
- A spec's `## Suggested Review Order`, if present, is a hint for entry point and ordering only. Check it against the code and the change map; never copy its line numbers.

### 2. Split into areas

An **area** is a distinct piece of functionality or a distinct request — e.g. "refactor the homepage" and "add a settings page" are two areas, as are a bug fix and the feature it was found during. Use the intent, spec and conversation to name them, and check against how changed files relate (shared directories, imports between them).

- Tests, stories and docs belong to the area they cover.
- Code shared by two areas goes under the first area that relies on it, with a one-line pointer from the other.
- Changes that serve none of the stated intent (stray edits, formatting, leftovers from earlier work in a dirty tree) are not walked through; list them under "Also in this diff".
- A single-area change gets no area headings. Order areas by importance to the intent, primary request first. More than ~6 areas suggests the scope is too large for one review; say so in one line and continue.

### 3. Find the flows in each area

A **flow** is one chain of cause and effect through the code.

- **Entry point** — where it starts: a user interaction (click, submit, keypress handler), a route or page load, a request handler, command or job, a lifecycle hook, effect or timer, or a changed public function that callers outside the diff will use.
- **Hops** — follow it step by step: handler → intermediate functions → state, store or database write → derived data, selectors or events → what renders, returns or is persisted. Confirm every hop in the code. A hop is a call, a state write that something else reads, an event, a prop, a returned value.
- **No runtime entry point** (types, schema, config, refactors, docs)? The flow is the dependency direction — foundation first, then each consumer — or, for a refactor, the structure before → after.
- **Separate flows stay separate.** Different triggers or different outcomes get their own sections rather than one forced sequence. Write shared steps once and refer back to them.
- **Supporting changes** — validation, error handling, persistence, types, migrations, config — are explained at the hop they support. Anything that stands alone goes in a short "Supporting changes" part at the end of its area. Introduce a type or model where the flow first needs it, in a sentence; do not open with a tour of definitions.

### 4. Order for comprehension

Within an area, lead with the main or most common flow, then variants and edge paths, then secondary flows. Within a flow, follow runtime order. The reader should never meet a reference to something they have not seen, and every jump to another file or layer says why ("…which hands the result to the store:"). Tests come last. Do not jump between unrelated files or concepts without a connecting sentence.

### 5. Decide what earns space

Spend detail on behavioural and architectural decisions, state transitions, data-shape changes, boundary crossings and non-obvious code. Compress mechanical changes — type threading, renames, fixtures, formatting, docs — into one grouped line without snippets. The change map is for navigation, not a checklist: do not cover every changed line. Cite a test only when it pins a key behaviour or edge case ("pinned by `path:start-end`"). Where a step explains itself, say nothing; never explain trivial syntax; never repeat an explanation across sections — refer back instead.

### 6. Verify every reference

Before presenting, collect every `path:line` you intend to cite and run `check` on all of them in one call (Change Map Tool in SKILL.md). Resolve each result:

- `OK` — cite as is.
- `PARTIAL` — narrow the range to the changed lines, or keep it and label it with its changed lines.
- `UNCHANGED` — cite only if it is context you need, labelled `(unchanged)`; otherwise replace it with the nearest changed lines that make the same point.
- `MISSING`, `OUT OF RANGE`, `BAD REF` — fix.

Removed code has no line to cite. Describe the old behaviour in prose, or show a short snippet from `git show <baseline>:<path>` labelled **before**, and cite the code that replaced it. Re-run `check` until every reference is `OK` or deliberately labelled, then write the snippets from the files as they are on disk.

### 7. Write it

For each hop: the title, the reference, a small snippet of the changed code, then prose covering **what it does** (behaviour, not syntax), **why it is done this way**, and **what it hands to the next step**. Where a transformation is hard to picture, add a concrete example of data going in and out — take the values from tests, fixtures or the code's own constants and say where from; do not invent values the code would not produce. For decisions that are not obvious, add a "Notable decisions" note instead of burying them in a hop.

Flag problems inline at the hop where you hit them:

- **Heads-up:** incomplete, inconsistent, dead or possibly wrong code — what you observed, the reference, and why it matters. No speculation about intent.
- **Differs from spec:** the code does something other than the spec's intent says.

This is not a bug hunt — that is the detail pass. Mention only what you met while tracing.

## PRESENT

Output the full walkthrough as a single message with this structure (drop the area level for a single-area change, and the map for a single flow):

````
Orientation → [Walkthrough] → Detail Pass → Testing

**Map**
1. {Area} — {flow}: {trigger → outcome}
2. ...

## {Area name}

{1–2 sentences: what this area delivers.}

### {Flow name: trigger → outcome}

{1–2 sentences: what starts it and what happens end to end.}
`entryPoint → nextFunction → store write → rendered effect`

**1. {Hop title}** — `path:start-end`

```{language}
{small verbatim snippet of the changed code}
```

{What it does, why, and what it hands on. Concrete data where it helps.}

**2. {Hop title}** — `path:start-end`
...

**Notable decisions:** ...

**Supporting changes:**
- `path:start-end` — {validation, error handling, persistence, types: one line each}

## Also in this diff

- {Changed but not walked through — docs, stories, fixtures, unrelated edits: one line each}
````

A hop, in full:

````
**2. Submit only confirms when an item is backordered** — `src/checkout/CheckoutBar.tsx:74-80`

```tsx
const handleSubmit = () => {
  if (cart.items.some(isBackordered)) return setConfirmOpen(true);
  placeOrder();
};
```

Submit no longer places the order directly: a backordered item opens the confirm dialog first, and only the dialog's confirm button calls `placeOrder()` (step 3). The spec requires that cancelling leaves the cart untouched, which is why nothing is written to the store here.
````

End the message with:

```
---

Take your time — click through the references, read the diff, trace the logic. While you are reviewing, you can:
- "run advanced elicitation on the error handling"
- "party mode on whether this schema migration is safe"
- or just ask anything

When you're ready, say **next** and I'll surface the highest-risk spots.
```

## EARLY EXIT

If at any point the human signals they want to make a decision about this {change_type} (e.g., "let's ship it", "this needs a rethink", "I'm done reviewing", or anything suggesting they're ready to decide), confirm their intent:

- If they want to **approve and ship** → read fully and follow `./step-05-wrapup.md`
- If they want to **reject and rework** → read fully and follow `./step-05-wrapup.md`
- If you misread them → acknowledge and continue the current step.

## NEXT

Default: read fully and follow `./step-03-detail-pass.md`
