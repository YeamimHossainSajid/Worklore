import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, BotMessageSquare, FileText, ShieldAlert } from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { isOpen } from '../domain/model';
import { Badge, Empty, PageHead, RecordLink, dateLabel } from '../ui/primitives';
import './overview.css';

export function CommandPage() {
  const w = useWorklore();
  const [question, setQuestion] = useState('');
  const riskPanelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const target =
      w.navigation.section === 'risks'
        ? riskPanelRef.current
        : w.navigation.section === 'ask'
          ? document.getElementById('overview-ask')
          : null;
    if (!w.navigation.record && target) {
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: 'start' });
    }
  }, [w.navigation.section, w.navigation.record]);
  const pending = w.proposals.filter(isOpen);
  const active = w.tasks.filter((t) => t.fields.status !== 'Done');
  const failures = w.proposals.filter(
    (p) =>
      p.executionState === 'Failed' &&
      p.validity === 'Current' &&
      !w.proposals.some((other) => other.amendsId === p.id && isOpen(other)),
  );
  return (
    <div className="overview-page">
      <PageHead
        title="Overview"
        action={
          <button className="button primary" onClick={() => w.setActiveTab('knowledge')}>
            <FileText size={17} /> Add a source
          </button>
        }
      />
      <div className="metrics-strip">
        {[
          {
            number: pending.length,
            label: 'Pending proposals',
            noun: 'proposal',
            context: 'awaiting review',
            action: 'Review proposals',
            tab: 'review',
            tone: 'pending',
          },
          {
            number: active.length,
            label: 'Active commitments',
            noun: 'commitment',
            context: 'still open',
            action: 'View commitments',
            tab: 'review',
            tone: 'active',
          },
          {
            number: w.alerts.length,
            label: 'Open risk signals',
            noun: 'risk signal',
            context: w.alerts.length ? 'to look into' : 'currently flagged',
            action: 'Inspect risks',
            tab: 'risks',
            tone: 'risks',
          },
          {
            number: w.sources.filter((s) => s.ingestionStatus === 'Ready').length,
            label: 'Sources with readable text',
            noun: 'source',
            context: 'with readable text',
            action: 'Browse sources',
            tab: 'knowledge',
            tone: 'sources',
          },
        ].map(({ number, label, noun, context, action, tab, tone }) => {
          const noRisks = tab === 'risks' && !w.alerts.length;
          return (
            <button
              className={`metric metric-${tone}${number === 0 ? ' metric-empty' : ''}`}
              key={label}
              aria-description={label}
              disabled={noRisks}
              onClick={() => {
                if (tab === 'risks') {
                  w.openSection('risks');
                  riskPanelRef.current?.focus({ preventScroll: true });
                  riskPanelRef.current?.scrollIntoView({ block: 'start' });
                } else if (tone === 'pending') w.setWorkView('proposals', 'pending');
                else if (tone === 'active') w.setWorkView('commitments', 'active');
                else w.setActiveTab('knowledge');
              }}
            >
              <span className="metric-message">
                <span className="metric-heading">
                  <strong className="metric-number">{number}</strong>{' '}
                  {number === 1 ? noun : `${noun}s`}
                </span>{' '}
                <span className="metric-context">{context}</span>
              </span>{' '}
              <span className="metric-foot">
                {noRisks ? (
                  'No open signals'
                ) : (
                  <>
                    {action} <ArrowRight size={18} aria-hidden="true" />
                  </>
                )}
              </span>
            </button>
          );
        })}
      </div>
      {!!w.sources.length && (
        <details className="workspace-briefing">
          <summary>
            Workspace briefing <span className="muted">Changes, blockers & follow-ups</span>
          </summary>
          <div className="briefing-columns">
            <section>
              <h3>Latest recorded changes</h3>
              {[...w.proposals]
                .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
                .slice(0, 3)
                .map((p) => (
                  <p key={p.id}>
                    <RecordLink kind="proposal" id={p.id}>
                      {p.proposedValues.title ?? p.currentApprovedValues?.title ?? p.id}
                    </RecordLink>
                    <small>
                      {dateLabel(p.updatedAt)} · {p.proposalState} / {p.executionState}
                    </small>
                  </p>
                ))}
            </section>
            <section>
              <h3>Needs follow-up</h3>
              {w.tasks
                .filter((t) => t.fields.status === 'Blocked')
                .map((t) => (
                  <p key={t.id}>
                    <RecordLink kind="task" id={t.id}>
                      {t.fields.title}
                    </RecordLink>
                    <Badge>Blocked</Badge>
                  </p>
                ))}
              {failures.map((p) => (
                <p key={p.id}>
                  <RecordLink kind="proposal" id={p.id}>
                    Review failed update · {p.id}
                  </RecordLink>
                </p>
              ))}
              <p>{w.outbox.filter((o) => o.state !== 'Sent').length} outgoing drafts not sent.</p>
              <button className="text-link" onClick={() => w.setActiveTab('outbox')}>
                Review outbox <ArrowRight size={14} />
              </button>
            </section>
          </div>
          <small>
            Derived from records visible to your current project and role. Dates are recorded
            activity dates, not a claim of activity today.
          </small>
        </details>
      )}
      {!w.sources.length ? (
        <>
          <section className="panel">
            <Empty
              title="Start with a source"
              text="This project is empty. Add a document or transcript to prepare your first proposal."
              action={
                <button className="button primary" onClick={() => w.setActiveTab('knowledge')}>
                  Add source <ArrowRight size={16} />
                </button>
              }
            />
          </section>
          <section
            className="panel risk-panel"
            ref={riskPanelRef}
            tabIndex={-1}
            aria-labelledby="empty-risks-title"
          >
            <div className="section-heading">
              <h2 id="empty-risks-title">Risk signals</h2>
            </div>
            <Empty
              title="No open risk signals"
              text="Signals appear here when visible project records need attention."
            />
          </section>
        </>
      ) : (
        <div className="overview-grid">
          <section className="panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">HUMAN DECISIONS FIRST</p>
                <h2>
                  Your review queue{' '}
                  <span className="count">{pending.length + failures.length}</span>
                </h2>
              </div>
              <button className="text-link" onClick={() => w.setActiveTab('review')}>
                View all <ArrowRight size={16} />
              </button>
            </div>
            <div className="record-list">
              {[...pending, ...failures].map((p) => (
                <div className="review-row" key={p.id}>
                  <span
                    className={`row-indicator ${p.executionState === 'Failed' ? 'danger' : ''}`}
                  />
                  <div className="grow">
                    <div className="row wrap">
                      <span className="tiny">{p.id}</span>
                      <Badge>
                        {p.executionState === 'Failed' ? 'Failed update' : p.proposalState}
                      </Badge>
                    </div>
                    <h3>
                      {p.proposedValues.title ??
                        w.tasks.find((t) => t.id === p.targetTaskId)?.fields.title ??
                        'Task change'}
                    </h3>
                    <p>
                      {p.uncertaintyFlags.length
                        ? p.uncertaintyFlags.join(' · ')
                        : p.executionState === 'Failed'
                          ? 'The task changed. A refreshed review is required.'
                          : `${p.currentApprovedValues?.dueDate ?? 'No date'} → ${p.proposedValues.dueDate ?? 'No date'}`}
                    </p>
                  </div>
                  <RecordLink className="button secondary compact" kind="proposal" id={p.id}>
                    <span className="sr-only">Review {p.id}</span>
                    <span aria-hidden="true">Review</span>
                  </RecordLink>
                </div>
              ))}
              {!pending.length && !failures.length && (
                <Empty
                  title="All caught up"
                  text="Every available proposal has a decision. New meeting notes will appear here for review."
                />
              )}
            </div>
            <div className="panel-footer">
              <ShieldAlert size={15} />
              <span>Proposals stay separate from approved work until a manager reviews them.</span>
            </div>
          </section>
          <section
            className="panel risk-panel"
            ref={riskPanelRef}
            tabIndex={-1}
            aria-labelledby="overview-risks-title"
          >
            <div className="section-heading">
              <div>
                <p className="eyebrow">COMPANY DETECTIVE</p>
                <h2 id="overview-risks-title">Risk signals</h2>
              </div>
              <span className="overview-risk-icon" aria-hidden="true">
                <ShieldAlert size={22} />
              </span>
            </div>
            {w.alerts.map((a) => (
              <div className={`risk-row risk-${a.severity.toLowerCase()}`} key={a.id}>
                <div className="row between">
                  <span className="tiny">{a.category.replaceAll('_', ' ')}</span>
                  <Badge>{a.severity}</Badge>
                </div>
                <RecordLink kind="alert" id={a.id} className="risk-title">
                  {a.title}
                </RecordLink>
                <p>{a.impact}</p>
                <span className="tiny risk-evidence">
                  <FileText size={13} aria-hidden="true" /> Evidence linked · {a.sourceId}
                </span>
              </div>
            ))}
            {!w.alerts.length && (
              <Empty
                title="No open signals"
                text="No unresolved sample risk signals are available for your role."
              />
            )}
            <div className="panel-footer">
              Sample signals support review; they are not legal or financial conclusions.
            </div>
          </section>
        </div>
      )}
      <section
        className="panel ask-panel"
        id="overview-ask"
        tabIndex={-1}
        aria-label="Ask company memory"
      >
        <div className="ask-intro">
          <span className="overview-bot" aria-hidden="true">
            <BotMessageSquare size={28} strokeWidth={1.7} />
          </span>
          <div>
            <h2>Ask your company memory</h2>
            <p>Current records. Traceable answers. Scoped to this project and role.</p>
          </div>
          <Badge tone="neutral">Demo retrieval</Badge>
        </div>
        <form
          className="ask-form"
          onSubmit={(e) => {
            e.preventDefault();
            w.askQuestion(question);
            setQuestion('');
          }}
        >
          <label className="sr-only" htmlFor="memory-question">
            Ask company memory
          </label>
          <input
            id="memory-question"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="What changed about our deadlines?"
          />
          <button className="button primary" disabled={!question.trim()}>
            Ask <ArrowRight size={17} />
          </button>
        </form>
        <div className="question-prompts">
          {['What changed about deadlines?', 'What is blocked?', 'Show financial risks'].map(
            (q) => (
              <button key={q} onClick={() => w.askQuestion(q)}>
                {q} <ArrowUpRight size={13} />
              </button>
            ),
          )}
        </div>
        {w.qaHistory
          .slice(-3)
          .reverse()
          .map((answer) => (
            <article className="answer" key={answer.id}>
              <div className="row between wrap">
                <h3>{answer.question}</h3>
                <Badge>{answer.status}</Badge>
              </div>
              <p className="preserve-lines">{answer.answer}</p>
              <div className="row wrap">
                {answer.citations.map(
                  (c) =>
                    c.kind &&
                    c.id && (
                      <RecordLink
                        key={`${c.id}-${c.locator}`}
                        id={c.id}
                        kind={c.kind}
                        locator={c.locator}
                      >
                        {c.label}
                      </RecordLink>
                    ),
                )}
              </div>
              <small>
                Recomputed from currently available records. This is a deterministic frontend
                demonstration, not a model response.
              </small>
            </article>
          ))}
      </section>
    </div>
  );
}
