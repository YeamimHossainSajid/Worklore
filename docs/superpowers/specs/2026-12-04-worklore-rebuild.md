# Worklore local presentation rebuild

Approved scope: user selected option C and explicitly authorized the complete local rebuild and all audit fixes. Preserve the product's six workspaces and source → proposal → approval → execution → recall concept. No commits, pushes, remote modifications, backend, real AI calls or API integrations. The December 4 round remains a frontend-only simulation.

Latest steering: the user corrected their preference to Option B, explicitly requested retaining all current progress without undoing or restarting, and prioritized stability with minimal additional risk. Finish the current implementation and necessary fixes; do not expand it further to satisfy optional Option C ideas.

## Product and visual contract

- Keep Overview/Detective, Knowledge, Meeting Review/Tasks, Graph, People/History, Outbox/Memory, model routing explanation, two projects, Manager/Member, light/dark, search, baseline confirmation, transcript import, review/edit/reject/approve, failed execution, connector simulation and outbox simulation.
- Navy #1E3A5F primary, teal #0F766E secondary, #F7F8FA canvas, white surfaces, #1F2937 text, #667085 supporting text, #E4E7EC borders. Semantic amber/red/green use labels and icons. Accessible dark equivalents.
- Locally bundled Plus Jakarta Sans headings, Inter body 15px, 14px table/control text, metadata >=12px. Primary/secondary/ghost/destructive buttons 40px desktop, >=44px touch, 8px radius. Panels 12px radius, subtle borders, 24–32px page padding.
- Attention-first overview, compact review rows, evidence in an accessible detail dialog, contextual decision timeline, task-oriented navigation, generous whitespace, responsive drawer, keyboard-accessible controls and visible focus. No decorative gradients or huge technical slogans.
- Landing shows an honest interactive sample, core journey, feature breadth and planned deployment. Entry is explicitly demo entry; company-registration preview cannot pretend to create an account. No credential collection or absolute hallucination/privacy claims.

## Invariants and audit completion criteria

1. Every answer, count, alert and reminder reflects current project records. Empty Beta contains no Alpha content. Active work excludes done/rejected/superseded work.
2. Approved and rejected proposal revisions are immutable; amendments have new IDs and preserved history. Approval is bound to expected revision and task version, idempotent, and validates fields and permissions. Stale actions must be refreshed into a new reviewable revision; retry never silently rebases. Null clearing is explicit and missing owner/date prevents approval.
3. Access and deletion propagate through all dependencies, including prior evidence, task updates, graph, people, Q&A, drafts and traces. UI role switching is demonstration only, never real authentication. Source text is untrusted inert text. Historical execution results are immutable even when evidence is removed.
4. Every link carries a record identity, optional source passage, project and destination. Hash navigation supports direct links and Back. Inaccessible destinations show a neutral unavailable state. Role/project changes close and revalidate detail views.
5. TXT/Markdown ingestion reads actual local text. PDF selection never manufactures extracted text or infers scan state from filenames: accepts manual pasted transcription with explicit provenance, otherwise shows unsupported parser state. Transcript rule-based demo preserves source line numbering, supports valid ISO years, marks ambiguity, and never guesses a task for unrelated content.
6. Sample owners/names/record links are consistent. Connector actions affect only the selected tool, active project and authorized role; sends require reviewed current drafts and emit immutable simulated-attempt traces. Changed task or edited draft invalidates readiness. Reset is confirmed and project-scoped.
7. Restore browser persistence safely, including malformed storage and unavailable storage feedback. Fresh sessions retain correct state without reviving old cached privileged answers.
8. Retain all six feature areas; graph derives actual visible records and edges without caps or Alpha fixtures. People retain source-linked sample assessments, metrics, timelines and drafts with restrictions. Model routing stays clearly labeled illustrative and contextual.
9. Repository gets MIT license, honest README/tool/AI/sample disclosures, .gitignore, clean dependency/build tracking, type/build/test/check scripts and CI. All changes remain local/uncommitted until user approves localhost.

## Verification and delivery

Test-first regression coverage for state and UI behaviors; clean build, typecheck, formatting check and complete tests. Fresh whole-change independent review. Desktop and 390px browser inspection on localhost. Leave localhost running, report any limitation honestly, and preserve uncommitted work for approval.
