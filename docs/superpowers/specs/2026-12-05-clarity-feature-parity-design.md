# Worklore clarity and Version 1 feature restoration

Status: design approved by the user on December 5, 2026 for local implementation. Git integration remains unapproved. All work stays local until the user reviews the localhost result and explicitly approves a push.

## Intent and selected approach

Make the current polished interface as informative and easy to scan as Version 1. Restore useful functionality and explanations that disappeared during the redesign, while preserving the current state model, accessibility, graph navigation, and approved presentation work.

The user selected **one combined work area with Proposals, Commitments, and Decision history views, and a clearly named Risk signals section on Overview**. Direct links must select the relevant view rather than opening a generic default.

Approaches considered:

- **Selected: improve the existing work area.** Compact tables, direct destinations, concise labels, and contextual details retain the six existing workspace areas. This minimizes navigation changes and keeps related information together.
- **Not selected: separate sidebar pages for proposals, commitments, and risks.** Each category would have its own destination, but the larger menu would fragment related work and change more of the approved interface.

## Comparison basis and evidence

- Version 1: preserved branch `backup/teammate-original-2026-12-04`, commit `e413a3b`. Inspected original screen code, graph, search, state badges, state provider, and sample data. Ran a separate local copy for visual comparison without checking out or modifying the branch.
- Current: the uncommitted, approved presentation work on `worklore/presentation-details`, based on `036cf59`. Preserve these changes; do not reset the working tree.
- The user mentioned a new screenshot, but no image was included with this request. The preserved original source and rendered Version 1 are the comparison baseline.
- Browser verification: both Overview metric buttons currently navigate to `tab=review` with **Review queue** selected. This is a real destination bug.
- Browser verification: the financial and failed-update risk links open different records (`DET-01` and `DET-03`). Their common Overview parent is not a duplicate-record bug; the naming and destination context need clarification.

Relevant current code: `src/ui/navigation.ts`, `src/screens/ReviewTasksPage.tsx`, `src/screens/CommandPage.tsx`, `src/ui/semantics.tsx`, `src/ui/primitives.tsx`, `src/ui/RecordDialog.tsx`, `src/domain/access.ts`, `src/domain/seed.ts`, and the landing/graph screens. Original versions are available through `git show e413a3b:<path>`.

## Boundaries

- Preserve the approved brand, typography, sidebar structure, account/demo/settings placement, theme switcher, search appearance, native-style select components, source-card presentation, four count-and-message metrics, straight arrows, and Ask panel appearance.
- Preserve graph nodes, relationships, pan/zoom/minimap/fit/reset, selection, search, isolation, fullscreen and minimize controls. Reclaim header space and restore missing inspection shortcuts; do not redesign its visual structure.
- Preserve every existing operational action: ingestion, baseline preparation, proposal editing, approval/rejection, amendments, stale-version checks, connector simulation, draft editing/review/send/retry, persistence, source removal propagation, project isolation, and role-sensitive visibility.
- No new dependencies, real AI, authentication, external connectors, email delivery, remote changes, commits, or pushes.
- Keep Sources' metric destination, naming, counts, cards, and click behavior. Shared semantic status improvements and concise workspace headings still apply there.
- The chosen landing hero, **“You do the work. We keep the lore.”**, stays. Interpret “punchlines on every page” as workspace slogans and repeated decorative footer text, not reversal of the explicitly selected landing headline.

## 1. Semantic colors and the proposal hover

Use background + readable text + existing meaningful icon/label. Color must reinforce a written state, not replace it.

| Meaning                                         | Treatment                                                                                           |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Pending, needs review, clarification            | Soft yellow background, dark amber text                                                             |
| Work in progress                                | Soft orange background, readable orange/brown text                                                  |
| Done, approved, applied, ready, successful sync | Soft green background, readable green text; retain the exact state wording                          |
| Failed, blocked, urgent/high risk               | Soft red background, readable red text                                                              |
| Informational/category/navigation               | Existing blue or category colors, separate from success/failure meaning                             |
| Historical, superseded, neutral, unavailable    | Neutral background and explicit wording; never present historical rejection as a new active failure |

Use compact labels with modest padding and small corner radii, not large pills, decorative dots, gradients, glows, or whole panels filled with saturated colors. Apply the shared treatment consistently to badges in Overview, review tables, dialogs, Sources, People, Outbox, graph inspector/node status, and landing examples. Retain department colors as category cues.

The proposal metric gets a visibly soft **yellow** hover, rather than an 8% blend of brown into white. Starting light candidate: `#FFF1BD`; dark candidate: `#453915`. These are proposed implementation values, not user-selected colors. Verify text contrast and appearance against current theme tokens before finalizing. Other metric hover colors remain as approved unless a consistency/contrast correction is necessary. Zero-count cards retain their truthful muted numbers; a zero-proposal card may still use the category's yellow hover because it opens the proposals view. Disabled zero-risk behavior stays disabled.

Keep normal text contrast at least 4.5:1. Check both themes and hover/focus/disabled states. Focus indicators and click targets must remain visible. Apply typography adjustments only where label padding requires an overflow fix.

## 2. Navigation and naming

Use **Proposals & commitments** for the combined sidebar destination and page title. Explain once that commitments are approved tasks. Use the same nouns in metric actions, tabs, dialogs, search results and contextual links.

| Entry                                 | Destination and visible state                                                                               |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Pending proposals / Review proposals  | Proposals view, pending/needs-clarification filter selected                                                 |
| Active commitments / View commitments | Commitments view, active filter selected                                                                    |
| Sidebar Proposals & commitments       | Proposals view, actionable records including failed applications                                            |
| Decision history                      | History view, with Current / Superseded / Rejected / All decisions filters                                  |
| Open risk signals / Inspect risks     | Overview's named Risk signals section; scroll and focus it, with destination state represented in the route |
| A risk title                          | That risk's individual detail record with its own ID, source, owner and linked work                         |
| Sources                               | Existing Sources destination unchanged                                                                      |

Carry view/filter/section context in the existing hash navigation so Back, Forward, reload, record opening and dialog closing preserve the appropriate view. Legacy links without a view parameter retain a sensible default. Project/role switches revalidate visible content and do not expose another project's or role's records.

Rename **Worth a closer look** to **Risk signals**. Keep **Company detective** as a compact useful category label if it helps explain the feature. Avoid giving the same destination different marketing names. Resolved risk records remain reachable through their linked history, but do not inflate the open-risk count.

## 3. Scannable work information

Restore Version 1's table usefulness without copying its dense small type or long agent labels.

### Proposals table

Show together: proposal/title and revision, accountable owner, proposed change (approved → proposed), supporting source, uncertainty flags, decision/review state, execution state, and validity. Group related information within a sensible number of columns; do not force nine narrow columns.

Suggested grouping: **Proposal & owner · Change · Evidence · Review / execution / validity · Action**. Flags live beside the change they affect. Keep all three tracks explicitly labeled: an approved proposal with a failed execution must never look like successfully completed work.

Use real values and existing revision history. New tasks show their proposed owner and due date; updates show only meaningful changes. An explicit cleared value is distinguishable from an unchanged value. Keep review/edit/reject/approve and full evidence in the existing accessible detail dialog. Row titles and explicit Review actions remain keyboard reachable; nested source links open sources rather than the row's proposal.

### Commitments table

Retain the current table, restoring external progress and external reference alongside owner, approved due date, internal status, sync status and relevant action. Keep failed-sync recovery discoverable in context. Label external information as simulated. The active view excludes Done tasks, with an All filter available.

### History and outbox

Restore Current / Superseded / Rejected history filters and the easily scanned source → proposal → reviewer → outcome trace. Preserve immutable results. Outbox should surface recipient, subject, citations, review/send state and action together; retain its current draft controls and stale-review guard.

### People

Provide an accessible table view alongside the approved people cards, with table as the scannable default for this restoration: person/department, joined date, visible assigned/completed work, follow-up signals, and history action. Retain a Cards view so the earlier design work remains available. Do not replace source-derived project counts with legacy fixed lifetime totals.

The work summary is a read-only summary for a manager to assess, not a new assessment-approval workflow. Do not introduce approval buttons, persisted review states or approval invalidation for people summaries. Existing review rules continue to govern proposals and outgoing drafts.

To preserve the original historical-profile capability, include a separate **Sample historical profile** section inside the person detail, visible only in Manager preview. This restoration is required, not optional. Clearly label the original fixture figures and impact text as a fixed fictional profile snapshot, separate from current project-derived counts. Show the original sample date and provenance where known; otherwise explicitly state that the sample does not establish an observation period. These figures must not feed live counts, new alerts, employment recommendations or automatically selected follow-up actions. Keep public profile dates and supported work history accessible according to current role scoping.

At narrow widths, present each row as a labeled summary with the same information/actions. Keep necessary table overflow local; avoid horizontal page overflow or hiding key fields only to make the layout fit.

## 4. Feature parity inventory and restoration decisions

| Version 1 capability                                                           | Current finding                                                                                           | Proposed treatment                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source upload, text reading, visibility, initial decision and removal          | Present, with stronger evidence validation and removal handling                                           | Preserve; do not undo corrections                                                                                                                                                                                                        |
| Inline transcript import in work area                                          | Import still exists under Add source, but the work-area action only opens Sources                         | Restore direct access to the same transcript form from Add meeting notes; no duplicate ingestion logic                                                                                                                                   |
| Proposal diff summary, uncertainty and three-track state in table              | Detail dialog retains diff and tracks; list hides much of it                                              | Restore in the compact table                                                                                                                                                                                                             |
| Approve/reject/edit/revision and execution retry                               | Present; stale execution correctly prepares a new review                                                  | Preserve correct semantics and make actions findable                                                                                                                                                                                     |
| Member edits to pending proposals                                              | Version 1 allowed editing; current code gates every proposal edit to Manager                              | Proposed restoration: Members may edit an accessible, current, unfinalized draft only. Managers retain approval/rejection, retry, finalized amendments and execution. No permission expansion to restricted evidence or approved records |
| Task external progress, reference and retry                                    | Present in task detail, omitted from main table                                                           | Restore compact table visibility and contextual recovery                                                                                                                                                                                 |
| Connector progress pull                                                        | Present behind a collapsed section                                                                        | Retain compact connector summary and existing tool-specific action                                                                                                                                                                       |
| Daily briefing and What changed summary                                        | Original Overview blocks removed; underlying records and Ask exist                                        | Restore a small, data-derived summary of changes, blocked work and follow-ups, with direct record links and no fixed sample narrative                                                                                                    |
| Risk evidence, owner, escalation and rejection path                            | Present through individual dialogs and linked proposals                                                   | Improve discoverability; keep per-record identity and Manager review                                                                                                                                                                     |
| Resolved legal-risk example                                                    | Original shows it as an open alert even after rejection; current excludes it from open risks              | Keep exclusion from open count; expose its historical record from the related decision rather than making it active again                                                                                                                |
| Graph edge click / relationship inspection                                     | Original edges clickable; current lines are decorative and relationships listed only after node selection | Restore selectable edges with a wider invisible hit area and equivalent keyboard-accessible relationship list; retain pan/zoom and node selection                                                                                        |
| Graph “Ask scoped question”                                                    | Removed                                                                                                   | Restore contextual Ask using the selected record's ID, visible evidence and project/role. Deterministic response must address that record, not return unrelated tasks                                                                    |
| Quick Find page jumps and Ask action                                           | Current search opens precise records, but removed page shortcuts and Ask                                  | Restore page/view shortcuts and an explicit Ask action while preserving current search styling, record results, arrow-key selection and Enter-to-open behavior                                                                           |
| Current / Superseded / Rejected decision-ledger filters                        | Removed; history is a broad list                                                                          | Restore explicit filters in Decision history                                                                                                                                                                                             |
| Outbox editing, reviewed readiness, sending and failed-send retry              | Present and more robust                                                                                   | Preserve; make state and action readable together                                                                                                                                                                                        |
| People join/tenure and onboarding history                                      | Join date exists in detail; onboarding entries are stripped from the current seed                         | Restore joined-date visibility and clearly identified sample onboarding events. Calculate tenure from a stated reference date if shown; never use an aging fixed day count                                                               |
| People delivery/compliance/value display                                       | Replaced with visible project counts; fixed lifetime percentages and impact labels no longer displayed    | Restore a read-only work summary for manager review, supported by available records, plus the required separate sample historical profile described above. Unmeasured live values display Not measured                                   |
| People follow-up drafts                                                        | All four actions retained                                                                                 | Preserve and keep record-linked, editable and reviewable                                                                                                                                                                                 |
| Three-layer memory and model-routing explanation                               | Present under Outbox & memory                                                                             | Retain and also explain concisely on landing                                                                                                                                                                                             |
| Platform capabilities and architectural differentiation on landing             | Most original sections removed                                                                            | Restore concise coverage described below                                                                                                                                                                                                 |
| Project/role preview, search, light/dark, sample reset                         | Present, with better scoping and keyboard behavior                                                        | Preserve                                                                                                                                                                                                                                 |
| Real login/company registration, PDF extraction, model latency, real sync/send | Version 1 presented forms or fixed demonstrations, not functioning services                               | Keep capability explanations/preview access; do not restore fabricated extraction, measured latency, real-auth claims, or guarantees of zero data leakage                                                                                |

The original onboarding/assessment references are not necessarily proof of their narrative: a charter link does not establish an NDA signature or a lifetime performance rate. Preserve the product capability with explicit sample provenance and supported summaries. Do not silently present fixture values as measured facts or permanently discard the historical feature.

## 5. Landing content

Keep the approved hero, theme control, How it works sequence, and interactive workflow examples. Restore important explanations below them in two short sections, with optional expanded detail rather than long paragraphs:

1. **Platform capabilities:** company memory with citations; knowledge graph; meeting-to-proposal review; Company detective for operational/financial/contract signals; People & history; reviewed follow-ups and work-tool sync. Each gets a plain title, one short sentence, and a relevant demo link where available.
2. **How Worklore keeps context:** a simple three-part diagram for raw evidence → approved commitments → recorded attempts/history; revision-bound human approval; project/role scoping; and proposed specialized agents, reusable skills and private/hybrid model routing.

Clearly distinguish functional frontend behavior, local simulations and planned backend capabilities. Restore the self-hosted/private deployment vision as a proposed architecture, not a claim that this browser prototype already provides production isolation. Do not repeat “100% private,” “prevents hallucinations,” fixed latency, automatic legal judgments or implied real integrations.

## 6. Workspace headings and graph space

Replace decorative workspace slogans with compact functional titles: **Overview, Sources, Proposals & commitments, Knowledge graph, People & history, Outbox & memory**. Remove duplicate all-caps page labels where the title already says the same thing. Retain short operational instructions only where they help someone use the screen, preferably beside the relevant controls.

Remove repeated decorative workspace footer punchlines while retaining useful project/role/demo information. Preserve the landing hero chosen by the user.

For the graph, use the recovered title/description space for the canvas. Keep its approved generous height and unrestricted width, fullscreen control, search and inspector toggle. A compact title/control row replaces the tall marketing header. Do not reduce node readability to fit more records or change the approved interaction model. Edge inspection must not capture background panning or middle-drag.

## Verification required after implementation

- Browser-test every metric destination, selected view/filter, risk record identity, Back/Forward, direct links, refresh and dialog return path.
- Cover restored Member draft editing with command-level tests: accessible current drafts only; no approval, rejection, restricted-source access, finalized edits, execution or cross-project writes.
- Verify all source/proposal/task/alert/outbox/person/trace links, revision guards, stale drafts and permission propagation remain intact.
- Test graph pan/zoom/fit/minimap/fullscreen plus restored relationship selection and contextual Ask.
- Check compact tables/cards in both themes at desktop and phone widths, with long content, empty data and both preview roles.
- Verify shared status contrast, semantic distinctions, yellow hover, keyboard focus, disabled states and no full-page horizontal overflow.
- Confirm every restored landing capability is accurately labeled as working, simulated or planned.
- Run existing tests, new regression tests for functional restorations, TypeScript, formatting and production build. Review the scoped diff and inspect localhost before claiming completion.

## Decisions left to implementation

Exact spacing, column widths, icon reuse and final background shades may be tuned within the current theme. No decisions about new product scope, real services or new dependencies are delegated. If a supposed missing feature proves to have a current equivalent, improve access to that equivalent instead of duplicating it. If restoration requires fabricating evidence or weakening finalized-state/access safeguards, surface that conflict rather than silently doing either.

## Builder review

A fresh software-engineering review identified two material ambiguities, both resolved in this document: people summaries require human interpretation rather than a new persisted approval workflow, and the clearly labeled historical sample-profile preview is a required restoration. These clarifications were included in the design approved for local implementation.
