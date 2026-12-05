# Publication verification — December 5, 2026

## Scope

This publication includes the approved local presentation and clarity improvements accumulated since `036cf59`: direct work-view navigation, compact information tables, preserved feature access, landing explanations, source previews, overview styling, contextual memory, and graph routing/viewport fixes. The accompanying design and implementation records remain in `docs/superpowers/`.

The final requested adjustment only softens the shared yellow backgrounds and keeps the **0 proposals** number in its semantic yellow. No additional application layout or interaction changes were made for that adjustment.

The proposed readable-size graph opening was withdrawn at the user's request. **The prior fit-every-record opening is retained.** The graph screen and model were checked against the pre-adjustment local copies and matched byte-for-byte. Fitting a large history necessarily produces small nodes; the existing zoom, record browser, isolation, and fullscreen controls remain available. This release does not claim that every label in a large graph is readable simultaneously.

## Automated checks

`npm run check` completed successfully on the publication source:

| Check                 | Result                                    |
| --------------------- | ----------------------------------------- |
| Vitest                | 121 tests passed across 19 files          |
| TypeScript            | Passed                                    |
| Prettier              | Passed                                    |
| Vite production build | Passed; static output generated in `dist` |
| Whitespace            | `git diff --check` passed                 |

The suite exercises review and execution gates, stale updates, project/role visibility, navigation, contextual answers, source previews, compact tables, people views, graph layout/routing, viewport resizing, and preserved pointer/keyboard controls. The test count is not a code-coverage percentage or a production-readiness claim.

## Focused browser checks

Checks used an isolated Chromium session against `http://127.0.0.1:5173/`; the user's existing demo data was not reset.

- At **1440 × 900**, **1366 × 768**, and **390 × 844**, every graph node was inside the initial canvas bounds, clear of its controls. The graph panel fit the screen without page scrolling.
- Existing **Fit all records** and **Reset graph zoom** controls still worked; selecting `PROP-201` and **Isolate connections** still opened the focused graph view.
- The populated Alpha sample was checked separately: **2 proposals, 4 open commitments, 3 risk signals, and 3 readable sources**. Seed data was unchanged; no counts were hard-coded to zero.
- Project Beta supplied a real zero-proposal state. In both themes, the zero matched the existing warning foreground and hover used the softened background.
- Both themes were visually inspected. Proposal number contrast against the new background measured **4.89:1** in light mode and **8.49:1** in dark mode. These measurements concern this color pair, not a complete accessibility audit.
- README screenshots were refreshed from the current light-theme UI at **1440 × 1000**. The graph image intentionally shows an isolated proposal, not the default full-graph overview. See [capture details](images/README.md).

| Token                                 | Light     | Dark      |
| ------------------------------------- | --------- | --------- |
| Existing warning foreground           | `#91600b` | `#f4ce82` |
| Warning and proposal-hover background | `#f8f3e7` | `#373227` |

The shared warning background also applies to existing yellow status badges, including badges inside the graph; graph geometry, initial fitting, routing, and interactions are unchanged. The other semantic color tokens and the cards' content, typography, layout, and destinations were preserved.

## Publication safeguards

Before publication, remote `main` was verified at `036cf59da9cadbe9eb1b8d57da9ab2930d269644`. The original teammate branch, `backup/teammate-original-2026-12-04`, was verified at `e413a3bacdf25cb8521c166adda8df7298aff6e0`. The publication uses a normal fast-forward and non-force push; the backup branch is not edited or deleted.

No dependency, lockfile, build-runtime, CI, deployment, or environment changes were needed. A targeted credential-pattern scan found no private keys or recognized token patterns in the publishable files. This is a focused safeguard, not a comprehensive security audit.

## Known limits

- Vite reports the existing advisory for a minified JavaScript chunk larger than 500 kB (approximately 521 kB). The build succeeds; this color adjustment does not introduce dependencies or change bundle architecture.
- The development browser logged an existing missing `favicon.ico` request. It did not prevent the tested workflows; no unrelated icon changes were added.
- Browser-local permissions, AI, model routing, email, and external tool connections remain prototypes or simulations as described in the README.
- Local checks do not by themselves verify a Netlify deployment. The repository's CI checks the pushed commit separately.
