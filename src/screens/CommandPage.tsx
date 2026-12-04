import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Clock,
  LayoutDashboard,
  Lock,
  Mail,
  RefreshCw,
  Scale,
  X,
} from 'lucide-react';
import {
  DetectiveBadge,
  ThreeTrackBadges,
} from '../components/StateBadges';
import { useWorklore } from '../store/WorkloreContext';

export const CommandPage: React.FC = () => {
  const {
    activeProject,
    role,
    tasks,
    proposals,
    alerts,
    outbox,
    isTaskVisible,
    isProposalVisible,
    isAlertVisible,
    isOutboxVisible,
    setActiveTab,
    draftOutboxFromAlert,
    rejectProposal,
    resetSample,
  } = useWorklore();

  const [peekAlertId, setPeekAlertId] = useState<string | null>(null);
  const [whatChangedOpen, setWhatChangedOpen] = useState(true);

  const visibleTasks = tasks.filter(isTaskVisible).filter((t) => !t.redacted);
  const visibleProposals = proposals.filter(isProposalVisible);
  const visibleAlerts = alerts.filter(isAlertVisible);
  const queuedOutbox = outbox
    .filter(isOutboxVisible)
    .filter((o) => o.state !== 'Sent');

  const pendingReviews = visibleProposals.filter(
    (p) =>
      p.proposalState === 'Awaiting Review' ||
      p.proposalState === 'Needs Clarification'
  );

  const restrictedHidden =
    role === 'Member'
      ? alerts.filter((a) => !isAlertVisible(a)).length
      : 0;

  const peekAlert = visibleAlerts.find((a) => a.id === peekAlertId) ?? null;

  return (
    <div className="stack-lg">
      {/* Notion Page Header */}
      <div className="notion-page-header">
        <div className="notion-title-row">
          <LayoutDashboard size={28} />
          <h1 className="notion-page-title">Command &amp; Detective</h1>
        </div>
        <p className="notion-page-subtitle">
          {activeProject.name}: Executive brief, anomaly detection, and
          evidence-linked updates.
        </p>

        <div className="notion-props-strip">
          <span className="prop-chip">
            <strong className="mono">{visibleTasks.length}</strong> Active Tasks
          </span>
          <span className="prop-chip">
            <strong className="mono">{pendingReviews.length}</strong> Pending
            Reviews
          </span>
          <span className="prop-chip">
            <strong className="mono">{visibleAlerts.length}</strong> Detective
            Alerts
          </span>
          <span className="prop-chip">
            <strong className="mono">{queuedOutbox.length}</strong> Outbox
            Drafts
          </span>
          {activeProject.isSample && (
            <button
              type="button"
              className="btn btn-sm"
              style={{ marginLeft: 'auto' }}
              onClick={resetSample}
            >
              <RefreshCw size={12} /> Reset Sample
            </button>
          )}
        </div>
      </div>

      {restrictedHidden > 0 && (
        <div className="callout callout-purple">
          <span className="callout-icon">
            <Lock size={17} />
          </span>
          <div style={{ fontSize: 13.5 }}>
            <strong>Restricted Access ({role} View):</strong>{' '}
            {restrictedHidden} Manager-restricted alert(s) are hidden. Switch to{' '}
            <strong>Manager</strong> to inspect restricted financial or security
            items.
          </div>
        </div>
      )}

      {/* Chief-of-Staff Daily Briefing */}
      <div className="callout callout-blue">
        <span className="callout-icon">
          <ClipboardList size={18} />
        </span>
        <div style={{ flex: 1 }} className="stack-sm">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <strong>Chief-of-Staff Daily Briefing</strong>
            <span className="badge badge-muted">Sample / Simulated</span>
          </div>
          <div style={{ fontSize: 13.5 }}>
            <strong>What Changed:</strong> <span className="mono">DEC-002</span>{' '}
            shifted API Schema Freeze to <span className="mono">2026-12-16</span>.{' '}
            <strong>Blocked Work:</strong> <span className="mono">PROP-202</span>{' '}
            is missing an owner and <span className="mono">DEC-003</span> failed
            on a stale task version. <strong>Active Risks:</strong>{' '}
            {visibleAlerts.length} detective alert(s) open.
          </div>
        </div>
      </div>

      {/* Company Detective Callout Blocks */}
      <div className="stack-sm">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>
            Company Detective Callouts
          </h2>
          <span className="badge badge-muted">Sample / Simulated</span>
        </div>

        {visibleAlerts.map((alt) => {
          const calloutClass =
            alt.category === 'FINANCIAL RISK' || alt.category === 'LEGAL RISK'
              ? 'callout callout-red'
              : 'callout callout-amber';
          const CalloutIcon =
            alt.category === 'FINANCIAL RISK'
              ? AlertTriangle
              : alt.category === 'LEGAL RISK'
                ? Scale
                : Clock;

          return (
            <div key={alt.id} className={calloutClass}>
              <span className="callout-icon">
                <CalloutIcon size={17} />
              </span>
              <div style={{ flex: 1 }} className="stack-sm">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <DetectiveBadge category={alt.category} />
                  <strong>{alt.title}</strong>
                  <span className="mono" style={{ color: 'var(--text-muted)' }}>
                    {alt.id} · Owner: {alt.affectedOwner}
                  </span>
                </div>

                <div style={{ fontSize: 13.5 }}>{alt.impact}</div>

                <div
                  className="mono"
                  style={{ fontSize: 12, color: 'var(--text-muted)' }}
                >
                  Source: {alt.sourceId} ({alt.sourceLocator}): &ldquo;
                  {alt.citedLine}&rdquo;
                </div>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setPeekAlertId(alt.id)}
                  >
                    Open Side-Peek
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => draftOutboxFromAlert(alt.id, 'Email')}
                  >
                    <Mail size={12} /> Draft Escalation Mail
                  </button>
                  {alt.category === 'LEGAL RISK' && alt.linkedProposalId && (
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={role !== 'Manager'}
                      onClick={() =>
                        rejectProposal(
                          alt.linkedProposalId!,
                          'Rejected due to contractual SLA exposure.'
                        )
                      }
                    >
                      Reject Proposal
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Notion Toggle Block: What Changed Brief */}
      <div className="toggle-block stack-sm">
        <button
          type="button"
          className="toggle-summary"
          onClick={() => setWhatChangedOpen((v) => !v)}
        >
          {whatChangedOpen ? (
            <ChevronDown size={16} />
          ) : (
            <ChevronRight size={16} />
          )}
          <span>What Changed Brief ({visibleProposals.length} records)</span>
        </button>

        {whatChangedOpen && (
          <div className="stack-sm" style={{ paddingLeft: 24, paddingTop: 6 }}>
            {visibleProposals.slice(0, 5).map((p) => (
              <div
                key={p.id}
                style={{
                  padding: '10px 12px',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 7,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <span className="mono" style={{ fontWeight: 600 }}>
                      {p.id}
                    </span>{' '}
                    <strong>
                      {p.proposedValues.title ||
                        p.currentApprovedValues?.title ||
                        p.targetTaskId}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className="link-btn mono"
                      style={{ fontSize: 12 }}
                      onClick={() => setActiveTab('knowledge')}
                    >
                      {p.sourceId}
                    </button>
                    <button
                      type="button"
                      className="link-btn"
                      style={{ fontSize: 12.5 }}
                      onClick={() => setActiveTab('review')}
                    >
                      Review
                    </button>
                  </div>
                </div>
                <ThreeTrackBadges
                  proposalState={p.proposalState}
                  executionState={p.executionState}
                  validity={p.validity}
                  redacted={p.redacted}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Notion Right Side-Peek Drawer */}
      {peekAlert && (
        <div className="peek-backdrop" onClick={() => setPeekAlertId(null)}>
          <div className="peek-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <DetectiveBadge category={peekAlert.category} />
                <span className="mono" style={{ color: 'var(--text-muted)' }}>
                  {peekAlert.id}
                </span>
              </div>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => setPeekAlertId(null)}
              >
                <X size={14} />
              </button>
            </div>

            <h2 style={{ margin: 0, fontSize: 20 }}>{peekAlert.title}</h2>
            <div style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
              {peekAlert.impact}
            </div>

            <div className="callout">
              <div style={{ fontSize: 13 }}>
                <div
                  className="mono"
                  style={{ color: 'var(--text-muted)', marginBottom: 4 }}
                >
                  {peekAlert.sourceId} · {peekAlert.sourceLocator}
                </div>
                {peekAlert.citedLine}
              </div>
            </div>

            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Owner: <strong>{peekAlert.affectedOwner}</strong>
              <br />
              Detected: <span className="mono">{peekAlert.detectedAt}</span>
            </div>

            <div className="stack-sm">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setPeekAlertId(null);
                  setActiveTab('review');
                }}
              >
                Open in Meeting Review &amp; Tasks <ArrowRight size={13} />
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setPeekAlertId(null);
                  draftOutboxFromAlert(peekAlert.id, 'Email');
                }}
              >
                <Mail size={13} /> Draft Escalation Mail
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
