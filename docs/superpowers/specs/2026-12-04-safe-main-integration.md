# Approved Worklore integration contract

The user approved the current implementation and explicitly authorized preserving the teammate's original work remotely, committing the approved implementation, integrating it into main, and pushing main. This authorization supersedes the earlier local-only restriction. No new product features or redesign are requested.

- Preserve the exact fetched remote main commit and all its history on a separate remote branch before integrating anything.
- Keep that backup branch untouched and never delete it.
- Compare local changes with current remote history; never assume equality.
- Never reset, discard commits, force push, or silently sacrifice functionality.
- If a conflict requires changing or removing functionality, stop for the user's decision.
- Verify the integrated branch, both remote references, dependencies, build and hosting requirements without exposing secrets or replacing existing deployment settings unnecessarily.
- Leave a clean repository and retain the approved frontend demonstration boundaries.

Inspected on December 4, 2026 (Asia/Dhaka): the only remote branch is main at `e413a3bacdf25cb8521c166adda8df7298aff6e0`, with one original commit. Local main and worklore/local-rebuild share that base. All approved implementation changes are currently uncommitted. GitHub grants this account write access. The original commit has no deployment configuration or GitHub deployment records.
