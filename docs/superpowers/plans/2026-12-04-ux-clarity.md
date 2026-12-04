# Worklore UX clarity implementation plan

**Goal:** Make existing information, graph navigation and landing workflows easier to understand without changing the product's core behavior.

**Spec:** [Design](../specs/2026-12-04-ux-clarity-design.md)

**Architecture:** Existing React/TypeScript components and CSS tokens; small shared semantic-label and graph-transform helpers. No dependencies or domain/state schema changes.

**Constraints:** Local branch `worklore/ux-clarity`; no commit/push. Preserve original backup branch and all existing features. Use the current checkout for the existing localhost server. Implement inline with one fresh final review.

## Task 1: Semantic visual hierarchy

Files: `src/ui/primitives.tsx`, new `src/ui/semantics.tsx`, `src/screens/PeopleHistoryPage.tsx`, person section in `src/ui/RecordDialog.tsx`, `src/index.css`, new `src/test/ux-clarity.test.tsx`.

1. Write behavioral tests for status distinctions, departmental search, separated task states and each draft action. Run and observe the missing behavior.
2. Define explicit state tones and icons, accessible department labels, compact people metrics and descriptive draft actions. Preserve exact action keys and permissions.
3. Run focused tests and relevant existing interaction tests. Expected: all pass, including history/task/outbox navigation.

Interface: shared `Badge` gains a progress tone; existing tones remain compatible. `DepartmentLabel` is shared between cards and details. All text remains accessible.

## Task 2: Natural graph controls

Files: `src/screens/GraphPage.tsx`, `src/screens/graph.css`, new `src/ui/graphNavigation.ts`, new `src/test/graph-navigation.test.ts`, interaction tests.

1. Write failing tests for pointer-anchored zoom, zoom bounds and reset after isolation/filtering.
2. Implement non-passive viewport wheel handling, plain background/middle-button pan, pointer cleanup and visible reset/help. Preserve node selection, map, inspector and keyboard shortcuts.
3. Test geometry, wheel consumption, node selection, restore and existing graph tests. Expected: pointer anchor is stable; zoom stays bounded; full graph returns without resetting workspace data.

Interface: graph transform helper consumes `{x,y,scale}` and a viewport-relative anchor; graph layout/data remain unchanged. Node state can reuse Task 1's `Badge`.

## Task 3: Landing process and workflow examples

Files: `src/screens/LandingPage.tsx`, `src/index.css`, interaction tests.

1. Write failing tests for workflow switching and correct record destinations without altering existing task state.
2. Build a compact four-step process and accessible three-example selector, using existing records and explicit user/product/outcome labels.
3. Run landing and existing theme/navigation tests. Expected: links work and demo/simulation claims stay accurate.

Interface: examples use current navigation/setRole; no new operations or simulated domain behavior. Shared status labels use Task 1 semantics.

## Task 4: Verify and review

1. Run `npm run check`. Expected: tests, TypeScript, formatting and production build pass.
2. Browser-check desktop and mobile, both themes, all six areas; check graph drag/wheel/selection/fit/reset/minimize/maximize and people draft actions. Measure semantic text contrast.
3. Obtain one fresh read-only review of the working diff. Address important findings with regression tests and re-run affected checks.
4. Leave localhost running for user review; report verified results and any limitations. Do not commit or push.

**Review focus:** wheel listener lifecycle after minimizing/filtering; pointer capture and node selection; graph fit at extreme sizes; keyboard focus during reset/maximize; department fallback; status accuracy; layout at 360px; workflow examples after demo state changes; avoid implied real AI/email.

## Verification results

Completed locally on 4 December 2026, on `worklore/ux-clarity`. The results below record the local-review checkpoint before publication approval.

- `npm run check`: 71 tests passed; TypeScript, formatting and production build passed.
- Browser: all six workspace areas and the landing page checked at 1440, 768, 390 and 360px in both themes, with no horizontal page overflow.
- Semantic text contrast on the tested backgrounds: minimum 4.586:1 in light mode and 6.031:1 in dark mode. Icons and text accompany colors.
- Graph: plain drag, middle drag over a node, pointer-anchored wheel zoom, node selection, fit/reset, inspector, minimize/restore and maximize tested. Reset closes the inspector and fits every visible node on desktop/mobile.
- People: department search, task navigation and all four editable conversation draft actions covered. Full summary stays available in details.
- Landing: all three examples navigate to their existing records without changing workspace data. Removed-source examples are disabled with an explanation; static badges are identified as example starting states.
- Fresh independent review completed. All findings addressed, including historical status tones, stale draft cues and mobile graph help.
- Core domain/data/store code and dependencies unchanged. Main and the teammate backup remain untouched. Changes are uncommitted; nothing has been pushed.

Local review URL: <http://127.0.0.1:5173/>.

## Publication approval

After reviewing the localhost demo, the user explicitly approved publishing this implementation to `main`, requested a refreshed README and fresh checks, and required the original teammate backup to remain intact. This supersedes the local-only constraint above for the publication step. Use a normal, non-forced push; do not delete any branch.
