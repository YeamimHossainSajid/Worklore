# Worklore Presentation Details Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans inline; one fresh final review. The user has authorized implementation and will review localhost before publication.

**Goal:** Apply the selected punchline and small graph/Sources presentation improvements.

**Architecture:** Localized React markup and CSS changes; a pure excerpt helper for display only. Keep domain logic, navigation and graph interaction handlers unchanged.

**Tech Stack:** Existing React, TypeScript, CSS, Lucide and Vitest; no added dependencies.

**Spec:** [Presentation details design](../specs/2026-12-05-presentation-details-design.md)

## Global constraints

- Use the exact headline: “You do the work. We keep the lore.”
- Preserve graph interactions, node layout and original source content.
- No commit, merge or push before the user's localhost review.

## Review focus

- Narrow viewport headline wrapping and graph toolbar collisions: inspect 360px and 390px.
- Long unbroken source strings and short source text: helper tests plus browser card inspection.
- Markdown-only and multiline sources: helper tests must retain meaningful text and normalize spacing.
- Fullscreen/restore/minimize behavior: existing graph tests and real browser interaction.
- Source title focus and opening the same record: existing navigation tests and keyboard/browser check.

## Task 1 — Focused presentation changes

Files: `src/screens/LandingPage.tsx`, `index.html`, `README.md`; graph header/control markup in `src/screens/GraphPage.tsx`, scoped main class in `src/App.tsx`, `src/screens/graph.css`, `src/index.css`; `src/screens/KnowledgePage.tsx`, new `src/ui/sourcePreview.ts`, new `src/test/source-preview.test.ts`, existing graph button queries in `src/test/ui-refinement.test.tsx` if the accessible name expands.

Interfaces: `sourcePreview(content: string, limit = 180): string` is presentation-only. It normalizes whitespace, avoids repeating an opening Markdown heading when body text exists, strips leading heading markers, and truncates at a word boundary with an ellipsis only when content was cut. Hard-cut a single oversized token. No mutation or markup rendering.

- [x] Add failing tests for short content (no ellipsis), multiline Markdown, headings-only content, boundary truncation, empty content, and a single long token.
- [x] Run `npm test -- src/test/source-preview.test.ts`; confirm expected failures.
- [x] Implement the helper and focused markup/styles described in the spec. Record actual graph before/after canvas sizes.
- [x] Run the new tests and existing graph/source interaction tests; expect all passing.
- [x] Verify the headline, new controls and source excerpts in a real browser at desktop/mobile widths in both themes.

## Task 2 — Verify and hand off

- [x] Run `npm run check`; require tests, TypeScript, Prettier and production build to pass.
- [x] Fresh read-only review of the small working diff; fix substantive issues and recheck affected behavior.
- [x] Confirm unchanged core domain/store/data code and graph event handlers. Verify the working branch and untouched main/backup refs.
- [x] Show the localhost demo and summarize the changes. Keep all changes local for approval.
