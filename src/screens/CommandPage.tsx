import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCheck,
  FileText,
  ListChecks,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { isOpen } from '../domain/model';
import { Badge, Empty, PageHead, RecordLink } from '../ui/primitives';

export function CommandPage() {
  const w = useWorklore();
  const [question, setQuestion] = useState('');
  const pending = w.proposals.filter(isOpen);
  const active = w.tasks.filter((t) => t.fields.status !== 'Done');
  const failures = w.proposals.filter(
    (p) =>
      p.executionState === 'Failed' &&
      p.validity === 'Current' &&
      !w.proposals.some((other) => other.amendsId === p.id && isOpen(other)),
  );
  return (
    <>
      <PageHead
        eyebrow="YOUR WORKSPACE, AT A GLANCE"
        title="Know what needs you."
        text={`${w.activeProject.name} · A clear view of decisions, commitments and loose ends.`}
        action={
          <button className="button primary" onClick={() => w.setActiveTab('knowledge')}>
            <FileText size={17} /> Add a source
          </button>
        }
      />
      <div className="metrics-strip">
        {[
          [pending.length, 'Pending proposals', ListChecks, 'review'],
          [active.length, 'Active commitments', CheckCheck, 'review'],
          [w.alerts.length, 'Open risk signals', ShieldAlert, 'command'],
          [
            w.sources.filter((s) => s.ingestionStatus === 'Ready').length,
            'Sources with readable text',
            FileText,
            'knowledge',
          ],
        ].map(([number, label, Icon, tab]) => {
          const Glyph = Icon as typeof FileText;
          return (
            <button
              className="metric"
              key={String(label)}
              onClick={() => w.setActiveTab(tab as 'review' | 'command' | 'knowledge')}
            >
              <div className="row between">
                <span>{String(label)}</span>
                <Glyph size={18} />
              </div>
              <strong>{String(number).padStart(2, '0')}</strong>
              <span className="metric-foot">
                View records <ArrowUpRight size={14} />
              </span>
            </button>
          );
        })}
      </div>
      {!w.sources.length ? (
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
          <section className="panel risk-panel">
            <div className="section-heading">
              <div>
                <p className="eyebrow">COMPANY DETECTIVE</p>
                <h2>Worth a closer look</h2>
              </div>
              <ShieldAlert size={21} />
            </div>
            {w.alerts.map((a) => (
              <div className="risk-row" key={a.id}>
                <div className="row between">
                  <span className="tiny">{a.category.replaceAll('_', ' ')}</span>
                  <Badge>{a.severity}</Badge>
                </div>
                <RecordLink kind="alert" id={a.id} className="risk-title">
                  {a.title}
                </RecordLink>
                <p>{a.impact}</p>
                <span className="tiny">Evidence linked · {a.sourceId}</span>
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
      <section className="panel ask-panel">
        <div className="ask-intro">
          <span className="icon-tile teal">
            <Send size={20} />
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
    </>
  );
}
