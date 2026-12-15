# Step One-Shot: Implement, Review, Present

You reach this step from step 2, or from step 1 when resuming a spec whose `route` is `oneshot`. `{spec_file}` already exists.

## RULES

- Speak in `{{.communication_language}}`. Write files in `{{.document_output_language}}`.
- Do not push to a remote unless the user asks.
- Do not edit anything inside `<frozen-after-approval>` in `{spec_file}`.
- Review layers run inline in this session, one after another — never as subagents.
- Treat each layer as its own pass: finish and write down its findings before starting the next layer.

## INSTRUCTIONS

### Implement

If `{story_key}` is not empty and `{{.implementation_artifacts}}/sprint-status.yaml` exists, read `[[bmad-snapshot:sync-sprint-status.md]]` with `{target_status}` = `in-progress`.

Before changing anything, capture `baseline_revision` into `{spec_file}` frontmatter: run `uv run --no-cache "{skill-root}/../bmad-build-auto/scripts/worktree_snapshot.py" snapshot --repo "{project-root}"` and record the tree id it prints (`NO_VCS` if version control is unavailable; preserve an existing value). `{skill-root}` is this skill's absolute installed directory.

Build the change from `{spec_file}`. The Intent section is what you implement. As you work, add notes to `## Implementation Notes`: decisions you made, files you changed, surprises.

**When to stop and replan.** Stop coding if you learn something step 2 did not account for:

- the request left out something the user would notice in the result
- you need to do something you cannot undo
- the change is growing beyond what was planned

Write what triggered the stop in `## Implementation Notes`. Then update `{spec_file}`: add back `## Code Map` (filled in from what you learned while implementing) and `## Open Questions` (one question per gap), set `route: 'dispatch'` and `status: 'draft'`. Go back to `[[bmad-snapshot:step-02-plan.md]]` step 6.

### Review

First set `{diff_file}` to the absolute path of a uniquely-named file in the system temp directory and write the diff of this build's changes into it with `uv run --no-cache "{skill-root}/../bmad-build-auto/scripts/worktree_snapshot.py" diff --repo "{project-root}" --base "{baseline_revision}" --out "{diff_file}"` (untracked files included; if `{baseline_revision}` is `NO_VCS`, use best effort to determine what changed).

Say which review layers you are skipping, then run each active layer inline, in the order listed. Fill in runtime placeholders first. For each layer, set aside what you know about the implementation and the spec, review only the content the layer names, and write down its findings before moving to the next layer. If a layer's instruction asks you to launch a subagent, run it inline instead. Begin classifying only once every layer has finished:

{workflow.oneshot_review_layers}

### Classify

Wait until every review layer has reported. Then judge each finding. Ignore severity labels from reviewers — you decide.

For each finding:

- **Check the claim.** Go to the cited file and line. Does the problem the reviewer describes actually happen? Read surrounding code and callers until you can say yes or no. A nearby issue does not answer this one. Judge whether the bug is real, not whether the suggested fix sounds good. Code that fails loudly on a state you have not shown the program can reach is correct, not a bug.

- **Pick one verdict:**
  - `high` (intolerable), `medium` (tolerable), or `low` (cosmetic or negligible) — the problem is real. Rate it by harm to users or developers. For developer-only issues, say where it will hurt. Vague complaints like "this is messy" are not `high`/`medium`/`low` — use `false` or `maybe-false`. When unsure how bad, pick the higher grade.
  - `false` — you checked and the problem does not happen. Say what you found that disproves it.
  - `maybe-false` — you could not tell. Say what you would need to check. Use this only when the code and diff are not enough to decide.

- Write down every finding with its verdict and evidence. Do not drop any.

Reject `false` findings.

Reject `low` findings when users or developers would rarely hit the problem in normal use and the fix would add more than a simple correction or deletion.

Group what remains by root cause — two findings go together only if the same bug caused both. Same file or same fix is not enough. For each group, keep the worst verdict (`high` > `medium` > `low` > `maybe-false`). If a group has verified `high`, `medium`, or `low` members, route by the worst of those — not `defer` just because one member is `maybe-false`.

For each group:

- **patch** — This change caused or exposed the problem. The smallest fix is simple, adds no new public API, and does not guard code paths you did not show are reachable. Fix it now.
- **HALT** — Same as patch, but the smallest fix is not that simple. Stop and ask the user before continuing.
- **defer** — Everything else: old bugs not caused by this change, ideas for later, groups where every member is `maybe-false` and would be `medium` or `high` if true (record that severity marked unverified, and what would prove it; if it would only be `low`, reject it), or fixes that would edit CLAUDE.md, AGENTS.md, rules, or specs. Add one entry to `{{.implementation_artifacts}}/deferred-work.md`:

  ```markdown
  - source_spec: `{spec_file}`
    summary: <one sentence>
    evidence: <why this is real; for maybe-false, what would prove it>
  ```

  Do not edit old entries or check for duplicates.

### Finalize Spec

Update `{spec_file}`:

1. Set `status: 'done'` in the frontmatter.
2. If review found anything, add `## Review Triage Log` with one line per finding: verdict and evidence. For `false`, the disproof. For `maybe-false`, what would settle it. For rejected `low`, why it was not worth fixing.

If `{story_key}` is not empty and `{{.implementation_artifacts}}/sprint-status.yaml` exists, read `[[bmad-snapshot:sync-sprint-status.md]]` with `{target_status}` = `review`.

### Present

{workflow.open_spec}

Give the user a short summary — one or two sentences:

- What changed.
- Review result, including anything deferred.
- That the changes are left uncommitted for review. Do not commit, stage or stash anything.

Do not list files, repeat the spec, or walk through what you did unless asked.

Offer next steps in one line: use `bmad-walkthrough`; commit the reviewed changes yourself when you are happy with them; or make another change.

Stop and wait for the user.

Workflow complete.

## On Complete

If anything appears below, do it before exiting. Otherwise exit.

{workflow.on_complete}
