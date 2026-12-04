# Worklore UI refinement

## Intent and constraints

Refine the existing local implementation using the user's ten-point feedback. Keep all six workspaces, domain commands, permission/project projections, evidence links and regression fixes. No commits, pushes or deployment. This is frontend presentation work, not a new product or backend. Use the existing branch and preserve its uncommitted progress.

## Comparison and chosen approach

The original HEAD uses warm gray surfaces, blue actions, charcoal dark mode, semantic graph node accents, graph presets and a side inspector. It also uses capped/hard-coded graph records, undirected crossing lines and a scroll container. The current working tree fixes data integrity and precise destinations, but uses a heavy navy sidebar, filled status pills, a five-column graph with no arrowheads, and oversized vertical spacing. Its sidebar scrolls as a whole and Settings/About open the same panel.

Restoring the old source wholesale would discard correctness fixes. Another full redesign would add unnecessary risk. The chosen approach is a focused presentation-layer refinement: reuse the original palette direction and useful graph controls while keeping current state and access logic. This is the assistant's implementation choice under the user's explicit request to inspect, plan, then implement.

## Design decisions

- Warm neutral light surfaces: white canvas, #F7F7F5 sidebar, #37352F text. Charcoal dark surfaces: #191919 canvas, #202020 sidebar, #252525 panels. Primary blue #1F6FB2 (lighter accessible blue in dark mode), graphite secondary actions, restrained green for completed work. Amber/red express attention and failure, never decoration.
- Replace filled dot/pill statuses with compact unboxed text and small meaningful line icons. Use explicit labels so state is never color-only. Keep one Lucide stroke family, 16–20px controls, no decorative status dots.
- Keep Inter typography, reduce oversized headers/empty space, preserve comfortable 14–15px reading and 40–44px controls. A normal document scroll remains where content genuinely needs it; do not add independently scrolling cards.
- Sidebar: independently scrollable upper navigation, fixed lower Demo / Settings / Account area, collapsible desktop rail, mobile drawer. Account is explicitly a demo identity; explain unavailable sign-in without collecting credentials or pretending to authenticate. Settings controls appearance; Demo explains simulation and owns reset.
- Search: one consistent header search trigger and focused command palette. Search input autofocus, arrow keys navigate, Enter opens the exact record, Escape closes and returns focus. No huge unfiltered list on opening; show a small labeled suggestion set and all matching results when querying.
- App-style select menus use a shared themed Radix Select wrapper. Add only this dependency: it avoids a bespoke keyboard/typeahead/focus system and is consistent with the existing Radix Dialog. Official reference: https://www.radix-ui.com/primitives/docs/components/select . Preserve labels, disabled states, form behavior and role/project changes.
- Graph: pan/zoom viewport without graph scrollbars, readable 232px nodes, directional arrowheads and typed labels in the inspector. Route connections through column gutters, with distinct ports and channels; proposed edges are dashed. Restore all/current-work/risk focus controls, outbox nodes, search and side inspection using only scoped data. No record caps or invented relationships.
- Graph controls: fit all, readable scale, zoom, maximize/restore and minimize/restore; inspector can collapse. Selecting/browsing a node centers it at a readable scale. Keyboard panning and a record browser provide alternatives to dragging. Mobile keeps the canvas and controls accessible, with an optional record list and inspector that does not widen the page.

## Acceptance

The ten requested areas map to shared tokens/statuses, sidebar/search/settings, selects, graph and an application-wide responsive pass. Existing 43 tests must remain green. Add behavior tests before implementing custom selects, search keyboard flow, navigation controls and graph controls/relationships. Check actual desktop/mobile light/dark rendering, short-screen sidebar behavior, source/review/outbox dialogs, fullscreen Escape, zoom/pan and role/project transitions. Perform one fresh whole-change review. Leave the localhost demo running; disclose any remaining issue instead of claiming perfection.
