---
title: 'Slice 4.2: Reports'
type: 'feature'
created: '2026-12-15'
status: 'done'
route: 'dispatch'
baseline_revision: '73c1935e6fe18615e4937c246b30a4cd2cce8a37'
review_loop_iteration: 0
context: ['{project-root}/docs/architecture/abuse-and-moderation.md', '{project-root}/docs/architecture/data-model.md']
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** A photograph or comment that slips past review stays public until the admin finds it by chance, and the Online Safety Act expects a report tool backed by a process.

**Approach:** Finish roadmap Slice 4.2. Every public chapter with a photograph gets "Report this" (reason, optional note, Turnstile) sent to `POST /api/reports`. The admin queue lists open reports newest first, each showing the chapter, and the admin either hides the chapter or dismisses the report.

## Boundaries & Constraints

**Always:**
- A report targets a chapter; `image_id` stays null. Only an approved chapter of a published or archived rune with an approved photograph can be reported. One report per network and chapter: a repeat succeeds without a second row.
- Gates in order, nothing written before a valid Turnstile token: token header (403 `verification_failed`), `siteverify` with action `report`, single-use token guard, then limits (10 per network per day, 100 per day overall, as code constants; 429 with `Retry-After`), then body, then chapter. `SUBMISSIONS_DISABLED` and `submissions_enabled` do not stop reports.
- A report never hides anything by itself. Hide rejects the chapter and its approved photographs (`moderated_at` set, KV bytes kept) and marks every open report on that chapter `actioned`; dismiss marks one report `dismissed`. Both set `resolved_at`. A report that is not open is a 404.
- The note is plain text cleaned and limited like other text (300), one text helper set. Admin routes sit under the existing admin middleware; the list pages by `before` like the queue. Reports appear on the queue page, under the pending finds.
- Reuse, do not copy: the Turnstile check, token guard, limiter, network key and refusal handling are shared with the find endpoint; the dialog shell is shared with `ConfirmDialog`.

**Never:** photograph-level reports, un-hiding, a confirmation on hide or dismiss (reversible until the purge), reporting from the admin preview, dashboard counts, new scenarios or unit tests, commits.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Report | valid token, approved chapter with photograph | open report stored with the network key | N/A |
| Repeat | same network, same chapter | 200, nothing stored | N/A |
| Limit | 11th report from a network in a day, or 101st overall | refused | 429 `Retry-After` |
| No verification | missing, invalid or reused token | refused, nothing written | 403 / 503 |
| Not reportable | pending, rejected, unknown or photograph-less chapter | nothing stored | 404 |
| Bad body | unknown reason, note over 300 | nothing stored | 400 `invalid_report` |
| Hide | open report | chapter and photographs rejected, public view hides them, its open reports actioned | N/A |
| Dismiss | open report | report dismissed, chapter unchanged | N/A |
| Not open | resolved or unknown report | nothing changes | 404 |

</frozen-after-approval>

## Code Map

- `worker/lib/finds/acceptFind.ts` -- token header read and token guard move out to `worker/lib/finds/turnstileToken.ts`; limits stay; `verifyTurnstile` takes action `report` already
- `worker/lib/finds/findInput.ts` -- text helpers (`cleanText`, `requiredText`, `optionalText`) move to `worker/lib/textInput.ts`; `worker/lib/finds/findRefusals.ts` -- add `report_limit_reached`, `invalid_report`, `chapter_not_found`
- `worker/routes/finds.ts` -- catch block becomes `worker/lib/respondToRefusal.ts`, reused by new `worker/routes/reports.ts` (mounted in `publicApi`)
- New `worker/lib/reports/` -- `acceptReport.ts`, `reportInput.ts`, `reportRecords.ts` (insert, reportable check, list, hide, dismiss); `worker/routes/adminReports.ts` mounted at `/reports`; `reportsQuery` in `pageQueries.ts`, `REPORTS_PAGE_SIZE` in `paging.ts`
- Reuse `ADMIN_SOURCE`, `listImages`, `groupImages`, `toPublicEvent` in `stoneReads.ts` for the listed chapter; `decideFind` in `findModeration.ts` is the pattern for the hide batch
- `src/constants/reports.ts` (reasons with labels, note limit, path), `src/models/reports/ReportReason.ts` and `AdminReport.ts`
- `src/components/molecules/Dialog/Dialog.tsx` extracted from `ConfirmDialog`, which then uses it; `useTurnstileToken` hook extracted from `useFindSubmission`; `readRefusal` extracted from `submitFind.ts`
- `src/pages/Stone/ReportChapter.tsx`, `ReportDialog.tsx`, `useReportSubmission.ts` and `src/utils/api/submitReport.ts`; `Stone.tsx` passes `renderActions` (only chapters with photographs)
- `src/pages/AdminQueue/AdminQueue.tsx`, `adminQueueLoader.ts` (finds and reports), new `ReportItem.tsx`; `src/constants/admin.ts` and `pageHeadings.ts` labels
- Docs: `docs/architecture/{README,roadmap,abuse-and-moderation}.md`, `README.md`

## Tasks & Acceptance

**Execution:**
- [x] Shared pieces: `turnstileToken.ts`, `textInput.ts`, `respondToRefusal.ts`, `Dialog`, `useTurnstileToken`, `readRefusal`; existing callers switched over
- [x] Worker: `acceptReport`, `reportInput`, `reportRecords`, `POST /api/reports`, admin list, hide and dismiss
- [x] Public UI: "Report this" and dialog on the stone page
- [x] Admin UI: reports under the queue
- [x] Docs as in the Code Map; tick the roadmap task

**Acceptance Criteria:**
- Given a published rune with an approved find, when a visitor reports it with a reason, then the admin queue lists the report with the chapter and the public page still shows it.
- Given an open report, when the admin hides the chapter, then the public page and its photograph address no longer show it and the report leaves the list.
- Given the find scenarios, when they run, then they still pass on both projects.

## Implementation Notes

- `npm run check` exits 0 and `npm run e2e` passes 50 of 50 on both projects after the shared pieces were extracted from the find endpoint and form. `TURNSTILE_TOKEN_HEADER` moved to `src/constants/turnstile.ts`; the admin queue heading is now "Queue" because the page also lists reports.
- Every matrix row, both limits, a report while submissions are off, the dialog with the Turnstile test widget, dismiss and hide were run once with a throwaway Playwright spec against the production build and then deleted (repo policy: no automated tests for this slice). After a hide the chapter's photograph address answered 404 and no report stayed open.
- `ON CONFLICT DO NOTHING` on the expression index answered a repeat with 200 and stored no second row.

## Review Triage Log

| Finding | Verdict | Route | Evidence |
|----|----|----|----|
| A request without `Content-Length` is not size-checked before `request.json()` | low | rejected | It needs a valid single-use Turnstile token first and writes nothing before the schema check; a guard would add a streaming reader for a case nobody reaches |
| Invalid bodies and unknown chapters still use up a token and a limit slot | false | rejected | The abuse doc counts every attempt that passed Turnstile, so scripted retries cannot dodge the limits |
| Hiding an admin-written chapter such as a release can change a rune's whereabouts | low | rejected | The admin chose Hide on that chapter, and it is reversible until the purge, as for any rejected chapter |
| Reports have no automated test | false | rejected | The roadmap marks Slice 4.2 "no automated tests" and `test-placement.mdc` allows none outside the critical scenarios |

## Design Notes

Reports are chapter-level because every public find has exactly one photograph and the only public text, so one target covers both. `image_id` and the per-photograph uniqueness stay in the schema for later use.

## Verification

**Commands:**
- `npm run check` -- expected: exits 0
- `npm run e2e` -- expected: existing scenarios still pass (the find form and queue code was touched)
