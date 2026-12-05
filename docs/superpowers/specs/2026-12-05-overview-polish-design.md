# Overview visual polish

The user authorizes a creative visual update to Overview only and explicitly requires all previously approved improvements to remain intact. Keep this local for review; do not commit or push.

## Direction

- Give the four existing metrics distinct, quiet tints from Worklore's current theme: pending = amber, active commitments = blue, risk signals = red, readable sources = violet. Labels, totals, definitions and destinations remain unchanged. Active blue describes ongoing work, not completion.
- Improve “Worth a closer look” with a clear header icon, inset signal cards, severity-colored side borders, persistent blue title links, and larger arrow targets. Preserve full impact text, severity labels, evidence references, ordering, empty states and disclaimers.
- Strengthen the existing Overview review links and arrows. Keep plain, non-clickable headings visually distinct from links.
- Make the existing Ask panel friendlier with a small Lucide bot icon, soft brand tint, a comfortable input and clearer prompt buttons. Preserve all retrieval behavior, role/project scoping, citations and demo disclosures.

## Approaches considered

A full dashboard rearrangement would disturb the approved layout and exceed the user's scope. More saturated full-color cards would add noise. Use the existing layout, restrained semantic accents and local component styling instead; these are implementation choices under the user's request to use creative judgment.

## Boundaries

Only edit `src/screens/CommandPage.tsx` and create `src/screens/overview.css` for product changes. Every new CSS selector is scoped below `.overview-page`. Do not edit shared CSS, primitives, navigation, data, domain logic, graph, Sources, landing or other screens. No new dependencies. Verify existing file hashes to prove earlier work was retained.

## Acceptance

Readable in both themes; no horizontal overflow at 360, 390, 768 or 1440px. Existing metric, review, risk, question and citation actions still work. Text and icons supplement color. Check real screenshots and color contrast; run the existing full checks.
