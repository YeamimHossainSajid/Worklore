# Worklore UI refinement — local review guide

December 4, 2026. This revision is for local review only. No commit, push or deployment was made.

## What changed

| Your request                    | Implemented result                                                                                                                                                                                                                                              |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Restore useful original styling | Warm white/stone light surfaces, charcoal dark surfaces, blue primary actions, graphite secondary controls. Green, amber and red communicate outcomes rather than decorate the page. Inter is used consistently.                                                |
| Reduce scrolling                | The sidebar's upper area scrolls independently; Demo, Settings and Account remain at the bottom. Sidebar collapse gives content more room. The graph uses a pan/zoom canvas, without scrollbars. Long record lists and dialog content still scroll when needed. |
| Clarify the graph               | Readable nodes, fixed lane labels, arrowheads, separate connection ports, paths routed around node interiors, and selection emphasis. Pending versus applied relationships and direct citations have explicit labels. Outbox links are included.                |
| Better dropdowns                | Shared themed Radix Select controls for project, role, status, visibility and other choices. The editable owner field has themed suggestions while retaining arbitrary and empty names for review. Native date inputs remain date inputs.                       |
| Navigation and account          | Distinct Demo & sample data, Settings, and Account panels. Settings adjusts appearance/navigation; Account explains the local preview identity and sign-in boundary. Mobile navigation exposes all six workspaces and utilities.                                |
| Search                          | Header search control, focused input, a short suggestion list, matching-record counts, arrow-key selection, Enter to open, Escape to close, and scoped results. Suggestions are labeled as suggestions, not claimed to be recent.                               |
| Icons and hierarchy             | Consistent Lucide line icons; decorative status dots removed; tighter spacing and clearer control hierarchy.                                                                                                                                                    |
| Replace filled status pills     | Unboxed text with small meaningful line icons. The status remains readable without relying on color alone.                                                                                                                                                      |
| General cleanup                 | Clearer metric labels, long source names wrap, mobile outbox actions sit below the content, old graph styles removed, keyboard focus preserved when graph panels disappear.                                                                                     |
| Preserve functionality          | Existing source ingestion, review, revision, task, people, outbox, memory, role/project and persistence flows retained. Domain/store logic remains unchanged in this refinement.                                                                                |

## Try the updated experience

1. Open **http://127.0.0.1:5173/** and enter the workspace. Compare light and dark themes. Collapse and expand the sidebar. Open Settings, Account and Demo separately.
2. Use **Ctrl/Cmd + K**. Search `SRC-0`, press Arrow Down and Enter to open the second result. Close it with Escape. Switching project or preview role resets the search scope.
3. Open **Knowledge graph**. Drag the canvas, or focus it and use arrow keys. Use +/−, Fit all, the percentage button, and the overview map. Fit all provides a structural overview; Browse records or Center selected restores readable scale.
4. Find `PROP-201`, press Enter, then choose **Isolate connections**. Inspect the source, earlier decision, task and risk relationships. **Show full view** restores every record in the current view. Hide the inspector to give the canvas more room.
5. Maximize, restore, minimize and expand the graph. Escape restores a maximized graph. In an open dropdown, Escape closes that dropdown first. Opening a record follows the existing navigation to that record's workspace.
6. Browse `OUT-02`: its direct links to `SRC-02` and `PROP-204` are now present. Choose Member to verify that restricted records disappear. Beta remains empty.
7. Review `PROP-201`, choose **Edit proposal**, and try Owner and Status. Owner suggestions support keyboard selection; you can still enter an unrecognized name or clear it for review. Cancel without saving if you want to preserve the sample.

## Verification

- Automated regressions cover scoped search, project selection, nested dropdowns, owner suggestions, sidebar collapse, distinct utility panels, graph controls/focus, all graph records, directional relationship labels, outbox citations, large-map fitting and paths avoiding node interiors.
- The final check passed all 57 tests, TypeScript, formatting and the production build. The full pre-existing functional suite remains in the check command. Snapshot copies are excluded from test discovery so the reported count reflects active tests only.
- Browser inspection covered all six workspaces, both themes, desktop and 390px mobile layouts, a short 1200×400 desktop, menu keyboard behavior, graph drag/zoom/fit, isolation, Member/Beta views and record navigation. Mobile sizing was emulated in the desktop browser; physical-device touch hardware was not tested.
- One fresh independent review found four material graph issues. All were fixed with failing-then-passing regressions. The minor misleading “recent” suggestion label was also corrected.

## Decisions and limits

- Reused the existing branch and implementation; no new worktree or rewrite of business logic. Keep the local work and evidence snapshot until approval.
- Added only Radix Select as a dependency, in the same component family as the existing Dialog. This increases the bundle modestly in exchange for established dropdown keyboard/focus behavior.
- Added optional graph isolation after visual inspection showed that a full history can obscure one decision's connections. It is a view of existing records, not a new business feature.
- The owner field retains free entry; it is not limited to the known employee list. Its popup closes before its parent dialog on Escape.
- The application remains a frontend demonstration. AI, authentication, server permissions, email and external task integrations remain simulated/planned exactly as documented.
- A large complete graph becomes small in Fit all. Individual record browsing restores readable size; the inspector shows full text. This is deliberate, rather than forcing the entire map into one permanently tiny layout.

The final fresh-reload check also caught and fixed a Vite development cache issue during in-place formatting. The watcher now waits 200ms for stable writes; a temporary write probe and fresh browser reload both passed.

Please review the local version before authorizing a commit or push.
