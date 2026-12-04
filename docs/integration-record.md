# Preservation and integration record

Date: December 4, 2026 (Asia/Dhaka).

## Original work

The fetched remote repository had one branch, main, and one original commit: `e413a3bacdf25cb8521c166adda8df7298aff6e0` ("first commit", authored by Sajid). Local main and the approved work's branch, worklore/local-rebuild, had that same base. No new upstream edits existed at the initial inspection.

Before committing or integrating the approved changes, the exact original commit was pushed to [backup/teammate-original-2026-12-04](https://github.com/YeamimHossainSajid/Worklore/tree/backup/teammate-original-2026-12-04). Remote verification confirmed that SHA and confirmed main was still unchanged. Because the commit is identical, every original file, blob, author record and ancestor is preserved exactly. Keep this branch permanently and never use it for further development.

An additional local Git bundle of the original references and hashes of the approved source were recorded in ignored integration audit files. These local audit artifacts contain no new application functionality and are not required for a fresh build.

## What the approved implementation changes

| Area                   | Original work retained or evolved                                                                                                                                                                                                                                                                       |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Product scope          | The six existing workspaces, landing page, project/role previews, evidence-to-review-to-task workflow, memory, people, detective signals and simulated integrations remain.                                                                                                                             |
| Graph component        | `src/components/CompanyKnowledgeGraph.tsx` is replaced by `src/screens/GraphPage.tsx`, `src/ui/graphModel.ts` and `src/screens/graph.css`. Record types, search, view filters, selection, connections and zoom remain, with all visible records, directed links, pan/fit and workspace sizing controls. |
| Search component       | `src/components/QuickFindModal.tsx` is replaced by the scoped `SearchDialog` in `src/App.tsx`, shared record navigation and overview memory queries. Search now opens specific permitted records and supports keyboard navigation.                                                                      |
| Status components      | `src/components/StateBadges.tsx` is replaced by shared status rendering in `src/ui/primitives.tsx` and contextual details. Proposal, execution, validity, visibility and ingestion states remain; the user explicitly requested replacing filled badges.                                                |
| Domain/state           | Browser-domain modules make review, revisions, permissions, persistence and simulated delivery consistent. The existing concept remains a frontend demonstration, with honest limitations and regression coverage.                                                                                      |
| Source/config/docs     | Existing screens and entry points are improved; tests, CI, license/disclosure, documentation and ignore rules are added.                                                                                                                                                                                |
| Generated/vendor files | 5,983 originally tracked dependency files, three original dist files and one TypeScript build-cache file stop being tracked on the new version. They remain exactly preserved in the original branch/history; dependency installation and build reproduce the required current artifacts.               |

No application source is changed during this integration task. Approved source hashes are compared again before publication. Current documentation and a Node version declaration are added/updated for integration and hosting clarity. The clean-export check exposed a five-second UI-test timeout under default parallelism: the same UI file passed in isolation, and all 57 tests passed with two workers. Test concurrency is now bounded to two workers without raising timeouts or weakening assertions.

The clean export also exposed Windows Git line-ending conversion: staged source used LF, but the archive received CRLF and failed Prettier's checks. `.gitattributes` now declares LF text checkout consistently across platforms, preserving the approved source content and making fresh Windows checkouts agree with CI formatting.

## Integration safeguards

The integration plan requires a fresh upstream check, a fast-forward of main and a normal push. The original commit must remain an ancestor of the new main. Any new remote changes must be reviewed before proceeding; a functional conflict requires the user's decision. No reset, history rewrite, force push or backup deletion is permitted.

Earlier rebuild/UI review documents describe their historical local-only verification stage. The user's later explicit approval authorizes this integration; those historical notes are not the current publication policy. See [the integration contract](superpowers/specs/2026-12-04-safe-main-integration.md), [execution plan](superpowers/plans/2026-12-04-safe-main-integration.md) and [deployment instructions](deployment.md).
