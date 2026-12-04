# Worklore Local Rebuild Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans task-by-task. User selected inline execution and forbids commits/pushes until localhost approval. Steps use checkbox syntax.

**Goal:** Rebuild the frontend without losing features and repair every finding in the approved audit.
**Architecture:** Keep React/Vite. Extract pure browser-simulation commands and permission-aware projections behind a thin React provider. Build shared accessible UI around record destinations and one state model; generated briefs/answers/alerts use current records.
**Tech Stack:** React 19, TypeScript, Vite, Lucide, custom CSS tokens, Radix Dialog, locally bundled fonts, Vitest/Testing Library/jsdom.
**Spec:** docs/superpowers/specs/2026-12-04-worklore-rebuild.md

## Global Constraints

- Frontend-only simulation; no real API/AI/backend/database implementation before December 11 noon.
- Preserve six workspace areas and main functions; enforce all nine spec invariants.
- Local checkout E:\bcc\Worklore, branch worklore/local-rebuild. No commit/push/remote changes.
- Theme: navy #1E3A5F, teal #0F766E, neutral surfaces, accessible semantic states.
- Do not run or depend on committed third-party binaries; install locked dependencies from npm.

## Review Focus

- Dependency changes after approval or source removal: no cached text or stale approved draft remains readable/sendable; Task 2 tests.
- Role/project changes while a detail dialog or search is open: inaccessible record cannot remain visible; Task 4 tests.
- Arbitrary transcripts, blank lines, ISO years, unknown people and invalid dates: no invented evidence or unsafe match; Task 3 tests.
- Repeated clicks, approval after editing, stale versions and retries: one authorized effect and immutable history; Task 1 tests.
- Empty/malformed saved state, empty project and mobile keyboard interactions: recover explicitly, no sample leakage or unreachable controls; Tasks 2/4 tests.

## File structure

- src/domain/model.ts: simulation state, actor and command result types.
- src/domain/access.ts: record dependencies and visibility.
- src/domain/commands.ts: immutable proposal/task/outbox/source transitions.
- src/domain/projections.ts: scoped summaries, search, graph and answers.
- src/domain/ingestion.ts: honest text/PDF boundary and transcript sample extraction.
- src/domain/seed.ts: coherent fixture normalization preserving original examples.
- src/store/WorkloreContext.tsx: state/persistence/navigation adapter.
- src/ui/: shared dialog, badges, forms, record detail and navigation utilities.
- src/screens/: all six rebuilt screens and landing.
- src/index.css: complete responsive token-based theme.
- src/test/: regression and UI tests; docs/: architecture/demo/disclosure/verification.

### Task 1: Immutable review and execution

**Files:** tests src/test/workflow.test.tsx; create domain/model.ts, commands.ts, seed.ts; modify store provider/types as needed.
**Interfaces:** Commands consume WorkspaceState + Actor {projectId, role}, produce {state, ok, message, recordId?}. approve takes proposal ID + expected revision; amendments create new IDs; transitions return next state without mutation.

- [x] Install test harness; reproduce existing stale recall, history overwrite and repeated-create failures through actual provider.
- [x] Run `npm test -- src/test/workflow.test.tsx`; Expected: assertions fail on the reported behaviors.
- [x] Implement immutable revisions, validated task writes, explicit stale re-review, no duplicate execution, null validation and supersession.
- [x] Run targeted tests then `npm test`; Expected: all implemented behavior tests pass.
- [x] Record evidence in ledger; do not commit.

### Task 2: Project/role/dependency integrity

**Files:** src/domain/access.ts, projections.ts; store; tests src/test/access.test.tsx.
**Interfaces:** projectView(state, actor) returns permitted records only. dependencies(record) returns every supporting source. query(state, actor, text) returns current sourced answer with record destinations and dependencies.

- [x] Test empty Beta answers, role-switched history, restricted task import, graph/people restriction, source redaction descendants, historical trace preservation and corrupted persistence.
- [x] Run targeted tests; Expected: assertions expose unsafe projections before fixes.
- [x] Use shared access/provenance rules everywhere, project-scoped reset, generated answers/briefs/alerts and safe persistence.
- [x] Run `npm test`; Expected: full suite green. Record evidence; no commit.

### Task 3: Honest ingestion, communication and connector simulations

**Files:** domain/ingestion.ts, commands.ts; tests src/test/operations.test.tsx.
**Interfaces:** readLocalFile(file) returns text or explicit PDF unsupported result; importTranscript preserves original lines and valid ISO dates. reviewed draft binds current task version; send checks freshness and creates attempt log. pull scopes by tool/project/role.

- [x] Write failing tests for no fabricated PDF evidence, valid ISO years, blank-line citations, no unrelated-text task invention, coherent fixture ownership, stale/edit-invalidated drafts, duplicate sends and scoped connector actions.
- [x] Run targeted tests; Expected: meaningful assertion failures.
- [x] Implement declared boundaries and fully connected simulated actions.
- [x] Run complete `npm test`; Expected: green. Record evidence; no commit.

### Task 4: Complete interface and visual rebuild

**Files:** App.tsx, all screens, ui components, CSS, main/index; tests src/test/interface.test.tsx.
**Interfaces:** openRecord({projectId, kind, id, locator?}) changes hash; all search/citation/graph links use it. Common Dialog handles focus/escape/return; all screen projections consume projectView only.

- [x] Write UI tests for direct search destination, detail source links, unsaved edits blocking approval, explicit null diff, Beta empty state, role change closing restricted dialog, mobile navigation and labeled controls.
- [x] Run targeted tests; Expected: current UI fails.
- [x] Rebuild landing/shell/overview/knowledge/review/tasks/graph/people/outbox/memory/settings using the approved theme; preserve capabilities with progressive disclosure and honest demo labels.
- [x] Run full tests, typecheck and production build. Expected: all green.
- [x] Inspect desktop/mobile in browser; fix observed behavior via failing tests. Record evidence; no commit.

### Task 5: Repository readiness and final verification

**Files:** README, LICENSE, .gitignore, package scripts/lock, CI, docs/demo.md, docs/architecture.md, docs/verification.md.
**Interfaces:** `npm run check` = full tests + typecheck + formatting check + build; localhost starts via `npm run dev -- --host 127.0.0.1`.

- [x] Untrack dependencies/build metadata locally without deleting needed files or rewriting history; add MIT license and complete honest disclosures/setup/demo guide.
- [x] Run `npm run check`; Expected: all pass. Inspect git diff/status, dependency inventory and zero new commits.
- [x] One fresh whole-change reviewer checks spec, plan, ledger and unstaged/new files. Fix all material findings test-first, rerun full suite.
- [x] Start localhost, inspect desktop/mobile, leave server running and show demo. Preserve plan ledger until user approval; do not commit/push.

## Self-review

All nine spec invariants mapped to tasks. Task 1 command output is consumed by 2/3/4 without signature conflicts; Task 2 provenance governs 3/4; Task 3 record identity feeds 4. No backend implementation is planned. Documentation and repository configuration do not need tautological source-text tests.
