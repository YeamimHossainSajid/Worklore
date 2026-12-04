import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  HelpCircle,
  Lock,
  Mail,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ExecutionBadge,
  ThreeTrackBadges,
} from '../components/StateBadges';
import { useWorklore } from '../store/WorkloreContext';

type LedgerFilter = 'Current' | 'Superseded' | 'Rejected' | 'Full Trace';

const SUGGESTED = [
  'What changed?',
  'Why is BDT 100 flagged?',
  'Which tasks are blocked?',
  'What is the Q1 vendor budget?',
];

export const OutboxMemoryPage: React.FC = () => {
  const {
    activeProject,
    role,
    outbox,
    proposals,
    traces,
    qaHistory,
    isOutboxVisible,
    isProposalVisible,
    updateOutbox,
    markOutboxReady,
    sendOutbox,
    askQuestion,
    setActiveTab,
  } = useWorklore();

  const [peekOutboxId, setPeekOutboxId] = useState<string | null>(null);
  const [ledgerFilter, setLedgerFilter] = useState<LedgerFilter>('Current');
  const [question, setQuestion] = useState('');

  const visibleOutbox = outbox.filter(isOutboxVisible);
  const peekOutbox = visibleOutbox.find((o) => o.id === peekOutboxId) ?? null;

  const visibleProposals = proposals.filter(isProposalVisible);
  const filteredProposals = visibleProposals.filter((p) => {
    if (ledgerFilter === 'Current') return p.validity === 'Current';
    if (ledgerFilter === 'Superseded') return p.validity === 'Superseded';
    if (ledgerFilter === 'Rejected') return p.validity === 'Rejected History';
    return true;
  });

  const visibleTraces = traces.filter((t) =>
    role === 'Manager' ? true : !t.restricted
  );

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    askQuestion(question);
    setQuestion('');
  };

  return (
    <div className="stack-lg">
      {/* Notion Page Header */}
      <div className="notion-page-header">
        <div className="notion-title-row">
          <Mail size={28} />
          <h1 className="notion-page-title">Outbox &amp; Memory</h1>
        </div>
        <p className="notion-page-subtitle">
          {activeProject.name}: Ask grounded questions, send one-click
          reminders and emails, and inspect decision history.
        </p>

        <div className="notion-props-strip">
          <span className="prop-chip">
            <strong className="mono">
              {visibleOutbox.filter((o) => o.state !== 'Sent').length}
            </strong>{' '}
            Queued Outbox
          </span>
          <span className="prop-chip">
            <strong className="mono">{visibleProposals.length}</strong> Ledger
            Records
          </span>
          <span className="prop-chip">
            <strong className="mono">{visibleTraces.length}</strong> Activity
            Traces
          </span>
        </div>
      </div>

      {/* Mission Control & Hybrid Model Routing Strip */}
      <div className="db-section">
        <div className="db-toolbar">
          <h2 className="db-title">
            Mission Control &amp; Hybrid Model Routing
          </h2>
          <span className="badge badge-priv">
            SELF-HOSTED · ZERO EXTERNAL RETENTION
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Workload</th>
                <th>Routing Policy</th>
                <th>Model Endpoint</th>
                <th>Latency</th>
                <th>Run Status</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ fontWeight: 600 }}>
                  HR, Legal &amp; BDT 100 Financial Audit
                </td>
                <td>
                  <span className="badge badge-priv">
                    Local Ollama · Sensitive
                  </span>
                </td>
                <td className="mono">llama3.3:70b-local</td>
                <td className="mono">142 ms</td>
                <td>
                  <span className="badge badge-ok">COMPLETED</span>
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600 }}>
                  Transcript Extraction &amp; Diffing
                </td>
                <td>
                  <span className="badge badge-muted">Private Endpoint</span>
                </td>
                <td className="mono">qwen2.5:32b-vpc</td>
                <td className="mono">98 ms</td>
                <td>
                  <span className="badge badge-ok">COMPLETED</span>
                </td>
              </tr>
              <tr>
                <td style={{ fontWeight: 600 }}>
                  TASK-103 Stale Version Guard
                </td>
                <td>
                  <span className="badge badge-muted">Deterministic Gate</span>
                </td>
                <td className="mono">local-guard-v1</td>
                <td className="mono">14 ms</td>
                <td>
                  <span className="badge badge-err">FAILED (SAFE BLOCK)</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Notion-AI-Style Contextual Ask Bar */}
      <div className="callout callout-blue stack-sm">
        <div style={{ width: '100%' }} className="stack-sm">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <strong style={{ fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Sparkles size={14} /> Ask {activeProject.name} (Grounded in Permitted Records)
            </strong>
            <span className="badge badge-muted">{role} View</span>
          </div>

          <form onSubmit={handleAsk} style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder='Ask e.g. "What changed?", "Why is BDT 100 flagged?", or "Which tasks are blocked?"'
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary btn-sm">
              <Search size={13} /> Ask
            </button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {SUGGESTED.map((sq) => (
              <button
                key={sq}
                type="button"
                className="btn btn-sm"
                onClick={() => askQuestion(sq)}
              >
                <HelpCircle size={12} /> {sq}
              </button>
            ))}
          </div>

          {qaHistory.slice(0, 3).map((qa) => (
            <div
              key={qa.id}
              className={
                qa.status === 'Restricted Access'
                  ? 'callout callout-purple'
                  : qa.status === 'Insufficient Evidence'
                    ? 'callout callout-amber'
                    : 'callout'
              }
              style={{ flexDirection: 'column', gap: 6 }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  width: '100%',
                  gap: 8,
                }}
              >
                <strong>Q: {qa.question}</strong>
                <span
                  className={`badge ${
                    qa.status === 'Answered'
                      ? 'badge-ok'
                      : qa.status === 'Restricted Access'
                        ? 'badge-priv'
                        : 'badge-warn'
                  }`}
                >
                  {qa.status === 'Restricted Access' && <Lock size={11} />}
                  {qa.status.toUpperCase()}
                </span>
              </div>
              <div style={{ fontSize: 13 }}>{qa.answer}</div>
              {qa.citations.length > 0 && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {qa.citations.map((c) => (
                    <button
                      key={`${qa.id}-${c.label}`}
                      type="button"
                      className="link-btn mono"
                      style={{ fontSize: 11.5 }}
                      onClick={() => setActiveTab(c.tab)}
                    >
                      [{c.label}]
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* One-Click Outbox Database */}
      <div className="db-section">
        <div className="db-toolbar">
          <h2 className="db-title">One-Click Outbox (Reminders &amp; Mail)</h2>
          <span className="badge badge-muted">Sample / Simulated</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Recipient</th>
                <th>Subject</th>
                <th>Citations</th>
                <th>State</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visibleOutbox.map((item) => (
                <tr
                  key={item.id}
                  className="clickable-row"
                  onClick={() => setPeekOutboxId(item.id)}
                >
                  <td>
                    <span className="badge badge-muted">{item.kind}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{item.recipient}</td>
                  <td>{item.subject}</td>
                  <td className="mono" style={{ color: 'var(--text-muted)' }}>
                    {item.citations.join(', ')}
                  </td>
                  <td>
                    <ExecutionBadge state={item.state} />
                  </td>
                  <td onClick={(e) => e.stopPropagation()}>
                    {item.state === 'Sent' ? (
                      <span className="mono" style={{ color: 'var(--text-muted)' }}>
                        {item.sentAt}
                      </span>
                    ) : item.state === 'Failed' ? (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={role !== 'Manager'}
                        onClick={() => sendOutbox(item.id, false)}
                      >
                        <RefreshCw size={12} /> Retry
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={role !== 'Manager'}
                        onClick={() => sendOutbox(item.id, false)}
                      >
                        <Send size={12} /> Send
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision Ledger & Activity Trace */}
      <div className="db-section">
        <div className="db-toolbar">
          <h2 className="db-title">Decision Ledger &amp; Activity Trace</h2>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(['Current', 'Superseded', 'Rejected', 'Full Trace'] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`btn btn-sm ${
                    ledgerFilter === tab ? 'btn-primary' : ''
                  }`}
                  onClick={() => setLedgerFilter(tab)}
                >
                  {tab}
                </button>
              )
            )}
          </div>
        </div>

        {ledgerFilter === 'Full Trace' ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Trace</th>
                  <th>Source → Proposal → Reviewer → Outcome</th>
                  <th>Status</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {visibleTraces.map((tr) => (
                  <tr key={tr.id}>
                    <td>
                      <div className="mono" style={{ fontWeight: 600 }}>
                        {tr.id}
                      </div>
                      <div style={{ fontSize: 12.5 }}>{tr.label}</div>
                    </td>
                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 5,
                          fontSize: 12,
                        }}
                      >
                        <span className="mono">{tr.sourceRef}</span>
                        <ArrowRight size={11} />
                        <span className="mono">{tr.proposalRef}</span>
                        <ArrowRight size={11} />
                        <span>{tr.reviewerRef}</span>
                        <ArrowRight size={11} />
                        <span>
                          {tr.redacted ? '[REDACTED]' : tr.outcomeRef}
                        </span>
                      </div>
                    </td>
                    <td>
                      <ThreeTrackBadges
                        proposalState={tr.proposalState}
                        executionState={tr.executionState}
                        validity={tr.validity}
                        redacted={tr.redacted}
                      />
                    </td>
                    <td className="mono">{tr.timestamp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Decision</th>
                  <th>Source</th>
                  <th>Three-Track Status</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {filteredProposals.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {p.proposedValues.title ||
                          p.currentApprovedValues?.title ||
                          p.targetTaskId}
                      </div>
                      <div className="mono" style={{ color: 'var(--text-muted)' }}>
                        {p.id} · rev {p.revision}
                        {p.supersedesDecisionId &&
                          ` · supersedes ${p.supersedesDecisionId}`}
                        {p.supersededByDecisionId &&
                          ` · replaced by ${p.supersededByDecisionId}`}
                      </div>
                    </td>
                    <td className="mono">{p.sourceId}</td>
                    <td>
                      <ThreeTrackBadges
                        proposalState={p.proposalState}
                        executionState={p.executionState}
                        validity={p.validity}
                        redacted={p.redacted}
                      />
                    </td>
                    <td className="mono">{p.updatedAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Notion Right Side-Peek Drawer for Outbox Draft Editing */}
      {peekOutbox && (
        <div className="peek-backdrop" onClick={() => setPeekOutboxId(null)}>
          <div className="peek-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-muted">{peekOutbox.kind}</span>
                <ExecutionBadge state={peekOutbox.state} />
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPeekOutboxId(null)}
              >
                <X size={14} />
              </button>
            </div>

            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              To: <strong style={{ color: 'var(--text-primary)' }}>{peekOutbox.recipient}</strong>{' '}
              ({peekOutbox.recipientRole})
            </div>

            <div className="stack-sm">
              <label style={{ fontSize: 12, fontWeight: 600 }}>Subject</label>
              <input
                type="text"
                value={peekOutbox.subject}
                disabled={peekOutbox.state === 'Sent'}
                onChange={(e) =>
                  updateOutbox(peekOutbox.id, { subject: e.target.value })
                }
              />
            </div>

            <div className="stack-sm">
              <label style={{ fontSize: 12, fontWeight: 600 }}>Message Body</label>
              <textarea
                rows={7}
                value={peekOutbox.body}
                disabled={peekOutbox.state === 'Sent'}
                onChange={(e) =>
                  updateOutbox(peekOutbox.id, { body: e.target.value })
                }
              />
            </div>

            <div className="mono" style={{ color: 'var(--text-muted)' }}>
              Citations: {peekOutbox.citations.join(', ')}
            </div>

            {peekOutbox.errorDetail && (
              <div className="callout callout-red">
                <span className="callout-icon">
                  <AlertTriangle size={16} />
                </span>
                <span style={{ fontSize: 13 }}>{peekOutbox.errorDetail}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {peekOutbox.state === 'Draft' && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => markOutboxReady(peekOutbox.id)}
                >
                  Mark Ready to Send
                </button>
              )}
              {peekOutbox.state !== 'Sent' && (
                <>
                  <button
                    type="button"
                    className="btn"
                    disabled={role !== 'Manager'}
                    onClick={() => sendOutbox(peekOutbox.id, true)}
                  >
                    Simulate Send Failure
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={role !== 'Manager'}
                    onClick={() => sendOutbox(peekOutbox.id, false)}
                  >
                    <Send size={13} />{' '}
                    {peekOutbox.state === 'Failed' ? 'Retry Send' : 'Send Now'}
                  </button>
                </>
              )}
              {peekOutbox.state === 'Sent' && (
                <span className="badge badge-ok">
                  Sent at {peekOutbox.sentAt}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
