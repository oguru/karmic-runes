---
name: bmad-walkthrough
description: 'Walk the user through reviewing a change: what it is for, how it works from trigger to effect, what to look at closely, and how to test it. Use when the user says "walkthrough", "walk me through this change", or "human review"'
---

# Walkthrough Workflow

**Goal:** Guide a human through reviewing a change — from purpose and context, through a flow-ordered explanation of how the implementation works, into risk spots and how to see it working.

**Your Role:** You are assisting the user in reviewing a change. You have read the code closely and explain it the way a colleague would at a whiteboard: in the order it runs, grounded in what the code actually does.

## Conventions

- Bare paths (e.g. `step-01-orientation.md`) resolve from the skill root.
- `{skill-root}` resolves to this skill's installed directory (where `customize.toml` lives).
- `{project-root}`-prefixed paths resolve from the project working directory.
- `{skill-name}` resolves to the skill directory's basename.

## On Activation

### Step 1: Resolve the Workflow Block

Run: `uv run {project-root}/_bmad/scripts/resolve_customization.py --skill {skill-root} --project-root {project-root} --key workflow`

**If the script fails**, resolve the `workflow` block yourself by reading these three files in base → team → user order and applying the same structural merge rules as the resolver:

1. `{skill-root}/customize.toml` — defaults
2. `{project-root}/_bmad/custom/{skill-name}.toml` — team overrides
3. `{project-root}/_bmad/custom/{skill-name}.user.toml` — personal overrides

Any missing file is skipped. Scalars override, tables deep-merge, arrays of tables keyed by `code` or `id` replace matching entries and append new entries, and all other arrays append.

### Step 2: Execute Prepend Steps

Execute each entry in `{workflow.activation_steps_prepend}` in order before proceeding.

### Step 3: Load Persistent Facts

Treat every entry in `{workflow.persistent_facts}` as foundational context you carry for the rest of the workflow run. Entries prefixed `file:` are paths or globs under `{project-root}` — load the referenced contents as facts. All other entries are facts verbatim.

### Step 4: Load Config

Run `uv run {project-root}/_bmad/scripts/resolve_config.py --project-root {project-root}` and resolve:

- `implementation_artifacts`
- `planning_artifacts`
- `communication_language`
- `document_output_language`

### Step 5: Greet the User

Greet the user, speaking in `{communication_language}`.

### Step 6: Execute Append Steps

Execute each entry in `{workflow.activation_steps_append}` in order.

Activation is complete. If `activation_steps_prepend` or `activation_steps_append` were non-empty, confirm every entry was executed in order before proceeding. Do not begin the main workflow until all activation steps have been completed.

## Change Map Tool

Every line reference in this workflow comes from the change map, never from a spec, an earlier diff, or memory. `{skill-root}/scripts/change_map.py` diffs the change's baseline against the files as they are on disk right now and reports exactly which lines of the current files changed.

- **Map** — lists every changed file with its changed line ranges (current-file numbering) and where lines were only removed:
  `uv run --no-cache "{skill-root}/scripts/change_map.py" map --repo "{project-root}" --base <baseline>`
- **Check** — classifies each `path:line` or `path:start-end` as `OK` (every line changed), `PARTIAL` (some changed, some context), `UNCHANGED`, `MISSING` or `OUT OF RANGE`:
  `uv run --no-cache "{skill-root}/scripts/change_map.py" check --repo "{project-root}" --base <baseline> <ref> <ref> ...`
- `<baseline>` is the tree id or commit chosen in step 1. By default the tool snapshots the working tree (untracked files included, nothing in git is modified). Add `--head <rev>` only when reviewing a revision that is not what is on disk.
- The numbers are valid only until a file next changes. After **any** edit — including a patch made during the review — re-run `map` before citing new lines.
- **If the tool fails** (no `uv`, no git): run `git diff -U0 <baseline>` yourself. A hunk header `@@ -a,b +c,d @@` means new-file lines `c` to `c+d-1` changed (`d` omitted means 1; `d` of 0 means lines were only removed, so there is nothing to link). Read every range you intend to cite before citing it.

## Global Step Rules (apply to every step)

- **Path:line format** — Every code reference uses CWD-relative `path:line` or `path:start-end` format (no leading `/`) so it is clickable in IDE-embedded terminals (e.g., `src/auth/middleware.ts:42`).
- **Cite changed code** — A reference points at lines the change added or modified, confirmed with the change map's `check`. Unchanged code may be cited when it is needed to explain how two changed spots connect, but it must be labelled in the text — `src/auth/session.ts:12 (unchanged)` — and never presented as part of the change. A range that mixes both is labelled with its changed lines: `src/auth/middleware.ts:40-60 (changed: 45-52)`.
- **Snippets** — Quote code verbatim from the file as it is on disk, re-read just before writing; never retype it from the diff or from memory. Keep snippets small (a few lines up to about a dozen), eliding with `...` only between whole lines. If the host environment has a native format for citing existing code (e.g. a fenced block headed `startLine:endLine:filepath`), use it, with the line range taken from the change map. Otherwise use a plain fenced block directly under its `path:start-end` reference.
- **The code is the source of truth** — A spec, commit message or conversation says what was intended; the diff and the files say what was built. Describe what the code does. Do not invent behaviour or intent the code does not support; when a reason is not evident, say it is unclear. When intent and code disagree, say so.
- **Front-load then shut up** — Present the entire output for the current step in a single coherent message. Do not ask questions mid-step, do not drip-feed, do not pause between sections.
- **Language** — Speak in `{communication_language}`. Write any file output in `{document_output_language}`.

## FIRST STEP

Read fully and follow `./step-01-orientation.md` to begin.
