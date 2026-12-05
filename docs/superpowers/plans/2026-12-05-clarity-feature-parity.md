# Worklore clarity and feature parity implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Restore scannable information and verified Version 1 capabilities while preserving the approved interface.
**Architecture:** Extend existing hash navigation with view, filter and section context. Reuse the current commands, projections, detail dialogs and shared semantic components; no parallel state model or new services.
**Tech Stack:** React, TypeScript, Vite, Vitest, existing Radix and Lucide components.
**Spec:** `docs/superpowers/specs/2026-12-05-clarity-feature-parity-design.md` (user approved December 5).

## Global constraints

- Local implementation and localhost preview only. No commits, pushes, branch changes or resets.
- Preserve all prior dirty work, landing hero, source cards, graph design/controls and Overview metric messages/Ask panel.
- One combined **Proposals & commitments** area; **Risk signals** remains on Overview.
- No new dependencies, real integrations, fabricated measurements or weakened finalization/access guards.
- Compact semantic backgrounds, readable written states/icons, both themes and responsive summaries.

## Review focus

- Cross-project/role record links must never leak hidden evidence (Tasks 1, 3, 4).
- Nested source dialogs and browser history must return to the selected work view/filter (Task 1).
- Explicitly cleared proposal values must differ from unchanged values (Task 2).
- Restored graph edge hit targets must not capture canvas or middle-button dragging (Task 4).
- Historical fictional employee metrics must stay separate from live project summaries and Member visibility (Task 3).

## Task 1: Persistent destinations and direct ingestion

**Files:** `src/ui/navigation.ts`, `src/store/WorkloreContext.tsx`, `src/App.tsx`, `src/screens/{CommandPage,ReviewTasksPage,KnowledgePage}.tsx`; test `src/test/clarity-navigation.test.tsx`.
**Interfaces:** Export `RouteContext` with optional `view`, `filter`, `section`; `navigate(projectId, tab, record?, context?)`; `setWorkView(view, filter?)`; `openSection(section)` targets Overview. Record dialog opening preserves originating route context, including nested links. Meeting notes uses Sources route `section=meeting-notes` and its existing form.

- [x] Write regressions: pending and active metrics select distinct views/filters, dialog close preserves context, direct route reload works, meeting button opens transcript form, hidden record remains unavailable.
- [x] Run `npm test -- src/test/clarity-navigation.test.tsx`; expect intended failures.
- [x] Implement URL state/default validation, consistent names and direct form opening without duplicating ingestion.
- [x] Run navigation tests plus `src/test/overview-navigation.test.tsx`; expect all pass.

## Task 2: Work tables and consistent semantic presentation

**Files:** `src/screens/ReviewTasksPage.tsx`, `src/ui/{primitives,semantics}.tsx`, `src/index.css`, `src/screens/{overview,graph}.css`, workspace page headings; test `src/test/clarity-tables.test.tsx`.
**Interfaces:** Work views use Task 1 URL state: `proposals` (actionable/pending/all), `commitments` (active/all), `history` (all/current/superseded/rejected). Reuse `Badge`, `RecordLink`, existing diff fields.

- [x] Add tests for pending/active filters, three labeled proposal state tracks, explicit empty-value changes, history filters and external task reference/progress.
- [x] Run focused test; expect failures for absent table information.
- [x] Build compact responsive tables, contextual sync/recovery links, preserve connector simulation and outbox review actions. Apply small shared semantic labels, visible yellow proposal hover, compact functional page headings/footer.
- [x] Run table/navigation tests; manually inspect semantic contrast and narrow row summaries during final browser verification.

## Task 3: Safe feature parity for drafts, people and briefing

**Files:** `src/domain/{commands,access,seed}.ts`, `src/ui/RecordDialog.tsx`, `src/screens/{PeopleHistoryPage,CommandPage}.tsx`; test `src/test/clarity-parity.test.tsx`.
**Interfaces:** Keep command signatures. Permit Member `edit` only on visible current unfinalized drafts. Add projected `sampleHistoricalProfile` to Manager-only employee view from original fixture; never use it in live metrics. Preserve all four existing follow-up actions.

- [x] Test permitted draft edit and denied approval/rejection/retry/finalized/restricted/cross-project edits; Manager-only sample profile, default People table/cards toggle and resolved risk history.
- [x] Run focused tests; expect intended missing-feature failures.
- [x] Restore guarded edit access, date/onboarding provenance, fixed fictional snapshot, derived current-work summary and record-linked Overview briefing. Expose resolved risks from their decisions without adding them to open risks.
- [x] Run parity/access/workflow tests; expect all pass.

## Task 4: Contextual graph and search tools

**Files:** `src/screens/GraphPage.tsx`, `src/screens/graph.css`, `src/domain/projections.ts`, `src/App.tsx`; test `src/test/clarity-context.test.tsx`.
**Interfaces:** `query(state, actor, question)` handles an exact visible record ID before general keyword routing; unauthorized/unavailable IDs return insufficient evidence. Graph and search use `askQuestion` then Overview `section=ask`. Edge selection uses existing projected edges and selected-node inspector.

- [x] Test record-specific answers across source/proposal/task/alert/person, inaccessible IDs, search shortcut selection/explicit Ask, keyboard relationship inspection.
- [x] Run focused tests; expect missing contextual-answer and action failures.
- [x] Add edge hit targets and equivalent labeled relation buttons, scoped Ask, explicit page/view search shortcuts while preserving result keyboard behavior and graph pan/zoom.
- [x] Run focused tests and existing graph/interface tests; expect all pass.

## Task 5: Concise landing capability and architecture coverage

**Files:** `src/screens/LandingPage.tsx`, `src/index.css`.
**Interfaces:** Reuse existing landing layout and workspace URL links including Task 1 view state.

- [x] Add concise capabilities and evidence → approved commitments → attempts/history explanation; clearly distinguish implemented frontend, simulated processing and planned private/hybrid backend, agents/skills.
- [x] Preserve hero, theme control, How it works and workflow interactions. Check actual copy against spec and current code, format changed files.
- [x] Run `npm run typecheck`; expect exit 0. Inspect landing desktop/mobile in both themes during Task 6.

## Task 6: Integrated verification and localhost handoff

**Files:** local ignored artifacts, tests, this plan progress.

- [x] Run `npm run check` and `git diff --check`; expect all tests/typecheck/format/build pass.
- [x] Browser-check metrics, selected views/filters, Back/Forward/reload/dialog close, both risk identities, transcript form, People views, Member editing restrictions, graph navigation/edges/Ask, search shortcuts and landing content.
- [x] Inspect desktop/mobile light/dark, overflow, semantic contrast, long/empty records and unchanged source/graph interactions. Use isolated browser state, preserve user's demo data.
- [x] Fresh whole-change review against spec and pre-task snapshots; fix important findings with regression tests.
- [x] Verify existing teammate backup ref unchanged and local diff scope. Show running localhost; no Git integration.

## Verification record — December 5, 2026

- Full suite: 113 tests across 17 files passed; TypeScript, repository formatting and production build passed after the review fixes.
- Browser: persistent view/filter routes, Back/Forward/reload, nested evidence return, direct transcript submission/reload, distinct financial/blocker risk details, historical risk controls, People table/cards, Manager/Member controls, graph pointer-edge inspection, pan/zoom/reset/fullscreen and contextual Ask.
- All six workspace pages and landing checked at 390px in both themes. Proposal, commitment and People summaries fit their 356px panel; no horizontal overflow. Desktop checked at 1440px.
- Rendered status text contrast: tested light labels 4.59–4.88:1 and dark labels 6.03–8.35:1. Progress/category tokens retain readable contrasting backgrounds.
- Fresh independent code review completed; access filtering, routed form state, historical risk treatment, mobile table sizing and partial-baseline display findings fixed. Nine additional regressions failed before fixes and passed afterward.
- Build succeeds with Vite's advisory for the approximately 518 kB JavaScript bundle. No code splitting or dependency changes introduced for this scoped UX task.
- HEAD and teammate backup refs unchanged. No commits, pushes or remote changes. Preserve local work and review artifacts pending user review.
