# Step 1: Orientation

Display: `[Orientation] → Walkthrough → Detail Pass → Testing`

## Follow Global Step Rules in SKILL.md

## FIND THE CHANGE

The conversation context before this skill was triggered IS your starting point — not a blank slate. Check in this order — stop as soon as the change is identified:

1. **Explicit argument**
   Did the user pass a PR, commit SHA, branch, or spec file this message?
   - PR reference → resolve to branch/commit via `gh pr view`. If resolution fails, ask for a SHA or branch.
   - Spec file, commit, or branch → use directly.

2. **Recent conversation**
   Do the last few messages reveal what change the user wants reviewed? Look for spec paths, commit refs, branches, PRs, or descriptions of a change. Use the same routing as above.

3. **Sprint tracking**
   Check for a sprint status file (`*sprint-status*`) in `{implementation_artifacts}` or `{planning_artifacts}`. If found, scan for stories with status `review`:
   - Exactly one → suggest it and confirm with the user.
   - Multiple → present as numbered options.
   - None → fall through.

4. **Current git state**
   Check current branch, HEAD and `git status --short`. If there are uncommitted changes, confirm: "I see uncommitted changes (`<N>` files) on `<branch>` — is this the change you want to review?" Otherwise confirm: "I see HEAD is `<short-sha>` on `<branch>` — is this the change you want to review?"

5. **Ask**
   If none of the above identified a change, ask:
   - What changed and why?
   - Which commit, branch, or PR should I look at?
   - Do you have a spec, bug report, or anything else that explains what this change is supposed to do?

   If after 3 exchanges you still can't identify a change, HALT.

Never ask extra questions beyond what the cascade prescribes. If a step above already identified the change, skip the remaining steps.

## ENRICH

Once a change is identified from any source above, fill in the complementary artifact:

- If you have a spec, look for `baseline_commit` (or `baseline_revision`, a commit or tree id) in its frontmatter to determine the diff baseline.
- If you have a commit or branch, check `{implementation_artifacts}` for a spec whose `baseline_commit` is an ancestor of that commit/branch (i.e., the spec describes work done on top of that baseline).
- If you found both a spec and a commit/branch, use both.

## DETERMINE WHAT YOU HAVE

Set `change_type` to match how the user referred to the change — `PR`, `commit`, `branch`, or their own words (e.g. `auth refactor`). Default to `change` if ambiguous.

Set `intent_source` — pick the first match:

1. **Spec** — ENRICH found a spec. Intent source: the spec's Intent section.
2. **Commit, PR or user description** — no spec. Intent source: the commit message, PR description, or what the user said. If it is terse (under 10 words) or the change is uncommitted and has no message, scan the diff for the primary change pattern and draft a one-sentence intent. Flag it as `[inferred]` in the output so the user can correct it.

If the spec has a `## Suggested Review Order`, keep it as a hint for the entry point and ordering in step 2. Its line numbers are never reused.

## PICK THE BASELINE

Choose one baseline, used for both the change map and the stats. Try in order:

1. `baseline_commit` or `baseline_revision` from the spec's frontmatter.
2. `HEAD`, when there are uncommitted changes and no spec baseline applies (the uncommitted changes are the change under review).
3. Branch merge-base against `main` (or the default branch).
4. `HEAD~1` (latest commit only — tell the user).
5. If git is unavailable or all of the above fail, skip the change map and stats and note: "Could not compute the change map." Step 2 then works from whatever diff you can get, and every reference you cite must be checked by reading the file.

## BUILD THE CHANGE MAP

Changes are normally left uncommitted in this project, so the change under review is the **working tree**, untracked files included — the change map tool handles this. Run `map` from the Change Map Tool section of SKILL.md with the baseline above and keep its output: it is the only source of line numbers for the rest of the workflow, and its `head:` tree id is what the stats below diff against.

If the user pointed at a commit, branch or PR that is not what is currently checked out, pass `--head <rev>`, read files with `git show <rev>:<path>`, and say in the orientation that line numbers refer to `<rev>` and may not match their working tree.

## PRODUCE ORIENTATION

### Intent Summary

- If intent comes from a spec's Intent section, display it verbatim regardless of length — it's already written to be concise.
- For other sources (commit messages, bug reports, user description): if ≤200 tokens, display verbatim. If longer, distill to ≤200 tokens. Link to the full source when one exists (e.g. a file path or URL).
- Format: `> **Intent:** {summary}`
- A spec's Intent is frozen at approval, but the build can move on. If the spec's Implementation Notes, Spec Change Log or post-review notes record that behaviour changed after the intent was written, add one line under the intent: `> **Since then:** {what changed}`. Do not rewrite the intent itself.

### Surface Area Stats

Best-effort stats derived from the diff `git diff <baseline> <tree-id>`, where `<tree-id>` is the change map's `head:` value (if the working tree is clean, `git diff <baseline> HEAD` is equivalent). Use `--stat` and `--numstat` for file-level counts, and scan the full diff content for the richer metrics.

Display as:

```
N files changed · M modules touched · ~L lines of logic · B boundary crossings · P new public interfaces
```

- **Files changed**: count from `git diff --stat`.
- **Modules touched**: distinct top-level directories with changes (from `--stat` file paths).
- **Lines of logic**: added/modified lines excluding blanks, imports, formatting. Scan diff content; `~` because approximate.
- **Boundary crossings**: changes spanning more than one top-level module. `0` if single module.
- **New public interfaces**: new exports, endpoints, public methods found in the diff. `0` if none.

Omit any metric you cannot compute rather than guessing.

### Present

```
[Orientation] → Walkthrough → Detail Pass → Testing

> **Intent:** {intent_summary}
> **Since then:** {only if applicable}

{stats line}
```

## NEXT

Read fully and follow `./step-02-walkthrough.md`
