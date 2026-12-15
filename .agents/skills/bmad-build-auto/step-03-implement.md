---
---

# Step 3: Implement

## RULES

- **Language** — Speak in `{{.communication_language}}`, tailored to `{{.user_skill_level}}`. Write files in `{{.document_output_language}}`.
- No human interaction: do not ask questions or wait for approval in this step.
- Content inside `<intent-contract>` in `{spec_file}` is read-only. Do not modify.

## PRECONDITION

Verify `{spec_file}` resolves to a non-empty path and the file exists on disk. If empty or missing, HALT with status `blocked` and blocking condition `missing spec_file before implementation`.

## INSTRUCTIONS

### Baseline

Capture `baseline_revision` into `{spec_file}` frontmatter before making any changes: run `uv run --no-cache "{skill-root}/scripts/worktree_snapshot.py" snapshot --repo "{project-root}"` and record the tree id it prints verbatim (it snapshots the working tree as it is now, including uncommitted work, without creating a commit). Use `NO_VCS` if version control is unavailable. If the frontmatter already contains `baseline_revision` (resumed run), preserve it — never overwrite it.

### Implement

Change `{spec_file}` status to `in-progress` in the frontmatter before starting implementation.

Substitute the runtime placeholders (e.g. `{spec_file}`) into the implementation handoff below, then follow it verbatim in this session — never launch a subagent. The spec is your sole source of truth. If the handoff conflicts with the spec, HALT with status `blocked` and blocking condition `handoff conflicts with spec`, and include both conflicting passages.

{workflow.implementation_handoff}

**Path formatting rule:** Any markdown links written into `{spec_file}` must use paths relative to `{spec_file}`'s directory so they are clickable in VS Code. Any file paths displayed in terminal/conversation output must use CWD-relative format with `:line` notation (e.g., `src/path/file.ts:42`) for terminal clickability. No leading `/` in either case.

### Verify

If you left any work unfinished, finish it before proceeding.

Stage the diff and read it: set `{diff_file}` to the absolute path of a uniquely-named file in the system temp directory, run `uv run --no-cache "{skill-root}/scripts/worktree_snapshot.py" diff --repo "{project-root}" --base "{baseline_revision}" --out "{diff_file}"` (`{baseline_revision}` from `{spec_file}` frontmatter; untracked files are included), and read that file into your own context. If `{baseline_revision}` is `NO_VCS`, use best effort to determine what changed. Judge against the diff, not against your recollection of what you implemented.

Run the commands in `{spec_file}`'s `## Verification` section (or perform its manual checks). If verification fails and the failure cannot be fixed, HALT with status `blocked`, blocking condition `implementation verification failed`, and include the failing command or check and reason. When fixing a failure changes code, rewrite `{diff_file}` and re-read it. Acceptance criteria are judged at review, not here.

### Matrix Test Audit

If `{spec_file}`'s intent-contract contains an I/O & Edge-Case Matrix, verify every matrix row is covered by at least one test that verifies its expected behavior, and that each covering test ran and passed in the verification output. A covering test that exists but did not run — unregistered, filtered out, skipped, or disabled — counts as missing. If a test disagrees with the matrix, never edit the expectation to match the code: fix the code, or if the matrix row itself is ambiguous, HALT with status `blocked` and blocking condition `matrix ambiguity`. If the audit cannot otherwise be satisfied, HALT with status `blocked` and blocking condition `matrix test audit failed`.

## NEXT

Read fully and follow `[[bmad-snapshot:step-04-review.md]]`
