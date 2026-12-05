# Overview Polish Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans inline, with one fresh read-only final review. The user has authorized local visual improvements; do not commit or push.

**Goal:** Make Overview clearer, more inviting and easier to navigate without disturbing the rest of Worklore.

**Architecture:** A local `.overview-page` wrapper, presentation-only markup and a scoped stylesheet. Preserve existing values and event handlers.

**Tech Stack:** Existing React, CSS and Lucide. No dependencies added.

**Spec:** [Overview visual polish](../specs/2026-12-05-overview-polish-design.md)

## Global constraints

- Product edits limited to `src/screens/CommandPage.tsx` and new `src/screens/overview.css`.
- Keep all previous approved changes byte-for-byte intact elsewhere.
- Preserve graph height, sources count, headline, navigation, retrieval, permissions, and existing feature behavior.
- Localhost review before publication.

## Review focus

- Metric labels, long risk titles and Review buttons at narrow widths.
- Severity borders must not imply every risk is critical; retain actual severity text/icons.
- Light/dark contrast and visible hover/keyboard focus for actual links.
- Ask panel must remain clearly a demo, including after a cited answer.
- Empty projects and Member preview must retain the existing restricted/empty content.

## Task 1 — Overview presentation

Files: modify `src/screens/CommandPage.tsx`; create `src/screens/overview.css`.

- [x] Record current source hashes and an Overview baseline screenshot.
- [x] Add the local wrapper and metric tone classes; preserve handlers and data calculations.
- [x] Refine risk card, existing links/arrows and Ask panel using existing palette tokens and Lucide icons.
- [x] Run existing interaction tests and production checks. No new styling-only tests: verify presentation in the browser.
- [x] Inspect desktop/mobile screenshots in both themes; exercise Overview links, prompts, citations, role switching and Beta empty state.

## Task 2 — Verification and local review

- [x] Compare baseline hashes: only CommandPage changes among existing files.
- [x] Review the focused diff, then request one fresh read-only review against this spec.
- [x] Resolve substantive findings and run fresh checks for any fixes.
- [x] Open the updated Overview on localhost. Keep changes uncommitted and unpushed.
