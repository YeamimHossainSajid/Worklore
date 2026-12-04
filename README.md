<h1 align="center">Worklore</h1>

<p align="center">
  <strong>Work moves. Keep the why.</strong><br />
  Company memory that connects evidence, decisions, and the next action.
</p>

<p align="center">
  <a href="https://github.com/YeamimHossainSajid/Worklore/actions/workflows/ci.yml"><img src="https://github.com/YeamimHossainSajid/Worklore/actions/workflows/ci.yml/badge.svg?branch=main" alt="Frontend verification" /></a>
  <a href="https://worklore.netlify.app/"><img src="https://img.shields.io/badge/demo-live-1F6FB2?style=flat" alt="Open the live demo" /></a>
  <a href="package.json"><img src="https://img.shields.io/badge/React-19-149ECA?logo=react&amp;logoColor=white" alt="React 19" /></a>
  <a href="tsconfig.json"><img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&amp;logoColor=white" alt="TypeScript strict mode" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-37352F" alt="MIT license" /></a>
</p>

<p align="center">
  <strong>AetherMind 2026 · Industry track · Frontend prototype</strong>
</p>

<p align="center">
  <a href="https://worklore.netlify.app/"><strong>Live demo</strong></a> ·
  <a href="#try-the-demo">Demo walkthrough</a> ·
  <a href="#getting-started">Run locally</a> ·
  <a href="docs/architecture.md">Architecture</a> ·
  <a href="docs/deployment.md">Deployment</a> ·
  <a href="https://github.com/YeamimHossainSajid/Worklore/issues">Issues</a>
</p>

![Worklore overview showing the review queue, current commitments, and source-linked risk signals](docs/images/overview.png)

> **Current stage:** an interactive browser-based demonstration with fictional company data. Review, task updates, evidence navigation, and local persistence work in the frontend. AI, authentication, email delivery, and external task integrations are simulated or planned. No account or API key is required.

## Contents

- [Why Worklore](#why-worklore)
- [How it works](#how-it-works)
- [Explore the workspace](#explore-the-workspace)
- [Product screenshots](#product-screenshots)
- [Try the demo](#try-the-demo)
- [What works today](#what-works-today)
- [Architecture and stack](#architecture-and-stack)
- [Getting started](#getting-started)
- [Quality and verification](#quality-and-verification)
- [Deployment](#deployment)
- [Data and privacy](#data-and-privacy)
- [Hackathon context](#hackathon-context)
- [Documentation](#documentation)
- [Contributing](#contributing)
- [Team and acknowledgments](#team-and-acknowledgments)
- [License](#license)

## Why Worklore

A deadline changes in a meeting. A task board still shows the old date. Someone sends a reminder using an outdated agreement. The team can find the documents, but reconstructing **what was agreed, why it changed, and what should happen next** takes another conversation.

Worklore brings that context into one workflow. It keeps the original evidence beside a proposed change, lets a person review the difference, updates the approved commitment, and preserves the decision history for the next person who needs it.

The product is designed for managers and operations teams coordinating work across documents, meetings, and task tools. Its central focus is **traceability from evidence to action**: which source supports a change, who approved it, and whether the next action still reflects the current agreement.

## How it works

```mermaid
flowchart LR
    A["Source evidence"] --> B["Proposed change"]
    B --> C["Human review"]
    C -->|Approved| D["Versioned task"]
    C -->|Rejected| H["Decision history"]
    D --> E["Reviewed follow-up"]
    E --> F["Simulated delivery"]
    D --> H
    F --> H
    A --> G["Company memory and graph"]
    H --> G
```

1. **Bring the evidence.** Add text documents, paste meeting notes, or inspect a sample source. Original passages and line numbers stay available.
2. **Prepare a proposal.** Review an explicit transcript-derived change or create a baseline from a source passage. Missing owners, missing dates, and ambiguous input need clarification.
3. **Decide with context.** Compare approved and proposed values, inspect evidence, and approve or reject a specific revision. A proposal does not silently become an approved task.
4. **Follow through.** Approval updates the task when its expected version still matches. A stale update needs a fresh review. Follow-up drafts must be reviewed and based on current evidence before simulated delivery.
5. **Keep the explanation.** Revisit the source, decision, current task, people involved, and follow-up history through search, linked records, and the graph.

**Example in the demo:** proposal `PROP-201` requests moving `TASK-101` from December 18 to December 20. Worklore shows the exact meeting passage, the previous agreement, and the date comparison. After approval, the task and a newly prepared reminder use the updated commitment; the earlier decision remains available as history.

## Explore the workspace

| Workspace            | What you can do                                                                                                                                            |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Overview**         | Review pending proposals, active commitments, source-linked Company Detective signals, and current-state company-memory answers.                           |
| **Sources**          | Read original evidence, add TXT/Markdown or pasted text, inspect passages, and prepare baseline proposals.                                                 |
| **Review & tasks**   | Compare changes, resolve uncertainty, approve or reject revisions, inspect approved tasks, and revisit decision history.                                   |
| **Knowledge graph**  | Trace sources, proposals, tasks, people, risks, and outbox records. Pan, zoom, isolate connections, resize the workspace, and open the underlying record.  |
| **People & history** | Explore visible project commitments, evidence-linked history, and editable conversation drafts. Sample assessments remain contextual.                      |
| **Outbox & memory**  | Edit and review follow-ups, inspect evidence freshness, simulate delivery or failure, and inspect attempt history and the proposed model-routing approach. |

Across the workspace: light/dark themes, keyboard search with **Ctrl/Cmd + K**, project and role previews, direct record links, browser Back/Forward, responsive navigation, and project-specific sample resets.

## Product screenshots

Captured from the deployed frontend using fictional sample data. These show the existing interface, not proposed designs. The graph image uses **Isolate connections** to focus on one decision.

**Review a change with its evidence and before/after comparison.**

![Proposal review with the original meeting passage, approved date, proposed date, and explicit approval action](docs/images/review.png)

**Follow the relationship between a source, a proposed change, and the approved task.**

![Knowledge graph focused on PROP-201 with directed connections and a record inspector](docs/images/knowledge-graph.png)

<details>
<summary>View the landing page</summary>

![Worklore landing page explaining the evidence-to-decision-to-action workflow](docs/images/landing.png)

</details>

## Try the demo

Open **[worklore.netlify.app](https://worklore.netlify.app/)** and choose **Enter Workspace**. You start in **Project Alpha** with the **Manager** preview. **Project Beta** is an independent empty project.

| Step | Action                                                            | What to notice                                                                       |
| ---- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| 1    | Open `PROP-201` from the overview's review queue.                 | The quoted source and approved/proposed dates appear together.                       |
| 2    | Open the source, inspect its passage, and return to the proposal. | Evidence links identify a specific record and passage.                               |
| 3    | Approve revision 1, then inspect `TASK-101`.                      | The approved due date, task version, and decision link update together.              |
| 4    | Prepare a current reminder, review it, and simulate sending.      | The draft uses the approved commitment; delivery creates a simulated attempt record. |
| 5    | Ask **What changed about deadlines?** and explore the graph.      | Views reflect current records while retaining prior decisions.                       |
| 6    | Switch to **Member** or **Project Beta**.                         | The UI changes its visible scope; Beta does not reuse Alpha's records.               |

To start over, use **Demo & sample data → Reset this project** as Manager. Changes live in your browser; your practice session does not change another teammate's demo.

For missing-owner, stale-update, unsupported-PDF, and failed-delivery examples, see the [full demo guide](docs/demo.md).

## What works today

| Capability                | Implemented in this prototype                                                                   | Boundary                                                                                     |
| ------------------------- | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Evidence intake           | Actual TXT/Markdown reading, pasted text, manual transcription, and original passages           | No PDF parser, OCR, or audio transcription. Unsupported PDF input is labeled honestly.       |
| Meeting proposals         | Limited deterministic parsing of explicit commitments, uncertainty flags, drafts, and revisions | No LLM inference or general meeting understanding.                                           |
| Human review and tasks    | Version checks, explicit approval/rejection, amendments, and preserved finalized outcomes       | Browser-state simulation, not a shared production database.                                  |
| Company memory            | Current-state answers linked to visible records                                                 | Rule-based retrieval, not embeddings or generative AI.                                       |
| Company Detective         | Source-linked sample finance, legal, deadline, and execution signals                            | Illustrative signals for human review, not comprehensive detection or professional findings. |
| Graph and people          | Relationships and summaries derived from visible project records                                | No unsupported lifetime employee-performance claims or automated employment decisions.       |
| Follow-ups                | Draft editing, review, freshness checks, simulated sends/failures, and attempt history          | No real email delivery.                                                                      |
| Jira and ClickUp          | Project/tool-specific synchronization and progress-pull simulations                             | No connected accounts, credentials, API calls, or webhooks.                                  |
| Model routing             | Explanation of proposed private/local AI routes and reusable workflow skills                    | Architecture preview; models and hardware are not integrated or benchmarked.                 |
| Project and role previews | Shared visibility rules across screens and related records                                      | Not authentication or server-enforced authorization. Sample data is shipped to the browser.  |

## Architecture and stack

The application runs entirely in the browser. React screens use a shared workspace provider; domain modules handle review transitions, source intake, visibility, retrieval, and persistence. Hash routes carry project and record identity so navigation returns to the exact context.

| Layer        | Technology / responsibility                                                 |
| ------------ | --------------------------------------------------------------------------- |
| Interface    | React 19, TypeScript, Vite                                                  |
| Components   | Radix Dialog and Select, Lucide line icons                                  |
| Styling      | Custom CSS, responsive layouts, locally bundled Inter, light/dark themes    |
| State        | React context, browser-domain modules, validated `localStorage` persistence |
| Verification | Vitest, Testing Library, jsdom, TypeScript checks, Prettier                 |
| Delivery     | GitHub Actions verification and a static frontend hosted on Netlify         |

```text
Worklore/
├── src/
│   ├── domain/           Review transitions, intake, visibility, memory, persistence
│   ├── screens/          Landing page and the six workspace areas
│   ├── store/            Shared workspace state and React adapter
│   ├── ui/               Common controls, record details, graph model, navigation
│   ├── data/             Original sample-company episode
│   ├── test/             Workflow, state, layout, and interaction regressions
│   ├── App.tsx           Application shell, search, and navigation
│   └── index.css         Theme tokens and shared styles
├── docs/                 Demo, architecture, deployment, and verification guides
├── .github/              CI and contribution templates
├── CONTRIBUTING.md       Collaboration and review workflow
├── .nvmrc                Node.js version
└── package-lock.json     Reproducible dependency versions
```

See [architecture and behavior invariants](docs/architecture.md) for module responsibilities and the distinction between the frontend and the planned AI architecture.

## Getting started

Use **Node.js 24**, npm, and Git. No `.env` file, API key, database, or backend process is required.

```bash
git clone https://github.com/YeamimHossainSajid/Worklore.git
cd Worklore
npm ci --ignore-scripts
npm run dev -- --host 127.0.0.1 --port 5173
```

Open **[localhost:5173](http://127.0.0.1:5173/)**. If that port is occupied, stop the conflicting server or use the URL Vite prints in the terminal.

| Command                               | Purpose                                                             |
| ------------------------------------- | ------------------------------------------------------------------- |
| `npm run dev`                         | Start the development server.                                       |
| `npm run check`                       | Run tests, TypeScript, formatting checks, and the production build. |
| `npm test`                            | Run the regression suite once.                                      |
| `npm run test:watch`                  | Run tests interactively while working.                              |
| `npm run typecheck`                   | Check TypeScript without emitting files.                            |
| `npm run format:check`                | Check formatting without rewriting files.                           |
| `npm run format`                      | Apply the repository's formatting rules.                            |
| `npm run build`                       | Produce the static site in `dist`.                                  |
| `npm run preview -- --host 127.0.0.1` | Preview the production build locally after building.                |

## Quality and verification

[GitHub Actions](https://github.com/YeamimHossainSajid/Worklore/actions/workflows/ci.yml) runs a fresh lockfile install and `npm run check` on pushes and pull requests. The badge above reflects the workflow's current result.

At the approved implementation's December 4, 2026 verification, **57 tests across eight files** passed, alongside TypeScript, formatting, and a production build. Tests cover review revisions, stale updates, record visibility, evidence removal, storage recovery, project isolation, scoped search, graph relationships, and keyboard interactions. This count describes that verification, not a code-coverage percentage or a guarantee about future revisions.

Desktop/mobile layouts and both themes were also inspected in a browser. Evidence and limits are recorded in the [integration record](docs/integration-record.md), [workflow verification](docs/verification.md), and [UI review guide](docs/ui-refinement-review.md).

## Deployment

| Setting           | Value                                                             |
| ----------------- | ----------------------------------------------------------------- |
| Live frontend     | [worklore.netlify.app](https://worklore.netlify.app/)             |
| Source branch     | `main`                                                            |
| Build runtime     | Node.js 24, declared in `.nvmrc`                                  |
| Install           | `npm ci --ignore-scripts` with development dependencies available |
| Build             | `npm run build`                                                   |
| Publish directory | `dist`                                                            |
| Required secrets  | None for the current frontend                                     |

The site uses hash routes, so a root-hosted deployment needs no server-side SPA rewrite for workspace links. Only the generated static output needs hosting. `vite preview` is a local inspection tool, not a production server.

See [deployment instructions](docs/deployment.md) for host configuration, public-build checks, and environment guidance.

## Data and privacy

- **Fictional data only.** People, companies, conversations, amounts, and events in the sample are illustrative. Do not upload real confidential company material.
- **Browser-local state.** Changes persist in `localStorage` under `worklore_workspace_v4`. Localhost and the hosted site have separate state; sessions do not provide concurrent multi-user synchronization.
- **Explicit recovery.** Malformed or incompatible saved data recovers to the sample with a notice. Unavailable storage leaves the session usable with a warning.
- **Role preview is not security.** Hidden sample records remain in the frontend data. Production authorization requires a later server-side implementation.
- **Removal is not secure erasure.** Removing evidence clears original source text and makes dependent views unavailable; historical outcomes may remain stored.
- **Human interpretation is required.** Sample financial, legal, and people-related signals are not allegations, professional conclusions, or employee-performance measurements.

## Hackathon context

Worklore is prepared for **AetherMind 2026, Industry track**. This repository represents the frontend-prototype stage; it does not claim a completed enterprise AI service or a submitted/qualified competition entry.

The team's [submission checklist](docs/submission-readiness.md) records the deliverables and development-window restrictions checked against the [official rulebook](https://media.aethermind.bracucc.org/Aethermind%202026%20Official%20Rulebook.pdf). The permitted working-product phase is December 11–20, 2026. Check current organizer announcements before acting on deadlines or interpreting restrictions.

The public demo and repository links are available. The pitch deck, video, registration, and submission form remain separate team responsibilities.

## Documentation

| Document                                             | Start here when you want to…                                       |
| ---------------------------------------------------- | ------------------------------------------------------------------ |
| [Demo guide](docs/demo.md)                           | Present a complete workflow and demonstrate failure cases.         |
| [Architecture](docs/architecture.md)                 | Understand modules, state transitions, and product invariants.     |
| [Deployment](docs/deployment.md)                     | Build and host the static frontend.                                |
| [Contributing](CONTRIBUTING.md)                      | Make a change safely and prepare it for review.                    |
| [Submission readiness](docs/submission-readiness.md) | Check deliverables and phase boundaries.                           |
| [UI review guide](docs/ui-refinement-review.md)      | Explore the refined controls and interaction checks.               |
| [Verification record](docs/verification.md)          | Review the original rebuild's checks and known limits.             |
| [Integration record](docs/integration-record.md)     | Verify how the original work was preserved and main was published. |

Historical design and implementation records remain in [`docs/superpowers/`](docs/superpowers/). They describe decisions at those stages; this README and the deployment guide describe how to use the current revision.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before making changes. Use a focused branch and pull request, preserve the evidence → review → action workflow, and run appropriate checks before requesting review.

- [Report a bug](https://github.com/YeamimHossainSajid/Worklore/issues/new?template=bug_report.yml)
- [Suggest an improvement](https://github.com/YeamimHossainSajid/Worklore/issues/new?template=improvement.yml)
- [Review pull requests](https://github.com/YeamimHossainSajid/Worklore/pulls)

The original teammate implementation is preserved exactly on [`backup/teammate-original-2026-12-04`](https://github.com/YeamimHossainSajid/Worklore/tree/backup/teammate-original-2026-12-04), at commit `e413a3bacdf25cb8521c166adda8df7298aff6e0`. **Do not delete, rewrite, or use this backup branch for development.** Its original commit remains in main's history.

## Team and acknowledgments

The product concept and original implementation belong to the **Worklore team**. The repository is hosted by [@YeamimHossainSajid](https://github.com/YeamimHossainSajid); the [contributors page](https://github.com/YeamimHossainSajid/Worklore/graphs/contributors) records Git contributions. Git contributions do not represent the team's complete product, research, or design work.

**Development assistance:** OpenAI Codex assisted with source review, planning, frontend implementation, regression tests, documentation, and verification. Superpowers skills guided the development workflow. This disclosure concerns tools used to develop Worklore; it does not imply that a live AI model runs inside this frontend.

**Third-party software:** React, React DOM, Radix UI, Lucide, Fontsource, Vite, TypeScript, Vitest, Testing Library, jsdom, and Prettier are used under their respective licenses. Exact versions are recorded in [`package-lock.json`](package-lock.json). Inter is used in the current interface; the retained Plus Jakarta Sans package and other dependencies keep their own license notices. Screenshots show the actual sample application; no generated image assets are used.

## License

Worklore is available under the **[MIT License](LICENSE)**. Third-party packages and fonts retain their respective licenses.
