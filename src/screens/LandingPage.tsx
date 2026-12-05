import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  FileText,
  GitPullRequest,
  Moon,
  ShieldCheck,
  Sun,
  Waypoints,
  CalendarDays,
  UserRoundSearch,
  RefreshCw,
  Check,
} from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { Badge } from '../ui/primitives';

const workflows = [
  {
    name: 'Change a deadline',
    Icon: CalendarDays,
    record: 'PROP-201',
    title: 'A new date, with the reason attached.',
    you: 'Add meeting notes with the revised deadline.',
    worklore: 'Shows the old and proposed dates beside the source passage.',
    outcome: 'After your approval, the task changes and the decision stays linked.',
    from: 'Dec 18',
    to: 'Dec 20',
    label: 'Proposed deadline',
    state: 'Awaiting Review',
  },
  {
    name: 'Resolve a missing owner',
    Icon: UserRoundSearch,
    record: 'PROP-202',
    title: 'An action item needs someone responsible.',
    you: 'Review a follow-up with no clear owner.',
    worklore: 'Flags the missing owner and keeps approval blocked.',
    outcome: 'You clarify the assignment, save a revision, then review it.',
    from: 'Unassigned',
    to: 'Your choice',
    label: 'Owner to clarify',
    state: 'Needs Clarification',
  },
  {
    name: 'Handle a changed task',
    Icon: RefreshCw,
    record: 'DEC-003',
    title: 'The task changed. Review before applying.',
    you: 'Open an approved update that could not be applied.',
    worklore: 'Shows that the task version changed and preserves the current task.',
    outcome: 'A fresh amendment returns to review before another update.',
    from: 'Version 1',
    to: 'Version 2',
    label: 'Task version changed',
    state: 'Failed',
  },
];

export function LandingPage() {
  const { navigation, setRole, theme, toggleTheme, proposals } = useWorklore();
  const [workflowIndex, setWorkflowIndex] = useState(0);
  const workflow = workflows[workflowIndex];
  const exampleAvailable = proposals.some((p) => p.id === workflow.record);
  const enter = () => {
    setRole('Manager');
    navigation.navigate('proj-alpha', 'command');
  };
  return (
    <div className="landing">
      <header className="landing-nav">
        <a className="brand" href="#/">
          <span className="brand-mark">
            w<span>•</span>
          </span>
          worklore<span className="brand-tag">WORK, WITH CONTEXT.</span>
        </a>
        <div className="row">
          <a href="#how-it-works" className="landing-anchor">
            How it works
          </a>
          <a href="#workflows" className="landing-anchor">
            Workflows
          </a>
          <button
            className="icon-button"
            aria-label={theme === 'light' ? 'Use dark theme' : 'Use light theme'}
            title={theme === 'light' ? 'Use dark theme' : 'Use light theme'}
            onClick={toggleTheme}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button className="button secondary" onClick={enter}>
            Open demo <ArrowUpRight size={16} />
          </button>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="live-dot" /> COMPANY KNOWLEDGE, PUT TO WORK
            </p>
            <h1>
              You do the work.
              <br />
              We keep the <em>lore.</em>
            </h1>
            <p className="hero-description">
              Turn scattered conversations into decisions your team can trust. Keep the evidence,
              the approval, and the next action connected.
            </p>
            <div className="row wrap">
              <button className="button primary large" onClick={enter}>
                Enter Workspace <ArrowRight size={18} />
              </button>
              <a className="text-link" href="#how-it-works">
                See the workflow <ArrowRight size={16} />
              </a>
            </div>
            <p className="hero-footnote">
              Interactive frontend demo · Sample company data · No account required
            </p>
            <div className="hero-principles">
              <span>
                <FileText size={16} /> Every change has a source
              </span>
              <span>
                <ShieldCheck size={16} /> You stay in control
              </span>
            </div>
          </div>
          <div className="hero-art">
            <div className="artifact-top">
              <span className="eyebrow">THE LIFE OF A DECISION</span>
              <span className="tiny">PROJECT ALPHA / DEMO</span>
            </div>
            <div className="paper-note">
              <span className="step-number">01</span>
              <div>
                <span className="tiny">MEETING TRANSCRIPT · DEC 03</span>
                <p>“Two more checks. Let’s move the deadline to December 20.”</p>
                <span className="tiny">Nadia Rahman · Compliance audit</span>
              </div>
            </div>
            <div className="connector-line" />
            <div className="decision-preview">
              <div className="row between">
                <span className="eyebrow">PROPOSED CHANGE</span>
                <Badge>Awaiting Review</Badge>
              </div>
              <h3>Q4 compliance checklist</h3>
              <div className="hero-diff">
                <div>
                  <span className="tiny">APPROVED</span>
                  <strong>Dec 18</strong>
                </div>
                <ArrowRight size={24} />
                <div>
                  <span className="tiny">PROPOSED</span>
                  <strong>Dec 20</strong>
                </div>
              </div>
              <div className="row between decision-footer">
                <span className="tiny">Source linked. Owner unchanged.</span>
                <ShieldCheck size={21} />
              </div>
            </div>
            <div className="connector-line" />
            <div className="outcome-preview">
              <span className="icon-tile">
                <GitPullRequest size={20} />
              </span>
              <div>
                <strong>A deliberate next step.</strong>
                <p>Review first. Update the task. Keep the history.</p>
              </div>
            </div>
            <div className="artifact-foot">
              <Waypoints size={16} /> One thread from conversation to commitment.
            </div>
          </div>
        </section>
        <section id="how-it-works" className="landing-process">
          <div className="landing-section-heading">
            <div>
              <p className="eyebrow">HOW IT WORKS</p>
              <h2>From a conversation to a clear next step.</h2>
            </div>
            <p>
              Worklore connects the context.
              <br />
              Your team makes the decisions.
            </p>
          </div>
          <ol className="process-steps">
            <li>
              <div className="process-step-top">
                <span>01</span>
                <span>You add</span>
              </div>
              <h3>Bring the source</h3>
              <p>Add meeting notes or document text to the project.</p>
              <div className="process-artifact">
                <FileText size={17} aria-hidden="true" />
                <span>
                  Meeting notes<small>“Move the deadline to Dec 20.”</small>
                </span>
              </div>
            </li>
            <li>
              <div className="process-step-top">
                <span>02</span>
                <span>Worklore connects</span>
              </div>
              <h3>See what would change</h3>
              <p>Compare the proposal with the current task and its evidence.</p>
              <div className="process-artifact process-date">
                <span>Dec 18</span>
                <ArrowRight size={16} aria-hidden="true" />
                <strong>Dec 20</strong>
              </div>
            </li>
            <li>
              <div className="process-step-top">
                <span>03</span>
                <span>You decide</span>
              </div>
              <h3>Review, then approve</h3>
              <p>Clarify, edit or reject. Approval is always a human decision.</p>
              <div className="process-artifact">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>
                  Source checked<small>Ready for your decision</small>
                </span>
              </div>
            </li>
            <li>
              <div className="process-step-top">
                <span>04</span>
                <span>Your team follows through</span>
              </div>
              <h3>Keep the work connected</h3>
              <p>Track the task, review follow-ups and revisit why it changed.</p>
              <div className="process-artifact">
                <Check size={18} className="process-success" aria-hidden="true" />
                <span>
                  Task updated<small>Decision and source retained</small>
                </span>
              </div>
            </li>
          </ol>
          <p className="process-caption">
            Example path after approval. Missing details or changed tasks return to review.
          </p>
        </section>
        <section id="workflows" className="landing-examples">
          <div className="landing-section-heading">
            <div>
              <p className="eyebrow">EVERYDAY WORKFLOWS</p>
              <h2>See it in a real work situation.</h2>
            </div>
            <p>
              Three situations from the sample project.
              <br />
              One thread from evidence to action.
            </p>
          </div>
          <div className="workflow-explorer">
            <div className="workflow-choices" role="group" aria-label="Choose a workflow">
              {workflows.map(({ name, Icon }, i) => (
                <button
                  key={name}
                  aria-pressed={i === workflowIndex}
                  aria-controls="workflow-example"
                  onClick={() => setWorkflowIndex(i)}
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{name}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              ))}
            </div>
            <section
              id="workflow-example"
              className="workflow-example"
              aria-label="Workflow example"
            >
              <div className="workflow-example-heading">
                <h3>{workflow.title}</h3>
                <div className="workflow-example-state">
                  <small>Example starting state</small>
                  <Badge>{workflow.state}</Badge>
                </div>
              </div>
              <div className="workflow-evidence">
                <span>{workflow.label}</span>
                <div>
                  <span>{workflow.from}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                  <strong>{workflow.to}</strong>
                </div>
              </div>
              <ol className="workflow-stages">
                {[
                  ['You', workflow.you],
                  ['Worklore', workflow.worklore],
                  ['Outcome', workflow.outcome],
                ].map(([label, text]) => (
                  <li key={label}>
                    <h4>{label}</h4>
                    <p>{text}</p>
                  </li>
                ))}
              </ol>
              <div className="workflow-example-footer">
                <button
                  className="button secondary"
                  disabled={!exampleAvailable}
                  onClick={() => {
                    setRole('Manager');
                    navigation.openRecord({
                      projectId: 'proj-alpha',
                      kind: 'proposal',
                      id: workflow.record,
                    });
                  }}
                >
                  Explore this example <ArrowUpRight size={16} aria-hidden="true" />
                </button>
                <span>
                  {exampleAvailable ? (
                    <>
                      Opens the current demo record.
                      <br />
                      Your demo changes are kept.
                    </>
                  ) : (
                    <>
                      This record is unavailable in your current demo.
                      <br />
                      Open the workspace to explore available records.
                    </>
                  )}
                </span>
              </div>
            </section>
          </div>
        </section>
        <section className="landing-capabilities" aria-labelledby="capabilities-title">
          <div className="landing-section-intro">
            <p className="eyebrow">THE PLATFORM</p>
            <h2 id="capabilities-title">One record connects the work.</h2>
            <p>
              Explore the working frontend with sample data. Processing and external actions are
              simulated.
            </p>
          </div>
          <div className="capability-list">
            {[
              {
                title: 'Company memory',
                text: 'Find the original wording and follow citations back to their source.',
                tab: 'command' as const,
                section: 'ask',
                label: 'Ask memory',
              },
              {
                title: 'Knowledge graph',
                text: 'Trace how evidence, decisions, people and commitments connect.',
                tab: 'graph' as const,
                label: 'Explore connections',
              },
              {
                title: 'Meeting-to-proposal review',
                text: 'Compare changes, clarify missing details and approve a specific revision.',
                tab: 'review' as const,
                label: 'Review proposals',
              },
              {
                title: 'Company detective',
                text: 'Inspect operational, financial and contract signals with supporting evidence. People make the judgment.',
                tab: 'command' as const,
                section: 'risks',
                label: 'Inspect risk signals',
              },
              {
                title: 'People & history',
                text: 'Bring responsibilities and work history into a conversation, with reviewed follow-up drafts.',
                tab: 'people' as const,
                label: 'Meet the sample team',
              },
              {
                title: 'Follow-through',
                text: 'Review outgoing messages and track work-tool progress. Sending and Jira / ClickUp sync are local simulations.',
                tab: 'outbox' as const,
                label: 'Review the outbox',
              },
            ].map((item, index) => (
              <article key={item.title}>
                <span className="capability-index">0{index + 1}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <button
                    className="text-link"
                    onClick={() =>
                      navigation.navigate('proj-alpha', item.tab, undefined, {
                        section: item.section,
                        ...(item.tab === 'review' ? { view: 'proposals', filter: 'pending' } : {}),
                      })
                    }
                  >
                    {item.label} <ArrowRight size={15} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
        <section className="landing-architecture" aria-labelledby="architecture-title">
          <div className="landing-section-intro">
            <p className="eyebrow">HOW WORKLORE KEEPS CONTEXT</p>
            <h2 id="architecture-title">Evidence stays. Decisions evolve.</h2>
            <p>Three connected records keep a suggestion distinct from an approved action.</p>
          </div>
          <ol className="architecture-flow">
            <li>
              <span>01 · Evidence</span>
              <h3>What was said</h3>
              <p>Source text and citations preserve the original context.</p>
            </li>
            <li>
              <span>02 · Commitments</span>
              <h3>What was agreed</h3>
              <p>Human approval applies a specific revision. Later edits need a new review.</p>
            </li>
            <li>
              <span>03 · History</span>
              <h3>What happened</h3>
              <p>Attempts, failures and amendments remain connected to the decision.</p>
            </li>
          </ol>
          <div className="architecture-notes">
            <p>
              <strong>Working in this demo</strong>
              <br />
              Review gates, revision checks, evidence links and project/role preview scoping. TXT
              and Markdown are read locally.
            </p>
            <p>
              <strong>Simulated here</strong>
              <br />
              Rule-based extraction, record retrieval, risk examples, delivery and tool sync.
              Browser preview roles are not production authorization.
            </p>
            <details>
              <summary>Planned architecture: private deployment, agents & routing</summary>
              <p>
                Specialized agents would handle extraction, retrieval, risk signals and follow-ups,
                using reusable workflow skills. Private or hybrid model routing would select
                processing based on the task and data sensitivity.
              </p>
              <p>
                Self-hosted deployment, server-enforced access, real models, authentication, PDF/OCR
                and external connectors require a backend build. These are proposed capabilities,
                not active services or privacy guarantees.
              </p>
            </details>
          </div>
        </section>
        <section className="landing-note">
          <ShieldCheck size={24} />
          <div>
            <h3>Designed for company control. Demonstrated honestly.</h3>
            <p>
              This mockup runs in your browser. AI responses, email delivery, permissions and Jira /
              ClickUp connections are simulations. Private deployment, real authentication and model
              integrations belong to the later build phase.
            </p>
          </div>
        </section>
      </main>
      <footer className="landing-footer">
        <span className="brand small">
          worklore<span className="teal">•</span>
        </span>
        <span>AetherMind 2026 · Industry track · Frontend prototype</span>
        <span>Evidence → Decision → Action</span>
      </footer>
    </div>
  );
}
