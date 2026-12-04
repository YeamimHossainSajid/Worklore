# Local rebuild verification

Scope: initially authorized as Option C, then corrected by the user to **Option B with existing progress retained**. The final pass prioritizes stability and avoids additional expansion. All six product areas remain, frontend-only, with no commit/push/deployment. Base commit: `e413a3bacdf25cb8521c166adda8df7298aff6e0`. Review date: December 4, 2026, Asia/Dhaka.

## Functional problems and state integrity

| Audit concern                                                   | Correction                                                                                           | Verification                                                             |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Answers recall obsolete approved values                         | Derive answers from current permitted tasks and proposals; regenerate saved questions                | `workflow`, `operations`, `access` tests                                 |
| Approval silently applies unsaved changes                       | Edit mode disables approval; revision and task version checked by commands                           | `interface`, `workflow`, `operations`                                    |
| Finalized decisions can be overwritten                          | Distinct amendments, saved revision history and immutable execution outcomes                         | `workflow`, `resilience`                                                 |
| Repeated approval creates duplicates                            | Finalized state guard and synchronous command ordering                                               | `workflow`, `operations`                                                 |
| Clear owner/date is ambiguous                                   | Explicit Cleared / missing diff; validation prevents incomplete approval                             | `interface`, `workflow`                                                  |
| Stale retry never resolves / silently rebases                   | Prepare a new review against current task; supersede the old attempt only when appropriate           | `resilience`, `workflow`; fresh-review UI                                |
| Rejected or resolved work remains an active blocker             | Active projections exclude rejected/superseded decisions and resolved failures                       | `access`, `resilience`                                                   |
| Old alerts, summaries and reminders disagree                    | Current projections and evidence-bound drafts                                                        | `access`, `operations`, `resilience`                                     |
| Cross-project leakage                                           | Shared project-scoped projections and commands, independent Beta empty states                        | `access`, `interface`; browser Beta check                                |
| Role changes leak evidence through derived views                | Recursive access checks for current/prior sources, task decisions, drafts, graph, people and answers | `access`, `interface`, `operations`                                      |
| Removing sources leaves readable descendants or changes history | Clear source body; hide dependent records; preserve original execution outcomes                      | `access`                                                                 |
| Source parsing fabricates PDF text                              | Read actual TXT/Markdown; label PDF unsupported and allow verified pasted text                       | `operations`; source UI                                                  |
| Transcript parser loses lines or invents tasks/dates/owners     | Limited explicit grammar, original line numbers, ISO-date validation and uncertainty flags           | `operations`                                                             |
| Seed owners, IDs and evidence conflict                          | Normalize names, task ownership, source lines, Jira/ClickUp references and baseline links            | `operations`; source inspection                                          |
| Unsupported people analytics or personal attribution            | Recompute visible project counts; remove unsupported timeline allegations and lifetime statistics    | `access`; People view                                                    |
| Outbox actions are disconnected / send stale content            | Editable drafts, review invalidation, evidence version checks, simulated send/failure attempts       | `operations`, `resilience`, `interface`; browser sent-record walkthrough |
| Connector actions affect unrelated tools/projects               | Manager and project/tool-scoped local simulation                                                     | `operations`                                                             |
| Persistence crashes / reset scope unsafe                        | Runtime validation, recovery warning, blocked-storage fallback and confirmed project-only reset      | `access`, `resilience`                                                   |

## UI/UX and presentation

| Concern                                                      | Implemented result                                                                                    | Verification                                                                 |
| ------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| Inconsistent visual language and dense pages                 | Navy/teal tokens, bundled fonts, common buttons/fields/cards, lighter information hierarchy           | Desktop and compact-screen visual inspection                                 |
| Search/graph/citations open a whole tab rather than a record | Exact identity and optional passage in routes; Back/Forward preserved                                 | `interface`; graph → source browser flow                                     |
| Modal accessibility and inaccessible actions                 | Radix focus containment, Escape, labeled fields, explicit disabled states and visible status feedback | `interface`; mobile source dialog                                            |
| Mobile navigation / overflow                                 | Responsive navigation drawer, stacked layouts and internally scrollable graph                         | `interface`; 390 CSS-pixel browser inspection with page width below viewport |
| Static graph / mismatched people views                       | Derived visible records, edges, record inspector and permission-scoped people history                 | Source inspection and browser graph interaction                              |
| Overstated product claims                                    | Explicit demo boundaries for AI, OCR, permissions, integrations and delivery                          | Landing, application banner, About, README and architecture guide            |

## Repository and hackathon readiness

Dependencies, build output and TypeScript build metadata were removed from Git's index without deleting the local dependencies needed to run the app. `.gitignore`, MIT license, setup instructions, AI/tool disclosure, test/type/format/build commands and CI were added. No remote repository settings, branch, commit or deployment was changed.

The public submission package remains a separate team responsibility; see [submission readiness](submission-readiness.md). This stage cannot legitimately include production AI, APIs or a backend under the rulebook's date restrictions.

## Verification record

- Regression suite: **43 tests across 6 files pass**. Behavioral regressions were observed failing before fixes; an additional parser example was already safely handled and retained as coverage.
- Browser: approval → approved task → current reminder → reviewed simulated send; sent record includes one attempt and disables edits. Mobile navigation, graph selection → exact source, Beta empty state, dark theme and desktop overview inspected. No captured console errors/warnings in that inspection.
- Fresh independent whole-change review found eight Important issues and no Critical issue. The material findings were fixed in one pass. Regression coverage now includes negation/multiple-task/date-token parsing, edited deadline signals, people task membership, skipped failed syncs, hidden stale unsent text and regeneration, proposed graph relationships, and malformed metadata. Meeting-date and manual-transcription provenance were also retained after treating their loss as important to evidence traceability.
- Hot reload: reproduced a provider/context identity error in the browser before the fix. After separating context identity, edited the provider module live; Vite recorded the update, the interface stayed usable, and there was no new provider error. A full-page reload is not required after routine provider edits.
- `npm run check`: **passed** (tests, TypeScript, formatting and production build). Production JavaScript: approximately 407 kB / 121 kB gzip; CSS: 43 kB / 9 kB gzip, plus locally bundled fonts. These are build sizes, not performance measurements.
- Both staged and unstaged `git diff --check` passed. HEAD remains the base commit. Dependencies/build artifacts are no longer tracked. The running demo is bound only to `127.0.0.1:5173`.
- Final browser pass verified stale-draft replacement and reset Alpha to a clean sample for the user's review. The server remains running; no public deployment was performed.

## Remaining minor clarification

The overview's pending-review metric excludes failed executions, while the queue also includes failed updates needing a new review. Its available-source metric counts ready text, while Sources also lists unsupported PDFs. Those definitions are deliberate; clearer labels remain a minor polish item. No behavior change is required for the counts to be correct.

## Decisions and scope rulings

- Proceeded from the user's original implementation approval without another design-approval pause. Later honored the Option B correction by retaining completed progress and restricting the remaining work to verified fixes. Cost if the visual direction is not preferred: local refinements after user review.
- Used the dedicated cloned checkout on a local branch instead of another worktree. Main remains at the original commit; the shared checkout now contains uncommitted changes, so another contributor should not overwrite it.
- Deferred all commits/pushes and retained the local evidence ledger, as explicitly requested. The changes are not protected by remote history until approved and committed.
- Used PowerShell equivalents where the Superpowers Bash helpers were unavailable. Verification evidence was recorded explicitly instead of relying on helper automation.
- Added MIT as a draft license choice permitted by the rulebook. The team should confirm this choice before publication; it has not been committed or published.
- Kept PDF parsing/OCR, real AI, authentication and external integrations outside this frontend phase, with explicit limitations and manual text alternatives. Those capabilities require later work in the permitted build window.
- Upgraded lost meeting/transcription metadata from minor to important because source provenance is central to this product; both paths have regression coverage.
- Accepted the reviewer's exclusions for production authentication, live AI, real connector delivery, further Option C expansion and publication. These remain outside this local prototype scope, so this verification does not establish production readiness.
- Kept the branch and running local demo as-is for user review, rather than presenting integration options the user had already declined for now.

## Limits

Tests verify this browser simulation, not AI accuracy, production authorization, actual third-party integrations, secure deletion or concurrent multi-user behavior. UI role switching is a demonstration: restricted sample data still exists in the shipped browser bundle. Do not enter real confidential documents. The sample can be reset through Demo settings.
