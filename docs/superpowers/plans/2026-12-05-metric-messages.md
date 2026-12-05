# Metric Messages Implementation Plan

> **For agentic workers:** Use superpowers:executing-plans inline, followed by one fresh read-only final review. Do not commit or push.

**Goal:** Make each of the four Overview metrics read as a complete, actionable message.

**Architecture:** Preserve count calculations and navigation callbacks. Replace only the metric presentation configuration/markup and scoped metric CSS. Reuse existing theme tokens and Lucide ArrowRight.

**Tech Stack:** React, TypeScript, CSS, existing Lucide icons.

**Spec:** [Metric messages design](../specs/2026-12-05-metric-messages-design.md)

## Global Constraints

- Change only metric presentation in `src/screens/CommandPage.tsx` and `src/screens/overview.css`.
- Retain all previous approved work and actual demo data.
- Preserve risk navigation/focus and disabled zero-risk handling.
- No new dependencies, personal assignment claims, global CSS changes, commit or push.

## Review Focus

- Natural number/noun wording for zero, one and multiple records.
- Long commitment labels and large counts at narrow widths.
- Visible straight action arrows and complete accessible button names.
- Light/dark contrast and pointer/keyboard navigation.
- Byte-identical non-metric component content and CSS declarations.

### Task 1: Complete metric messages

**Files:** Modify `src/screens/CommandPage.tsx` and `src/screens/overview.css` only; retain existing tests.

**Interfaces:** Consume existing project/role-scoped sources, tasks, alerts and proposals. Produce only revised metric presentation; no shared interface changes.

- [x] Save source snapshots and hashes before product edits.
- [x] Replace separated padded numbers and icon labels with number/noun/context messages and named straight-arrow actions. Preserve accessible category names and callbacks.
- [x] Style connected text, colored counts and responsive layouts using metric-only selectors.
- [x] Inspect screenshots in both themes at desktop/mobile sizes, including zero/one/multi-digit counts. Verify all destinations, risk focus and zero state in a browser.
- [x] Run `npm run check`. Expected: all tests, TypeScript, formatting and build pass. Use the existing behavioral tests plus browser checks; do not add tests that mirror this reversible presentation change.
- [x] Compare saved source/stylesheet content; expected: only metric content and necessary unused imports differ.
- [x] Request one fresh read-only review, resolve substantive findings and verify any fix.
- [x] Show the updated localhost Overview and retain all local work for review.
