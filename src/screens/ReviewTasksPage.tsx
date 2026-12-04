import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Edit3,
  FileText,
  Lock,
  RefreshCw,
  X,
  XCircle,
} from 'lucide-react';
import {
  ThreeTrackBadges,
  UncertaintyBadge,
} from '../components/StateBadges';
import { useWorklore } from '../store/WorkloreContext';
import { TaskFields } from '../types';

export const ReviewTasksPage: React.FC = () => {
  const {
    activeProject,
    role,
    proposals,
    tasks,
    isProposalVisible,
    isTaskVisible,
    importTranscript,
    editProposal,
    approveProposal,
    rejectProposal,
    retryExecution,
    syncTaskToPm,
    pmConnectors,
    pullPmProgress,
  } = useWorklore();

  const visibleProposals = proposals.filter(isProposalVisible);
  const visibleTasks = tasks.filter(isTaskVisible);

  const [peekProposalId, setPeekProposalId] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [meetingTitle, setMeetingTitle] = useState('Partner Sync Transcript');
  const [meetingDate, setMeetingDate] = useState('2026-12-04');
  const [transcriptText, setTranscriptText] = useState(
    `[10:05] Maya Lin: Move TASK-101 due date to 2026-12-21 for legal review.\n[10:12] Priya Nair: New task: Verify webhook retry policy by 2026-12-23.`
  );
  const [importMsg, setImportMsg] = useState<string | null>(null);

  const peekProposal =
    visibleProposals.find((p) => p.id === peekProposalId) ?? null;

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editOwner, setEditOwner] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editStatus, setEditStatus] =
    useState<TaskFields['status']>('Not Started');
  const [reviewNote, setReviewNote] = useState('');

  const startEdit = () => {
    if (!peekProposal) return;
    setEditTitle(
      peekProposal.proposedValues.title ??
        peekProposal.currentApprovedValues?.title ??
        ''
    );
    setEditOwner(
      peekProposal.proposedValues.owner ??
        peekProposal.currentApprovedValues?.owner ??
        ''
    );
    setEditDueDate(
      peekProposal.proposedValues.dueDate ??
        peekProposal.currentApprovedValues?.dueDate ??
        ''
    );
    setEditStatus(
      peekProposal.proposedValues.status ??
        peekProposal.currentApprovedValues?.status ??
        'Not Started'
    );
    setEditing(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!peekProposal) return;
    editProposal(peekProposal.id, {
      ...(editTitle.trim() ? { title: editTitle.trim() } : {}),
      owner: editOwner.trim() || null,
      dueDate: editDueDate || null,
      status: editStatus,
    });
    setEditing(false);
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcriptText.trim()) return;
    const count = importTranscript({
      title: meetingTitle,
      meetingDate,
      content: transcriptText,
    });
    setImportMsg(
      `Imported transcript for ${activeProject.name} and extracted ${count} proposal(s).`
    );
    setShowImport(false);
  };

  const canApprovePeek =
    peekProposal &&
    role === 'Manager' &&
    peekProposal.uncertaintyFlags.length === 0 &&
    !peekProposal.redacted &&
    (peekProposal.proposalState === 'Awaiting Review' ||
      peekProposal.proposalState === 'Needs Clarification');

  return (
    <div className="stack-lg">
      {/* Notion Page Header */}
      <div className="notion-page-header">
        <div className="notion-title-row">
          <CheckSquare size={28} />
          <h1 className="notion-page-title">Meeting Review &amp; Tasks</h1>
        </div>
        <p className="notion-page-subtitle">
          {activeProject.name}: Paste meeting transcripts, compare diffs in
          Side-Peek, approve changes, and sync tasks.
        </p>

        <div className="notion-props-strip">
          <span className="prop-chip">
            <strong className="mono">{visibleProposals.length}</strong>{' '}
            Proposals
          </span>
          <span className="prop-chip">
            <strong className="mono">{visibleTasks.length}</strong> Tasks
          </span>
          <span className="prop-chip">
            <strong className="mono">
              {
                visibleProposals.filter((p) => p.executionState === 'Failed')
                  .length
              }
            </strong>{' '}
            Failed Executions
          </span>
        </div>
      </div>

      {role === 'Member' && (
        <div className="callout callout-purple">
          <span className="callout-icon">
            <Lock size={17} />
          </span>
          <div style={{ fontSize: 13.5 }}>
            <strong>Member View:</strong> You can import transcripts and edit
            proposal fields, but only a <strong>Manager</strong> can approve,
            reject, or retry execution.
          </div>
        </div>
      )}

      {/* Collapsible Transcript Import Block */}
      <div className="toggle-block stack-sm">
        <button
          type="button"
          className="toggle-summary"
          onClick={() => setShowImport((v) => !v)}
        >
          {showImport ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          <span>Import Meeting Transcript</span>
        </button>

        {showImport && (
          <form
            onSubmit={handleImport}
            className="stack-sm"
            style={{ paddingLeft: 24, paddingTop: 8 }}
          >
            <div className="grid-2">
              <input
                type="text"
                value={meetingTitle}
                onChange={(e) => setMeetingTitle(e.target.value)}
                placeholder="Meeting title..."
              />
              <input
                type="date"
                value={meetingDate}
                onChange={(e) => setMeetingDate(e.target.value)}
              />
            </div>
            <textarea
              rows={4}
              value={transcriptText}
              onChange={(e) => setTranscriptText(e.target.value)}
              placeholder="Paste meeting transcript..."
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="btn btn-primary btn-sm">
                Extract Proposals
              </button>
            </div>
          </form>
        )}
      </div>

      {importMsg && (
        <div className="callout callout-amber">
          <span className="callout-icon">
            <FileText size={16} />
          </span>
          <span style={{ fontSize: 13 }}>{importMsg}</span>
        </div>
      )}

      {/* Notion Database: Proposals & Diffs */}
      <div className="db-section">
        <div className="db-toolbar">
          <h2 className="db-title">Proposals &amp; Approvals Database</h2>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Click any row to inspect diff &amp; approve
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Proposal</th>
                <th>Diff Summary</th>
                <th>Flags</th>
                <th>Three-Track Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleProposals.map((p) => (
                <tr
                  key={p.id}
                  className="clickable-row"
                  onClick={() => {
                    setPeekProposalId(p.id);
                    setEditing(false);
                  }}
                >
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {p.proposedValues.title ||
                        p.currentApprovedValues?.title ||
                        `Update ${p.targetTaskId}`}
                    </div>
                    <div className="mono" style={{ color: 'var(--text-muted)' }}>
                      {p.id} · rev {p.revision} · {p.sourceId}
                    </div>
                    <div
                      className="mono"
                      style={{ fontSize: 10.5, color: 'var(--accent)', marginTop: 2 }}
                    >
                      Meeting Agent → Detective Agent → Contract/Finance Check
                    </div>
                  </td>
                  <td className="mono" style={{ fontSize: 12 }}>
                    {p.operation === 'create_task'
                      ? `New Task (Due: ${p.proposedValues.dueDate ?? 'Unset'})`
                      : Object.entries(p.proposedValues)
                          .map(
                            ([k, v]) =>
                              `${k}: ${p.currentApprovedValues?.[k as keyof typeof p.currentApprovedValues] ?? 'None'} -> ${v}`
                          )
                          .join(', ')}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {p.uncertaintyFlags.length === 0 ? (
                        <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>
                          None
                        </span>
                      ) : (
                        p.uncertaintyFlags.map((f) => (
                          <UncertaintyBadge key={f} flag={f} />
                        ))
                      )}
                    </div>
                  </td>
                  <td>
                    <ThreeTrackBadges
                      proposalState={p.proposalState}
                      executionState={p.executionState}
                      validity={p.validity}
                      redacted={p.redacted}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notion Database: PM Integrations & Sync (Jira & ClickUp Free-Tier Ready) */}
      <div className="db-section">
        <div className="db-toolbar">
          <h2 className="db-title">
            PM Integrations &amp; Two-Way Sync (ClickUp &amp; Jira Free Tier)
          </h2>
          <span className="badge badge-priv">
            $0 API Tier · Push Approved Only
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Connector</th>
                <th>Workspace / Space</th>
                <th>Connection Status</th>
                <th>Webhook / API Events</th>
                <th>Last Sync</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pmConnectors.map((conn) => (
                <tr key={conn.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{conn.tool}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {conn.tierLabel}
                    </div>
                  </td>
                  <td>{conn.workspaceName}</td>
                  <td>
                    <span className="badge badge-warn">
                      {conn.connectionStatus.toUpperCase()}
                    </span>
                  </td>
                  <td className="mono" style={{ fontSize: 11.5 }}>
                    {conn.webhookEvents.slice(0, 3).join(', ')}
                    {conn.webhookEvents.length > 3 ? ' ...' : ''}
                  </td>
                  <td className="mono">{conn.lastSyncAt}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => pullPmProgress(conn.id)}
                    >
                      <RefreshCw size={12} /> Pull Progress
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notion Database: Internal Tasks & PM Tool Sync */}
      <div className="db-section">
        <div className="db-toolbar">
          <h2 className="db-title">Internal Tasks &amp; PM Tool Sync</h2>
          <span className="badge badge-muted">Sample / Simulated Sync</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Task</th>
                <th>Owner</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>External Progress</th>
                <th>PM Sync</th>
              </tr>
            </thead>
            <tbody>
              {visibleTasks.map((t) => (
                <tr key={t.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>
                      {t.redacted ? '[REDACTED]' : t.fields.title}
                    </div>
                    <div className="mono" style={{ color: 'var(--text-muted)' }}>
                      {t.id} · v{t.version}
                    </div>
                  </td>
                  <td>{t.fields.owner ?? 'Unassigned'}</td>
                  <td className="mono">{t.fields.dueDate ?? 'Unset'}</td>
                  <td>
                    <span
                      className={`badge ${
                        t.redacted
                          ? 'badge-err'
                          : t.fields.status === 'Blocked'
                            ? 'badge-err'
                            : t.fields.status === 'Done'
                              ? 'badge-ok'
                              : 'badge-warn'
                      }`}
                    >
                      {t.redacted
                        ? 'REDACTED'
                        : t.fields.status.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-muted">
                      {t.pmSync.externalProgress.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className="mono">
                        {t.pmSync.externalId}
                      </span>
                      <span
                        className={`badge ${
                          t.pmSync.status === 'Synced'
                            ? 'badge-ok'
                            : t.pmSync.status === 'Sync Failed'
                              ? 'badge-err'
                              : 'badge-warn'
                        }`}
                      >
                        {t.pmSync.status.toUpperCase()}
                      </span>
                      {t.pmSync.status === 'Sync Failed' && role === 'Manager' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => syncTaskToPm(t.id)}
                        >
                          <RefreshCw size={11} /> Retry Sync
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Notion Right Side-Peek Drawer for Proposal Diff & Actions */}
      {peekProposal && (
        <div className="peek-backdrop" onClick={() => setPeekProposalId(null)}>
          <div className="peek-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className="mono" style={{ color: 'var(--text-muted)' }}>
                {peekProposal.id} · rev {peekProposal.revision}
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                {!editing && !peekProposal.redacted && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={startEdit}
                  >
                    <Edit3 size={13} /> Edit
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setPeekProposalId(null)}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            <h2 style={{ margin: 0, fontSize: 20 }}>
              {peekProposal.proposedValues.title ||
                peekProposal.currentApprovedValues?.title ||
                `Update ${peekProposal.targetTaskId}`}
            </h2>

            <ThreeTrackBadges
              proposalState={peekProposal.proposalState}
              executionState={peekProposal.executionState}
              validity={peekProposal.validity}
              redacted={peekProposal.redacted}
            />

            {peekProposal.executionError && (
              <div className="callout callout-red">
                <span className="callout-icon">
                  <AlertTriangle size={16} />
                </span>
                <div style={{ flex: 1 }} className="stack-sm">
                  <div style={{ fontSize: 13 }}>
                    {peekProposal.executionError}
                  </div>
                  {peekProposal.proposalState === 'Approved' &&
                    peekProposal.executionState === 'Failed' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={role !== 'Manager'}
                        onClick={() => retryExecution(peekProposal.id)}
                      >
                        <RefreshCw size={12} /> Retry Execution
                      </button>
                    )}
                </div>
              </div>
            )}

            <div className="callout">
              <div style={{ fontSize: 13 }}>
                <div
                  className="mono"
                  style={{ color: 'var(--text-muted)', marginBottom: 4 }}
                >
                  {peekProposal.sourceId} · {peekProposal.sourceLocator}
                </div>
                {peekProposal.redacted
                  ? '[REDACTED]'
                  : peekProposal.citedPassage}
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleSaveEdit} className="stack-sm">
                <strong style={{ fontSize: 13 }}>
                  Edit Proposal (Creates rev {peekProposal.revision + 1})
                </strong>
                <input
                  type="text"
                  placeholder="Title..."
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Owner (e.g. Priya Nair)"
                  value={editOwner}
                  onChange={(e) => setEditOwner(e.target.value)}
                />
                <div className="grid-2">
                  <input
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                  />
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as TaskFields['status'])
                    }
                  >
                    <option value="Not Started">Not Started</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Blocked">Blocked</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Save rev {peekProposal.revision + 1}
                  </button>
                </div>
              </form>
            ) : (
              <div className="db-section">
                <table>
                  <thead>
                    <tr>
                      <th>Field</th>
                      <th>Current</th>
                      <th>Proposed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(['title', 'owner', 'dueDate', 'status'] as const).map(
                      (field) => (
                        <tr key={field}>
                          <td className="mono">{field}</td>
                          <td style={{ color: 'var(--text-muted)' }}>
                            {peekProposal.currentApprovedValues?.[field] ?? 'None'}
                          </td>
                          <td>
                            <strong>
                              {peekProposal.proposedValues[field] ?? '(unchanged)'}
                            </strong>
                          </td>
                        </tr>
                      )
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {(peekProposal.proposalState === 'Awaiting Review' ||
              peekProposal.proposalState === 'Needs Clarification') && (
              <div className="stack-sm">
                <input
                  type="text"
                  placeholder="Optional review note..."
                  value={reviewNote}
                  onChange={(e) => setReviewNote(e.target.value)}
                  disabled={role !== 'Manager'}
                />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="btn btn-danger"
                    style={{ flex: 1 }}
                    disabled={role !== 'Manager'}
                    onClick={() => {
                      rejectProposal(peekProposal.id, reviewNote);
                      setReviewNote('');
                    }}
                  >
                    <XCircle size={13} /> Reject
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    disabled={!canApprovePeek}
                    onClick={() => {
                      approveProposal(peekProposal.id, reviewNote);
                      setReviewNote('');
                    }}
                  >
                    <CheckCircle2 size={13} /> Approve rev{' '}
                    {peekProposal.revision}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
