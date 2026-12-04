# Contributing to Worklore

Worklore connects source evidence, human decisions, and follow-through. Keep changes focused on that experience and make their effect easy for another teammate to review.

## Before you start

1. Check the [README](README.md), [architecture](docs/architecture.md), and [open issues](https://github.com/YeamimHossainSajid/Worklore/issues).
2. Use fictional examples. Do not commit credentials, private company documents, or personal data in screenshots or logs.
3. Check the [hackathon phase restrictions](docs/submission-readiness.md) before introducing a backend, database schema, real AI, or external API integration.
4. For a change that affects existing functionality, describe the problem and proposed behavior first so the team can agree on the scope.

## Preserve existing work

`main` contains the approved implementation. The exact original teammate version remains on `backup/teammate-original-2026-12-04`. **Never commit to, force-update, or delete the backup branch.**

Before switching branches or updating your checkout, run `git status`. If you have uncommitted work, save it in a dedicated branch before continuing. Do not discard changes to make an update succeed. If a fast-forward update is refused, inspect the diverging commits with your teammate; do not use a reset or force push as a shortcut.

From a clean working tree:

```bash
git switch main
git pull --ff-only origin main
git switch -c docs/describe-your-change
npm ci --ignore-scripts
```

Use a descriptive branch name, such as `fix/review-focus` or `docs/demo-guide`. Work with Node.js 24, as declared in `.nvmrc`.

## Make and verify a change

- Preserve the six workspace areas and the distinction between evidence, proposed values, approved values, and history.
- Keep finalized review outcomes intact. Changes to approved work should follow amendment/version checks rather than rewriting history.
- Reuse existing theme tokens and shared controls. Check light/dark themes, keyboard access, and a narrow viewport for UI changes.
- Describe simulated features accurately; do not label browser role previews as authentication or mock connectors as live integrations.
- Add a focused regression test for a meaningful behavior fix. Documentation-only edits need link, rendering, and formatting checks rather than artificial application tests.
- Keep `node_modules`, `dist`, `.env` files, test reports, and local scratch files out of commits. Update the lockfile whenever an intentional dependency change requires it.

For application changes, run:

```bash
npm run check
```

For documentation-only changes, check the changed files with Prettier, validate links and screenshots, and inspect the rendered Markdown. The repository CI still runs full verification on pushes and pull requests.

## Submit for review

Review `git diff` and stage only intended files. Use a descriptive commit message and push your feature branch, then open a pull request against `main`.

A useful pull request explains:

- The concrete problem and resulting behavior.
- How the change was verified.
- Any limits, compatibility effects, or decisions the reviewer should know.

Attach screenshots for visible UI changes. Keep unrelated refactors and new features out of a bug-fix pull request. Do not resolve a conflict by silently dropping someone else's functionality; discuss the tradeoff first.

## Report problems or suggest improvements

Use the [bug report](https://github.com/YeamimHossainSajid/Worklore/issues/new?template=bug_report.yml) or [improvement](https://github.com/YeamimHossainSajid/Worklore/issues/new?template=improvement.yml) template. Include the page, project/preview role, reproducible steps, and expected behavior. Use sample data and redact sensitive details from attachments.

GitHub issues are public. Do not post credentials or confidential security details there; contact a repository maintainer privately through an existing team channel.

Repository owners can find the prepared About description, website, and discovery topics in [repository presentation settings](docs/repository-settings.md).
