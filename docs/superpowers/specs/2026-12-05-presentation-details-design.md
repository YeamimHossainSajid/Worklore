# Worklore presentation details

The user selected **“You do the work. We keep the lore.”** and authorized completing the previously proposed small refinements. Show localhost first; do not commit or push until review approval.

## Scope and approaches

- Replace the landing headline with the exact selected wording; keep its two-sentence hierarchy and blue emphasis on “lore.” Match the browser title and README tagline. Adjust headline wrapping only if needed.
- Give the existing graph more canvas space through a compact graph-only page header, tighter outer padding and a larger normal workspace. Use the available width on large screens. Keep node layout, pan/zoom, selection, filters, fit/reset, inspector, minimization and maximization behavior unchanged.
- Make the existing maximize button visibly labeled **Fullscreen**, with the existing blue theme and a border. Use **Restore** when maximized. Do not add browser Fullscreen API behavior.
- Present Sources excerpts as clearly labeled, consistently spaced previews with word-safe truncation. Normalize whitespace and leading Markdown headings only in the preview; retain original source content in details. Unsupported files keep their existing explanation.
- Give source titles persistent blue link styling, an arrow, and underline on hover/focus. Keep the existing single title button; do not make the whole card a second interactive surface.

The alternatives were a graph redesign and fully clickable source cards. Both add unnecessary interaction changes. The selected approach is the narrow visual refinement proposed in conversation, now authorized by the user.

## Verification

Verify short, multiline, Markdown and long source previews without fabricated summaries or needless ellipses. Run existing source navigation and graph interaction regressions. Check new headline wrapping, graph dimensions and controls, and source cards in both themes at desktop/mobile widths. Preserve core code and dependencies. Leave the verified localhost demo running, uncommitted and unpushed.
