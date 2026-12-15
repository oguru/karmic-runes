---
---

# Step 3: Implement

## RULES

- **Language** — Speak in `{{.communication_language}}`. Write any file output in `{{.document_output_language}}`.
- No push. No remote ops.
- Sequential execution only.
- Content inside `<frozen-after-approval>` in `{spec_file}` is read-only. Do not modify.

## PRECONDITION

Verify `{spec_file}` resolves to a non-empty path and the file exists on disk. If empty or missing, HALT and ask the human to provide the spec file path before proceeding.

## INSTRUCTIONS

### Baseline

Capture `baseline_revision` into `{spec_file}` frontmatter before making any changes: run `uv run --no-cache "{skill-root}/../bmad-build-auto/scripts/worktree_snapshot.py" snapshot --repo "{project-root}"` and record the tree id it prints verbatim (it snapshots the working tree as it is now, including uncommitted work, without creating a commit; `{skill-root}` is this skill's absolute installed directory and `bmad-build-auto` is its sibling skill). Use `NO_VCS` if version control is unavailable. If the frontmatter already contains `baseline_revision` (resumed run), preserve it — never overwrite it. A legacy `baseline_commit` counts as `baseline_revision`.

### Implement

Change `{spec_file}` status to `in-progress` in the frontmatter before starting implementation.

If `{story_key}` is not empty and `{{.implementation_artifacts}}/sprint-status.yaml` exists, read `[[bmad-snapshot:sync-sprint-status.md]]` with `{target_status}` = `in-progress`.

Execute the implementation handoff below: substitute the runtime placeholders (e.g. `{spec_file}`) into it, then follow it verbatim.

{workflow.implementation_handoff}

Implement directly in this session — never launch a subagent. The spec is your sole source of truth: load every file in a non-empty `context:` list from its frontmatter before you start.

**Path formatting rule:** Any markdown links written into `{spec_file}` must use paths relative to `{spec_file}`'s directory so they are clickable in VS Code. No leading `/`. Display file paths and `file:line` references in conversation/terminal output in whatever form is clickable where you are presenting them (e.g. code citation in chat, CWD-relative path with no leading `/` in terminal). If unsure, use CWD-relative path.

### Tasks & Acceptance Verification

Stage the diff and read it first: set `{diff_file}` to the absolute path of a uniquely-named file in the system temp directory, run `uv run --no-cache "{skill-root}/../bmad-build-auto/scripts/worktree_snapshot.py" diff --repo "{project-root}" --base "{baseline_revision}" --out "{diff_file}"` (`{baseline_revision}` from `{spec_file}` frontmatter; untracked files are included), and read that file into your own context. If `{baseline_revision}` is `NO_VCS`, use best effort to determine what changed. Judge against the diff, not against your recollection of what you implemented.

Verify every task in the `## Tasks & Acceptance` section of `{spec_file}` is complete and every acceptance criterion is satisfied. Mark each finished task `[x]`. If any task is not done or any acceptance criterion is not satisfied, finish the missing work before proceeding — and when that changes code, rewrite `{diff_file}` and re-read it.

### Matrix Test Audit

If `{spec_file}`'s `<frozen-after-approval>` block contains an I/O & Edge-Case Matrix, verify every matrix row is covered by at least one test that verifies its expected behavior, and that each covering test ran and passed in the verification output. A covering test that exists but did not run — unregistered, filtered out, skipped, or disabled — counts as missing. If a test disagrees with the matrix, never edit the expectation to match the code: fix the code, or if the matrix row itself is ambiguous, HALT and ask the human. Fix any other audit failure before proceeding.

## NEXT

Read fully and follow `[[bmad-snapshot:step-04-review.md]]`
