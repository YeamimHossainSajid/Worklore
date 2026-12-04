# Worklore: visual clarity and navigation

## Scope and direction

The user authorized inspection, planning, implementation and local verification of three focused UX improvements. Keep the current theme, domain behavior, permissions, simulated integrations and graph layout. Do not commit, merge or push until the user reviews the local result.

## Findings and alternatives

- People cards repeat counts in prose and metrics while departments have the same muted styling as supporting text. Task status is embedded in a link; four draft actions look identical.
- The graph already allows dragging empty canvas, but has no wheel zoom. It needs clearer controls and recovery, not another layout redesign.
- The landing process is a prose list and has no separate workflow examples.

Plain text alone leaves too much scanning work. Filled colored cards or large status pills would overpower the interface and repeat an earlier rejected design. Use compact icon-and-text status labels, lightly tinted department labels and structured actions instead.

## Visual system

- Green: completed, applied, approved or successfully synchronized.
- Burnt orange: work in progress. Yellow/ochre: pending, draft, review or attention needed.
- Red: current failure, blocker, error or high severity. Historical rejection/supersession stays neutral.
- Blue/violet/slate identify departments, with names and icons. Department color never implies employee performance.
- Labels and distinct icons accompany color; verify text contrast in both themes. Keep the existing unboxed status treatment.
- Keep the page-level limitation about visible project records, and the full summary in person details. Cards use concise metrics instead of repeating the summary.

## Graph interaction

Preserve node positions, links, selection, inspector, filters, isolation and browse controls. Left-drag empty canvas to pan; middle-drag anywhere to pan without selecting nodes. Wheel zoom anchors to the pointer without modifier keys. Buttons and keyboard controls remain available. The existing overview map shows location and allows repositioning. Fit frames visible records; Reset view clears filtering/isolation and frames the full graph. Explain controls in short visible help. No node-position editing or new graph library.

## Landing communication

Show four steps: add source, inspect proposed change, decide, follow through. Clearly identify the user and Worklore responsibilities. Add three concise, selectable examples using existing demo records: deadline change, missing owner, and stale task version. Each shows user action, product response and outcome, and opens the corresponding existing demo. Opening an example must not reset data or approve anything. Keep frontend/simulation disclosure and the theme switcher.

## Acceptance

- Role/category labels and task states scan clearly without relying on color alone.
- Every existing conversation draft action still opens its editable outbox item.
- Drag, wheel, node click, fit, reset, minimize/maximize and keyboard graph controls work together.
- Landing examples describe real features and navigate to the correct existing records.
- Desktop/mobile and both themes remain usable, with no horizontal page overflow.
- Existing tests, new behavioral tests, formatting, typecheck and production build pass; final independent review checks regressions.
