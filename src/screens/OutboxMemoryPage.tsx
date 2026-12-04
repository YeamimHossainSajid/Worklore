import { useState } from 'react';
import { Cpu, GitBranch, ShieldCheck } from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { AppSelect } from '../ui/Select';
import { Badge, Empty, Field, PageHead, RecordLink, dateLabel } from '../ui/primitives';

export function OutboxMemoryPage() {
  const w = useWorklore();
  const [tab, setTab] = useState('outbox');
  const [scope, setScope] = useState('all');
  const [work, setWork] = useState('Meeting extraction');
  const [sensitivity, setSensitivity] = useState('Internal');
  const drafts = w.outbox.filter(
    (o) => scope === 'all' || (scope === 'sent' ? o.state === 'Sent' : o.state !== 'Sent'),
  );
  return (
    <>
      <PageHead
        eyebrow="OUTBOX & MEMORY"
        title="Close the loop. Keep the story."
        text="Review outgoing messages and revisit the source, decision and outcome behind each action."
      />
      <section className="panel">
        <div className="toolbar">
          <div className="segmented">
            <button className={tab === 'outbox' ? 'selected' : ''} onClick={() => setTab('outbox')}>
              Outbox
            </button>
            <button className={tab === 'memory' ? 'selected' : ''} onClick={() => setTab('memory')}>
              Activity & memory
            </button>
            <button
              className={tab === 'routing' ? 'selected' : ''}
              onClick={() => setTab('routing')}
            >
              Model routing
            </button>
          </div>
          {tab === 'outbox' && (
            <AppSelect
              label="Filter outbox"
              value={scope}
              onValueChange={setScope}
              options={[
                { value: 'all', label: 'All messages' },
                { value: 'pending', label: 'Not sent' },
                { value: 'sent', label: 'Sent in demo' },
              ]}
            />
          )}
        </div>
        {tab === 'outbox' && (
          <>
            <div className="record-list">
              {drafts.map((o) => (
                <article className="outbox-row" key={o.id}>
                  <div className="row between wrap">
                    <div className="grow">
                      <div className="row wrap">
                        <span className="tiny">
                          {o.id} · {o.kind.toUpperCase()}
                        </span>
                        <Badge>{o.stale ? 'Outdated' : o.state}</Badge>
                      </div>
                      <h3>{o.subject}</h3>
                      <p>
                        {o.stale ? 'Review invalidated' : `To ${o.recipient}`} ·{' '}
                        {o.citations.length} evidence link(s)
                        {o.taskVersion ? ` · Task v${o.taskVersion}` : ''}
                      </p>
                    </div>
                    <RecordLink kind="outbox" id={o.id} className="button secondary">
                      {o.state === 'Sent' ? 'View sent record' : 'Review draft'}
                    </RecordLink>
                  </div>
                </article>
              ))}
            </div>
            {!drafts.length && (
              <Empty
                title="Your outbox is clear"
                text="Prepare a message from a task, a risk signal or a person's work history."
              />
            )}
            <div className="panel-footer">
              Sending is simulated. No messages leave this browser. Edits or task changes require a
              fresh review.
            </div>
          </>
        )}
        {tab === 'memory' && (
          <div className="memory-panel">
            <div className="memory-layers">
              <div>
                <span>01</span>
                <h3>Raw evidence</h3>
                <p>
                  {w.sources.length} available sources. Original wording, independent of a decision.
                </p>
              </div>
              <div>
                <span>02</span>
                <h3>Approved state</h3>
                <p>{w.tasks.length} tasks. Current commitments applied after human review.</p>
              </div>
              <div>
                <span>03</span>
                <h3>Decision history</h3>
                <p>
                  {w.traces.length} visible outcomes. Approved, rejected and failed actions retain
                  their history.
                </p>
              </div>
            </div>
            <h2 className="section-title">Activity trail</h2>
            <div className="timeline">
              {w.traces
                .slice()
                .reverse()
                .map((t) => (
                  <article key={t.id}>
                    <span className="timeline-dot" />
                    <span className="tiny">{dateLabel(t.timestamp)}</span>
                    <h3>
                      <RecordLink kind="trace" id={t.id}>
                        {t.label}
                      </RecordLink>
                    </h3>
                    <p>{t.outcomeRef}</p>
                    <div className="row wrap">
                      <Badge tone={t.validity !== 'Current' ? 'neutral' : undefined}>
                        {t.proposalState}
                      </Badge>
                      <Badge tone={t.validity !== 'Current' ? 'neutral' : undefined}>
                        {t.executionState}
                      </Badge>
                      <span className="tiny">{t.reviewerRef}</span>
                    </div>
                  </article>
                ))}
            </div>
            {!w.traces.length && (
              <Empty
                title="No visible activity yet"
                text="A review decision will create an evidence-linked activity record. Unavailable evidence is excluded from this view."
              />
            )}
          </div>
        )}
        {tab === 'routing' && (
          <div className="routing-panel">
            <div className="callout row">
              <Cpu size={22} />
              <span>
                <strong>Architecture preview.</strong> This selector explains the proposed routing
                policy. No model, agent or external service is running.
              </span>
            </div>
            <div className="form-grid">
              <Field label="Work type">
                <AppSelect
                  value={work}
                  onValueChange={setWork}
                  options={[
                    'Meeting extraction',
                    'Company detective',
                    'Finance & contract review',
                    'People support',
                    'Chief-of-staff briefing',
                  ]}
                />
              </Field>
              <Field label="Data classification">
                <AppSelect
                  value={sensitivity}
                  onValueChange={setSensitivity}
                  options={['Internal', 'Restricted']}
                />
              </Field>
            </div>
            <div className="routing-flow">
              <div>
                <GitBranch size={22} />
                <span>1. Scoped context</span>
                <strong>
                  {w.sources.filter((s) => s.ingestionStatus === 'Ready').length} visible sources
                </strong>
                <p>
                  {w.activeProject.name} · {w.role} preview
                </p>
              </div>
              <Arrow />
              <div>
                <Cpu size={22} />
                <span>2. Proposed route</span>
                <strong>
                  {sensitivity === 'Restricted'
                    ? 'Private local route'
                    : work === 'Meeting extraction'
                      ? 'Small local model'
                      : 'Larger reasoning model'}
                </strong>
                <p>{work}. Exact model and hardware remain to be benchmarked.</p>
              </div>
              <Arrow />
              <div>
                <ShieldCheck size={22} />
                <span>3. Human gate</span>
                <strong>Review before action</strong>
                <p>Evidence, uncertainty and proposed values. No autonomous writes.</p>
              </div>
            </div>
            <h3>Reusable workflow skills</h3>
            <div className="skill-list">
              {[
                'Extract explicit commitments',
                'Compare with approved baseline',
                'Flag discrepancies with evidence',
                'Draft a sourced follow-up',
                'Explain a decision history',
              ].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
            <p className="muted">
              Future implementation: permission-aware retrieval → specialized analysis → validated
              proposal → human approval → tool execution. Finance, legal and people analysis always
              requires accountable human judgment.
            </p>
          </div>
        )}
      </section>
    </>
  );
}
function Arrow() {
  return (
    <span className="routing-arrow" aria-hidden="true">
      →
    </span>
  );
}
