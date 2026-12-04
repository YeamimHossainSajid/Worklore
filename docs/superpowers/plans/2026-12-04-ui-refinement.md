# Worklore UI Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans inline, task-by-task. Steps use checkbox syntax. No commits or pushes until user approval.

**Goal:** Make the current Worklore frontend calmer, clearer and easier to navigate without losing working features.
**Architecture:** Preserve domain/store behavior. Refine shared presentation primitives and shell, replace graph layout/viewport interaction behind the existing scoped records, then verify the full application.
**Tech Stack:** Existing React/TypeScript/Vite, Lucide, Radix Dialog; add Radix Select for accessible themed menus only.
**Spec:** docs/superpowers/specs/2026-12-04-ui-refinement-design.md

## Global Constraints

- Existing local branch and uncommitted changes remain intact; no commit, push, deployment or backend/API/AI integration.
- All six workspaces and evidence → proposal → approval → task → follow-up workflow remain.
- Original warm-neutral/blue/charcoal direction; unboxed text statuses with meaningful icons; shared Inter typography.
- No graph scroll container, arbitrary record caps or hard-coded sample relationships. Preserve exact destinations and role/project isolation.
- Keep only necessary document/list scrolling. Upper sidebar scrolls independently; bottom utilities remain reachable.

## Review Focus

- Nested select inside a record dialog: selection and Escape must respect focus and leave the form intact (Task 1).
- Collapse, short height and mobile: navigation and account/demo/settings remain reachable (Task 2; browser checks).
- Search after role/project change: current scope only, Enter cannot select a stale result (Task 2).
- Graph with many records, same-column history and cross-column risk/outbox edges: nodes never overlap and connection direction remains truthful (Task 3).
- Maximize/minimize while changing project or opening a dialog: no trapped focus, overlay or stale selection (Task 3).

## File structure

Modify `src/ui/primitives.tsx` for status and field integration, create `src/ui/Select.tsx`, refine `src/App.tsx`, existing screens and `src/index.css`. Create `src/ui/graphModel.ts` for scoped graph assembly/geometry; replace only `GraphPage.tsx` presentation. Keep domain/store modules unchanged. Tests go in `src/test/ui-refinement.test.tsx` and `graph-layout.test.ts`; adapt existing native-select interactions to the new user-facing controls. Add a short review guide under docs.

### Task 1 — Consistent controls, palette and statuses

**Interfaces:** `AppSelect({value,onValueChange,options,label?,id?,disabled?,className?,aria-describedby?})`, options `{value,label,disabled?}[]`; Field injects its ID into AppSelect. Existing Badge signature remains compatible but renders unboxed statuses.

- [x] Write failing UI tests: Project dropdown opens a listbox, keyboard choice selects Beta, Escape restores trigger focus; proposal Status menu operates inside its dialog without closing the dialog.
- [x] Run focused tests; observe missing styled listbox behavior.
- [x] Add Radix Select, create shared wrapper, replace every visible native select (retain free-entry Owner behavior with themed suggestions), adapt existing selector tests.
- [x] Restore neutral/blue tokens, charcoal dark mode, Inter headings and understated status indicators. Verify the screenshot's filled dots/pills are gone in light/dark browser checks.
- [x] Run targeted and full tests; record results without committing.

### Task 2 — Navigation, account/settings and search

**Interfaces:** Existing workspace navigation unchanged. Shell adds local `collapsed`, `settings`, `account`, `demo` UI states; no account credentials or backend. Search remains scoped and calls `navigation.openRecord`.

- [x] Write failing tests: sidebar collapse retains accessible navigation; Settings and Account open distinct useful panels; Account explains demo sign-in boundary; Ctrl+K focuses search and ArrowDown/Enter opens exact matching record; role change resets search scope.
- [x] Run tests and confirm failures, then implement shell structure and command-palette behavior. Keep upper sidebar scroll separate from pinned utilities.
- [x] Reduce decorative icon/spacing noise, align filters and headings, make page counts explicit (pending proposals versus failed updates; ready text versus unsupported source records).
- [x] Run tests and inspect short desktop/mobile layouts, focus restoration and settings behavior. Record evidence.

### Task 3 — Clear navigable knowledge graph

**Interfaces:** `buildGraph(view)` produces nodes `{id,title,kind,state,column}` and edges `{id,from,to,label,proposed}` from permitted records; `layoutGraph(graph)` assigns non-overlapping positions and directional paths. GraphPage owns viewport transform, filter/search, selection, inspector and maximize/minimize UI state.

- [x] Write failing UI tests for maximize/restore/Escape, minimize/restore, record browser selection and opening the exact source. Write graph tests preserving every record, outbox links, truthful proposed/applied labels and non-overlap with many records.
- [x] Run focused tests; confirm expected failures.
- [x] Implement graph model and gutter routing; build pan/zoom viewport with arrowheads, explicit controls, keyboard alternative, minimap and collapsible inspector. No graph library needed.
- [x] Run targeted and full tests; browser inspect all/filtered/empty/Member graphs, desktop/mobile, drag/zoom/fit/fullscreen, and nested record dialogs.

### Task 4 — Complete verification and local handover

- [x] Run `npm run check` (tests, types, formatting, build); inspect git whitespace and ensure HEAD/remote unchanged.
- [x] One fresh read-only review against spec, plan, pre-refinement snapshot and working source. Fix material findings test-first; document remaining minor suggestions.
- [x] Update README/demo guide for controls and theme; inspect each workspace in light/dark and small/large layouts. Leave localhost running and show it to the user.
- [x] Keep the branch and evidence ledger until user approves committing/pushing. No integration action.

## Self-review

All ten user points map to Tasks 1–4. Task 1 supplies the controls used by Tasks 2/3; graph consumes unchanged permission projections. Tests cover new behavior; visual spacing/colors are verified through rendered inspection rather than source-text assertions. User explicitly requested implementation after the focused plan, so proceed inline without another permission pause.
