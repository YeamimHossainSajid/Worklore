# Local demo guide

Use `npm run dev -- --host 127.0.0.1 --port 5173`, then open http://127.0.0.1:5173/.

## A connected presentation

1. Choose **Enter Workspace**. Explain that Alpha is a fictional company episode; Beta is a clean project. The banner names simulated capabilities.
2. In Overview, review **PROP-201**. Open its source to show the exact meeting passage. Browser Back returns to the decision. Compare the approved December 18 date with the proposed December 20 date.
3. Optionally add a review note, then **Approve revision 1**. Only that revision is applied. Open the approved task and confirm the updated due date, task version and decision link.
4. **Draft current reminder**. Verify Nadia, the approved December 20 date and Jira reference. Review the message, mark it reviewed, and simulate sending. An attempt is recorded; no real email is delivered.
5. Return to Overview and ask **What changed about deadlines?** The answer is regenerated from currently available records; the old pending deadline signal disappears. It is a deterministic retrieval demonstration, not live AI.
6. Explore the graph and activity history. Select a node, inspect its connections and open its record. Historical execution outcomes remain visible even when a later decision supersedes an earlier one.

## Find the right work view

**Proposals & commitments** contains three views: **Proposals** for changes needing review, **Commitments** for approved tasks, and **Decision history** for previous outcomes. Overview's matching links open the relevant view directly. **Inspect risks** leads to the clearly named **Risk signals** section on Overview; Sources keeps its existing destination.

The workspace briefing summarizes visible changes, blockers, and follow-ups. People & history starts with a compact table and retains a Cards option. Historical sample profiles and onboarding context are labeled separately from current assigned-task counts.

The Knowledge Graph opens with every record fitted inside the canvas. A large history is smaller at this overview scale; select a record or use Browse graph records to inspect it, and use the existing zoom or Isolate connections controls for detail. Fit all records and Reset view recover the overview. All connections remain represented; routing uses the gaps around nodes. The final yellow adjustment does not alter these controls or the opening view.

## Important edge cases

| Scenario              | How to show it                                        | Expected behavior                                                                                                |
| --------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Missing owner         | Review PROP-202; assign an explicit owner and save    | Approval stays disabled until the uncertainty is resolved; saved revision is reviewed before execution           |
| Unsaved edits         | Edit a pending proposal, then attempt approval        | Approval is disabled while the edit form is open                                                                 |
| Explicit clearing     | Clear an owner/date and save                          | The comparison says Cleared / missing; approval is blocked                                                       |
| Stale execution       | Review DEC-003; prepare a fresh review                | No blind retry. A new amendment compares against the latest task version                                         |
| Duplicate approval    | Reopen an applied decision                            | It is finalized; changes create an amendment rather than another task                                            |
| Rejected legal change | Open PROP-204 through search or Decision history      | Rejected history remains available; it is excluded from active blockers                                          |
| Stale reminder        | Review OUT-03, approve PROP-201, reopen OUT-03        | Sending is blocked because its supporting task changed; generate a fresh reminder                                |
| Delivery failure      | Mark a draft reviewed; expand Test a delivery failure | Failure is recorded; another review is required before retry                                                     |
| Role switch           | Select Member preview                                 | Restricted financial evidence, related drafts, answers and dependent records are absent; ordinary records remain |
| Removed evidence      | Open a source; confirm Remove evidence                | Dependent record links become unavailable; historical execution outcomes are not rewritten                       |
| Empty project         | Select Beta                                           | No Alpha tasks, answers, people or connectors leak into Beta                                                     |
| Unsupported PDF       | Add any PDF                                           | It is explicitly unsupported; its filename never fabricates content                                              |
| Navigation            | Search an ID; open a citation; use Back / Forward     | The route identifies the exact project, record and passage                                                       |
| Reset                 | Demo & sample data → Reset this project → confirm     | Only the selected project resets; only Manager can do this                                                       |

## Try your own text

Sources → Add source → Meeting transcript. Use an explicit date and a known sample team name:

```text
Weekly delivery review

TASK-101 due 2027-01-10
New task: "Prepare partner report" owner: Nadia Rahman due 2027-01-12
```

The proposals cite original lines 3 and 4. Missing/unknown owners and invalid dates require clarification. The parser recognizes this limited explicit format; it does not infer meeting intent, transcribe audio or extract arbitrary PDF content. Ordinary text without explicit commitments is saved without inventing tasks. In Beta, prepare a manual baseline from an exact source passage if an owner is not present in the sample directory.

## Reset after practice

Use the confirmed project reset to restore a repeatable presentation. Avoid using real confidential files. Local browser changes are not shared with teammates or the remote repository.

## Refined workspace controls

See [UI refinement review guide](ui-refinement-review.md) for search, themed dropdowns, sidebar controls, graph pan/zoom/isolation, and the local verification record.
