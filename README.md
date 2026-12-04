# Worklore

**Work moves. Keep the why.**

Worklore connects company evidence, proposed changes, human review, approved tasks and follow-up history. This repository contains an interactive **frontend prototype** for AetherMind 2026, Industry track. It is a demonstration of the intended workflow, not a deployed enterprise AI service.

## Run locally

Use Node.js 24 and npm. No credentials or environment variables are needed.

```sh
npm ci --ignore-scripts
npm run dev -- --host 127.0.0.1 --port 5173
```

Open **http://127.0.0.1:5173/** and choose **Enter Workspace**. This opens the Alpha sample as a Manager preview. Project Beta is an independent empty project. The same origin retains your demo changes between reloads.

```sh
npm run check       # tests, TypeScript, formatting, production build
npm run test:watch  # optional interactive test runner
npm run format     # apply formatting
npm run preview -- --host 127.0.0.1
```

If a desktop browser cannot reach a server started inside a restricted command sandbox, start the same localhost-only command in a normal terminal. Do not expose the server publicly to solve a local connection issue.

## What works and what is simulated

| Area              | Working frontend behavior                                                                                         | Boundary                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Evidence          | Read actual TXT / Markdown; paste source text and transcripts; inspect original line numbers; remove evidence     | No PDF parsing or OCR; unsupported PDFs never generate fabricated text                              |
| Meeting review    | Explicit task extraction, uncertainty flags, before/after comparison, draft revisions, manager approval/rejection | Deterministic demonstration parser, not an LLM                                                      |
| Approved tasks    | Version validation, immutable finalized decisions, amendments, current owner/date/status                          | Browser state, not a production database                                                            |
| Memory            | Current-state answers with exact record links; separate raw evidence, approved state and history                  | Rule-based retrieval; no embedding model or generative AI                                           |
| Company detective | Source-linked sample finance, contract, deadline and execution signals                                            | Sample risk signals, not comprehensive anomaly detection or professional findings                   |
| Graph             | Derived sources, decisions, tasks, people and risks; keyboard-operable nodes; exact destinations                  | Only records available to the selected project/role are shown                                       |
| People            | Visible task counts, evidence-linked history, editable conversation drafts                                        | No verified lifetime analytics or autonomous employment decisions                                   |
| Outbox            | Draft editing, review, evidence freshness, send/failure simulation and attempt history                            | No email account or external delivery                                                               |
| Jira / ClickUp    | Project/tool-specific simulated sync and progress pull                                                            | No API, credentials or live webhook                                                                 |
| Model routing     | Interactive explanation of proposed private/local routes and reusable workflow skills                             | Architecture preview only; models and hardware are not benchmarked                                  |
| Role preview      | Shared visibility rules across records and dependencies                                                           | **Not authentication or a production security boundary**; all sample data is shipped to the browser |

All people, conversations, amounts, business events and records in the Alpha sample are fictitious demonstration data. The original repository's examples have been normalized so owners, external IDs and source lines agree. Sample financial/legal flags require human investigation and are not allegations about real people.

## Navigation and design

Six workspace areas remain: Overview / Company Detective, Sources, Review & tasks, Knowledge graph, People & history, and Outbox & memory. Search, citations, history and graph nodes open a specific record, not just its section. URL hash routes preserve project and record identity and support browser Back/Forward.

The visual system uses blue **#1F6FB2** primary actions, warm white/stone light surfaces, charcoal dark surfaces, quiet semantic status labels, locally bundled Inter, and responsive layouts. Radix dialogs and selects provide consistent keyboard/focus behavior. Theme switching is available on both the landing page and in the workspace; keyboard search, mobile navigation and empty states are included.

## Data and privacy limits

The app persists the local simulation in `localStorage` under `worklore_workspace_v4`. Malformed or incompatible saved data recovers to the sample with a visible message. Unavailable storage leaves the session usable with an explicit warning. This is a single-browser demonstration, not concurrent multi-user synchronization.

Removing a source clears its original text and makes dependent records unavailable in the interface. Historical outcomes remain in browser state; this is **not secure erasure**. A Manager can confirm a project-specific reset in Demo & sample data. Resetting Alpha does not reset Beta. Browser storage is unsuitable for real confidential company documents: use sample material only.

## AetherMind status and deliverables

The frontend-only boundary follows the [official rulebook](https://media.aethermind.bracucc.org/Aethermind%202026%20Official%20Rulebook.pdf). The 10-day working-product phase is December 11–20, 2026; functional backend, database schemas and real API/AI integration are not implemented here ahead of that phase. Review the organizer's current announcements for changes.

Repository preparation does not complete a competition submission. The team still owns the final proposal/pitch, prototype link, repository link, required video and submission form. The user approved this implementation for integration into main on December 4, 2026. The exact original repository is preserved on [backup/teammate-original-2026-12-04](https://github.com/YeamimHossainSajid/Worklore/tree/backup/teammate-original-2026-12-04) at `e413a3bacdf25cb8521c166adda8df7298aff6e0`. Never delete or repurpose that branch. A GitHub push does not by itself establish that the public site has updated: check the hosting deployment separately. See [submission readiness](docs/submission-readiness.md) and [deployment instructions](docs/deployment.md).

## Hosting

This is a static frontend. Use Node.js 24 (`.nvmrc`), install with `npm ci --ignore-scripts`, run `npm run build`, and publish **dist** at the site's root. No API keys, database, backend service or runtime environment variables are required. The existing host's account settings are not changed by this repository. See [deployment instructions](docs/deployment.md) for Netlify settings, verification and the distinction between the hosted prototype and a production service.

## AI assistance and third-party tools disclosure

The original concept and repository belong to the Worklore team. OpenAI Codex assisted with this local frontend rebuild: source review, planning, regression tests, state-model corrections, interface implementation, documentation and verification. Superpowers skills guided planning, inline execution, test-driven development and final review. No generated image assets were used. This disclosure describes development assistance, not AI functionality running inside the product.

Runtime dependencies: React, React DOM, Lucide React, Radix Dialog, Radix Select and Fontsource font packages. Development tools: TypeScript, Vite / React plugin, Vitest, Testing Library, jsdom and Prettier. Exact versions are recorded in `package-lock.json`. Third-party packages retain their own licenses; Inter and Plus Jakarta Sans retain their font license notices in their packages. Project code is provided under the [MIT License](LICENSE).

## Reference documents

- [UI refinement review guide](docs/ui-refinement-review.md)
- [Demo walkthrough and edge cases](docs/demo.md)
- [Architecture and data invariants](docs/architecture.md)
- [Issue-by-issue verification record](docs/verification.md)
- [Submission readiness](docs/submission-readiness.md)
- [Preservation and integration record](docs/integration-record.md)
- [Approved rebuild specification](docs/superpowers/specs/2026-12-04-worklore-rebuild.md)
- [Implementation plan](docs/superpowers/plans/2026-12-04-worklore-rebuild.md)
