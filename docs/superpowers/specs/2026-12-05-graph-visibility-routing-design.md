# Knowledge Graph visibility and connection routing

## Scope

Implement the user's two graph-only fixes locally: fit the entire graph panel into the available screen, open with all records centered, and reduce overlapping connections. Preserve all prior uncommitted improvements. No commit, push, new dependency, node redesign, node reordering, feature removal, or changes to other screens.

## Findings and approach

The panel currently uses almost the entire window height in addition to the header and toolbar. Initial positioning opens at 100%; Fit includes large empty margins. Long connections all use top-of-graph tracks, then converge in narrow, globally allocated vertical channels.

Use a graph-only flex layout that allocates the space remaining after the existing header, controls and footer. Fit on the first measured canvas size using actual node and route bounds, keeping room for lane labels and zoom controls. Retain manual navigation after the user pans or zooms; do not repeatedly reset their camera on resize.

Keep the exact existing node coordinates and sizes. Route connections through available row gaps and column gutters with locally spaced channels, sorted endpoint ports, congestion penalties and small rounded corners. Retain every edge, its direction, label, proposed/recorded treatment and inspection action.

## Alternatives considered

- Retaining global overhead routes would leave the identified Outbox bottleneck.
- Reordering nodes, widening columns or hiding edges would violate the requested scope.
- Local obstacle-aware orthogonal routing fits the existing graph and needs no library. This is an implementation choice, not a new product design.

## Readability constraint

The initial view uses the largest scale that fits every record and connection. A large fixed-layout graph cannot simultaneously fit and show every label at full reading size. Existing zoom, browse, selection, fullscreen and fit controls remain available; no artificial tiny scale or additional empty fit margins.

## Acceptance

- At ordinary desktop/laptop and mobile portrait sizes, panel bottom and controls remain inside the viewport without document scrolling. Very short windows retain a usable minimum canvas with page scrolling; Fullscreen fits these windows. Fixed page controls and an all-record map cannot both occupy a near-zero remaining height.
- First open and Reset show every record centered outside the lane/control overlays.
- Manual pan, wheel zoom, middle drag, keyboard navigation, node/edge inspection, isolation, minimap and fullscreen still work.
- Every original node and edge remains; routes avoid node interiors and reduce concurrent near-overlap in the Outbox gutter.
- Light/dark theme, role/project scope and existing functionality remain intact.

## Preserved behavior

Selected nodes still recenter on resize and isolated views still refit on resize, as before this task. Manual navigation in the unselected full view stays in place. The user explicitly asked to preserve existing interactions, so these existing selected-view behaviors are retained.
