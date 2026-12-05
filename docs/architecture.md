# Frontend architecture

## Scope

React and TypeScript render a local simulation. There is no server, database schema, network integration, authentication system, vector database, LLM or real email execution. The implementation is intentionally frontend-only for the current hackathon stage.

```mermaid
flowchart LR
  Sources[Original sources] --> Proposals[Proposed changes]
  Proposals --> Review[Human review of a revision]
  Review --> Tasks[Versioned approved tasks]
  Tasks --> Drafts[Fresh evidence-linked drafts]
  Drafts --> Outbox[Reviewed simulated delivery]
  Review --> History[Immutable historical outcomes]
  Sources --> Views[Role and project projections]
  Tasks --> Views
  History --> Views
  Views --> UI[Overview / Memory / Graph / People]
```

## File responsibilities

| Area                                                            | Responsibility                                                                                                  |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `src/domain/model.ts`, `src/types.ts`                           | Frontend simulation records, actor, command and result contracts                                                |
| `src/domain/commands.ts`                                        | Review transitions, revision checks, task version validation, amendments, supersession and project reset        |
| `src/domain/operations.ts`                                      | Source intake, manual baseline proposals, connector simulations and reviewed communication                      |
| `src/domain/ingestion.ts`                                       | Actual local text-file reading and explicit transcript parser with original line numbers                        |
| `src/domain/access.ts`                                          | Recursive record dependencies, project/role projection, draft evidence freshness and sanitized people summaries |
| `src/domain/projections.ts`                                     | Current, source-linked demo answers; insufficient evidence instead of fabricated answers                        |
| `src/domain/seed.ts`                                            | Normalizes the original illustrative episode into coherent names, citations and external references             |
| `src/domain/persistence.ts`                                     | Runtime validation of saved demo state and explicit recovery                                                    |
| `src/store/WorkloreContext.tsx`                                 | React adapter, synchronous command ordering, current projections, notices and persistence                       |
| `src/ui/navigation.ts`                                          | Hash routes containing project, section, record kind, record ID and optional passage                            |
| `src/ui/primitives.tsx`, `RecordDialog.tsx`                     | Accessible common controls and evidence/detail workflows                                                        |
| `src/ui/graphModel.ts`, `graphRouting.ts`, `graphNavigation.ts` | Visible-record graph, obstacle-aware connection routes, viewport fitting, and pointer/keyboard navigation       |
| `src/screens/`                                                  | Landing and all six workspace areas                                                                             |
| `src/index.css`                                                 | Blue primary actions, neutral theme tokens, local Inter fonts, light/dark themes and responsive layouts         |

## Behavior invariants

1. A proposed value is never an approved task value until a Manager approves the reviewed revision against the expected task version.
2. Finalized decisions are not edited in place. Amendments have distinct IDs; previous execution outcomes are preserved. Validity and successor links can change to describe supersession.
3. A stale retry prepares a new review. It never silently rebases and writes a task.
4. Clearing owner or date is explicit and blocks approval. Editing while a review is open disables approval until the revision is saved.
5. Current project and role govern all views and actions. Dependency checks include prior evidence, target tasks, sources, related drafts and traces. This is a UX simulation, not server-enforced authorization.
6. Source removal clears original text and invalidates dependent views. Historical records can remain stored but unavailable; no secure-erasure claim is made.
7. Drafts retain a version description of supporting evidence. Changes invalidate readiness; editing resets review. A simulated sent record cannot be sent again. Failed attempts are recorded separately.
8. Active alerts and briefs use current records. Rejected decisions and resolved failures are not counted as active blockers. Completed tasks are not counted as active commitments.
9. Graphs and people summaries derive from permitted records. People counts refer to the visible project, not unsupported lifetime performance statistics.
10. Storage failures are visible. Malformed state recovers to the sample rather than crashing. The browser demonstration does not synchronize concurrent tabs/users.

## Planned architecture boundary

Model routing illustrates the original private company AI concept: scoped retrieval, specialized meeting/risk/finance/people analysis, structured proposals, human review, then controlled tool actions. Exact model/hardware choices, real access control, retrieval evaluation and integration reliability must be built and measured during the permitted development phase. Frontend test coverage must not be presented as proof of AI quality or production security.
