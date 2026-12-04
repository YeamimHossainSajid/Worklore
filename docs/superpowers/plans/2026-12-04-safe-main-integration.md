# Safe Main Integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Preserve the teammate's exact original repository remotely and publish the approved, verified Worklore implementation on main without rewriting history.

**Architecture:** Create and verify a backup reference before committing the approved local changes. Since the fetched remote main is the local base, use a fast-forward integration, retaining the original commit as an ancestor. Re-fetch before publishing and stop to review any newly arrived commits.

**Tech Stack:** Git, GitHub CLI, PowerShell, Node.js 24, npm, React, TypeScript, Vite, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-04-safe-main-integration.md`

## Global Constraints

- Preserve `e413a3bacdf25cb8521c166adda8df7298aff6e0` exactly on `backup/teammate-original-2026-12-04`.
- Never delete or update the backup after creation; never reset or force push.
- Preserve original history and existing features; ask before resolving any functional conflict by removal or change.
- No new product functionality, real AI, backend, credentials or external integrations.
- Retain the approved source and local demo; only documentation/hosting reproducibility adjustments are in scope.
- Use the existing dedicated checkout and local rebuild branch; do not relocate or discard the approved working tree.
- User explicitly requested inspect, plan, then execute, including backup and main pushes; no additional generic approval gate is needed.

## Review Focus

1. Remote advances after inspection: fetch immediately before integration/push, verify ancestry and let normal push reject a race.
2. Backup accidentally captures modified files: create directly from the inspected commit; compare remote SHA and tree with the original.
3. Removed paths hide lost functionality: distinguish generated/vendor files from the three replaced UI components and verify their replacement behavior.
4. A clean checkout cannot build: install from lockfile in a separate exported source directory and run the full check under Node 24.
5. Hosting/environment assumptions or leaked secrets: inspect tracked configuration and source, verify static output and required environment, and report any inaccessible hosting settings honestly.

## Task 1: Preserve and compare

**Files:** Create this plan/spec and an ignored audit ledger in `.superpowers/sdd/2026-12-04-safe-main-integration/`.

**Interfaces:** Consumes fetched main SHA and existing dirty local branch; produces a verified remote backup and a file/feature change inventory.

- [x] Record branch/history/remote metadata and approved source hashes; inspect changes, deleted components and deployment files.
- [x] Create a local Git bundle of existing references as an additional recovery artifact.
- [x] Create backup from the exact original SHA, push only that branch without force, verify remote SHA/tree and original history. Expected: backup SHA equals the original, main remains unchanged.

## Task 2: Verify the approved implementation and deployment readiness

**Files:** Update `README.md`, `docs/submission-readiness.md`; create `docs/deployment.md` and integration audit notes; add a Node version file only if supported by host documentation. Bound test concurrency in `vitest.config.ts` and declare LF checkout in `.gitattributes` to resolve failures found by clean-export verification. Existing application source remains unchanged.

**Interfaces:** Consumes verified backup and current local implementation; produces a reviewed, reproducibly buildable source tree and explicit hosting requirements.

- [x] Review first-party diff and feature preservation mapping; scan source/configuration for actual secrets without printing matched values.
- [x] Correct stale local-only status and theme documentation; document build command, output directory, frontend limitations and hosting requirements without changing external service settings.
- [x] Stage only expected source/config/docs plus already-authorized generated-file untracking. Verify no private files, dependencies or build output are newly tracked.
- [x] Export the staged source to an ignored clean directory. Run `npm ci --ignore-scripts`, `npm run check`, dependency audit and static-output smoke checks. Expected: clean install, all tests/typecheck/format/build pass; investigate any audit findings before claiming readiness.
- [x] Get one fresh read-only integration/deployment review; resolve material issues and verify again if changes are required.
- [ ] Commit the verified approved implementation on worklore/local-rebuild. Expected: clean working tree and unchanged approved source hashes.

## Task 3: Integrate, publish and verify

**Files:** Git references and final integration record only; backup contents never change.

**Interfaces:** Consumes verified local commit and unchanged original remote main; produces remote main containing the approved implementation and original ancestor, alongside exact original backup.

- [ ] Re-fetch origin and compare SHA/ancestry. If remote changed, inspect every new change before proceeding; ask if any conflict requires a functional tradeoff.
- [ ] Fast-forward local main using `git fetch . refs/heads/worklore/local-rebuild:refs/heads/main` without force, then switch to main. This avoids temporarily checking out the original tracked vendor/build files over the running demo. Expected: no merge conflict, original commit remains an ancestor, approved tree is identical.
- [ ] Push main normally. Expected: fast-forward accepted; never bypass a rejection with force.
- [ ] Verify both remote SHAs, ancestry, file inventory, clean local status and any GitHub checks triggered by the push. Verify backup remains exact.
- [ ] Report main/backup links, commit, verification evidence and hosting status/remaining external requirements. Do not claim a live deployment without observing it.
