---
failed_layers: '' # set at runtime: comma-separated list of layers that failed or returned empty
---

# Step 2: Review

## RULES

- YOU MUST ALWAYS SPEAK OUTPUT in your Agent communication style with the config `{communication_language}`
- Review layers run inline in this session, one after another — never as subagents.
- Treat each layer as its own pass: finish and write down its findings before starting the next layer.

## INSTRUCTIONS

1. The review layers are `{workflow.review_layers}`, resolved during activation.

2. For each layer in `{workflow.review_layers}`:
   - `instruction` empty or missing → drop the layer silently (an override disabled it).
   - `when` condition present and not satisfied by the current context (`{review_mode}`, `{spec_file}`) → drop the layer and tell the user, e.g. "Acceptance Auditor skipped — no spec file provided."
   - otherwise → the layer is active.

   If no layer is active, HALT with status `blocked` and blocking condition `no active review layers`.

3. Announce skipped layers first, then run each active layer inline, in the order listed. Expand `{skill-root}` in each layer's `instruction` to this skill's absolute installed directory, then substitute the runtime placeholders (`{diff_file}`, `{claims_file}`, `{spec_file}`); resolve `{diff_file}` to an absolute path and read that file. For each layer: set aside what you know about the implementation (and, except for the Acceptance Auditor, the spec), read only what the layer's instruction names, write down that layer's findings as a Markdown list, then move to the next layer. Read `{claims_file}` only when a layer's instruction calls for it, after that layer's own tracing, and never during another layer's pass. Where a reviewer instruction file says "the message that launched you", it means the layer instruction. If any layer's instruction asks you to launch a subagent, run it inline instead.

4. **Layer failure handling**: If any layer fails, times out, or returns empty results, append the layer's `name` to `failed_layers` (comma-separated) and proceed with findings from the remaining layers.

5. Collect all findings from the completed layers, keeping track of each finding's originating layer `id`.

## NEXT

Read fully and follow `./step-03-triage.md`
