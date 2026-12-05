# Knowledge Graph Visibility and Routing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Fit the graph into the available screen and make its connections easier to trace without changing the nodes or interactions.

**Architecture:** Graph-only flex sizing and a measured initial camera. Keep layout coordinates intact; extract deterministic, obstacle-aware orthogonal connection routing using existing row and column gaps.

**Tech Stack:** Existing React, TypeScript, CSS, Vitest and Playwright CLI; no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-05-graph-visibility-routing-design.md`

## Global Constraints

- Local only; no staging, commits, pushes or destructive Git operations.
- Preserve every existing node, edge, layout coordinate, node size, interaction and all unrelated working-tree changes.
- Retain the user's saved demo data. Browser mutation checks use an isolated test session.

## Review Focus

- Initial ResizeObserver timing and later window/sidebar/fullscreen resizes must not unexpectedly reset a manually moved camera.
- Short/mobile viewports must retain accessible controls and a usable canvas.
- Dense and same-column connections must remain distinct and avoid all node interiors.
- Empty/single-record/filtered graphs must fit without invalid coordinates.
- All edge identities, labels, directions and mouse/keyboard inspection must survive routing changes.

## Task 1: Available viewport and initial fit

**Files:** `src/screens/graph.css`, `src/screens/GraphPage.tsx`, `src/ui/graphModel.ts`, `src/test/graph-viewport.test.tsx`, `src/test/graph-layout.test.ts`.

**Interfaces:** Extend `fitGraph(layout, size, insets?)` to honor optional actual `bounds`; existing size-only calls remain supported. All camera controls continue to consume `{x,y,scale}`.

- [x] Reproduce document/panel overflow and initial offscreen nodes in the local browser.
- [x] Add failing tests for fitting nonzero content bounds, delayed first measurement and retaining a manually changed camera after resize.
- [x] Add graph-only flex sizing, tight content bounds, first-measured initial fit and a camera-fit intent flag. Retain current pan/zoom handlers, with only bookkeeping for automatic fit intent.
- [x] Run `npm test -- src/test/graph-viewport.test.tsx src/test/graph-layout.test.ts src/test/graph-navigation.test.ts` and remeasure actual browser bounds.

## Task 2: Connection routing

**Files:** `src/ui/graphRouting.ts`, `src/ui/graphModel.ts`, `src/test/graph-routing.test.ts`.

**Interfaces:** `routeGraphEdges(nodes, edges)` returns every original edge with orthogonal `points` and rounded SVG `path`; `layoutGraph` keeps node coordinates exactly and includes actual content `bounds`.

- [x] Add failing cases for dense Outbox routes, same-column/parallel relationships, path bounds and avoidance of unrelated node interiors.
- [x] Allocate ports by endpoint direction and opposite-node order; choose clear row-gap routes and gutter tracks by distance and existing segment congestion. Keep every edge and its metadata.
- [x] Run graph model/navigation/routing tests and inspect the paths visually at readable zoom and initial fit.

## Task 3: Integration verification

- [x] Run `npm run check` and `git diff --check`.
- [x] Verify graph-only changes against the saved task baseline. Check desktop, laptop and mobile portrait; both themes; reset, zoom, pan, edge/node inspection, isolate, minimap, fullscreen and restore.
- [x] Request one fresh review of this task's diff; address material findings and rerun affected checks.
- [x] Open the existing localhost demo for review without resetting its data. Leave all changes uncommitted.

## Verification result

- 121 tests across 19 files passed. The final viewport test file was rerun after correcting a test API type annotation/options issue; all 3 tests passed.
- TypeScript, repository-wide Prettier check, production build and whitespace checks passed. Vite retains its existing nonblocking 500 kB bundle advisory (current entry: 521.02 kB).
- Browser: no document scroll and no clipped nodes at 1440×900, 1366×768, 1920×1080 and 390×844. Drag, wheel, middle drag, keyboard pan/Home, fullscreen/restore, record browse, mouse route inspection and both themes verified. Overview remains outside the graph-specific flex sizing.
- Short windows (320×568 and 844×390) retain a usable canvas and may scroll; Fullscreen fits both. The existing 320 px header width issue outside the graph is unchanged.
- Fresh review identified active-filter framing and synchronous routing cost; both fixed and verified RED→GREEN. The 59-node/109-edge local benchmark improved from 1240 ms to 316 ms; timings vary by device.
- Existing selected-node recentering and isolated-view refitting on resize preserved deliberately, as required by the user's interaction constraint.
- Existing user demo reopened without resetting data: 30 records / 45 connections, zero clipped records, document height equals the 925 px viewport.
- No staging, commit or push. HEAD and teammate backup branch remain unchanged. Prior uncommitted work remains in place.
