import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  FileText,
  MessageSquare,
  Pencil,
  ReceiptText,
  RefreshCw,
  Scale,
  Send,
  Trash2,
} from 'lucide-react';
import { DepartmentLabel } from './semantics';
import { useWorklore } from '../store/WorkloreContext';
import type {
  ActivityTrace,
  DetectiveAlert,
  VisibleEmployeeProfile,
  InternalTask,
  OutboxItem,
  ProjectSource,
  Proposal,
  TaskFields,
} from '../types';
import { isOpen, type RecordKind } from '../domain/model';
import { refsIn } from '../domain/access';
import { AppSelect } from './Select';
import { OwnerInput } from './OwnerInput';
import { Badge, Empty, Field, Modal, RecordLink, dateLabel } from './primitives';

export function RecordDialog() {
  const w = useWorklore();
  const record = w.navigation.record;
  if (!record) return null;
  const titles: Record<RecordKind, string> = {
    proposal: 'Review proposal',
    source: 'Source details',
    task: 'Approved task',
    alert: 'Risk signal',
    outbox: 'Review message',
    person: 'Person & work history',
    trace: 'Activity details',
  };
  const key = `${w.activeProjectId}:${w.role}:${record.kind}:${record.id}`;
  const data = (
    {
      source: w.sources,
      proposal: w.proposals,
      task: w.tasks,
      alert: w.allAlerts,
      outbox: w.outbox,
      person: w.employees,
      trace: w.traces,
    }[record.kind] as Array<{ id: string }>
  ).find((r) => r.id === record.id);
  return (
    <Modal
      open
      onClose={w.navigation.closeRecord}
      title={titles[record.kind]}
      description={`${w.activeProject.name} · ${w.role} preview`}
      className="record-modal"
    >
      <div key={key}>
        {w.notice && (
          <div
            className={w.notice.ok ? 'callout' : 'callout warning'}
            role={w.notice.ok ? 'status' : 'alert'}
          >
            {w.notice.message}
          </div>
        )}
        {!data ? (
          <Empty
            title="This record is unavailable"
            text="It may belong to another project, require another role, have resolved, or depend on removed evidence."
          />
        ) : record.kind === 'proposal' ? (
          <ProposalDetails proposal={data as Proposal} />
        ) : record.kind === 'source' ? (
          <SourceDetails source={data as ProjectSource} locator={record.locator} />
        ) : record.kind === 'task' ? (
          <TaskDetails task={data as InternalTask} />
        ) : record.kind === 'alert' ? (
          <AlertDetails alert={data as DetectiveAlert} />
        ) : record.kind === 'outbox' ? (
          <OutboxDetails item={data as OutboxItem} />
        ) : record.kind === 'person' ? (
          <PersonDetails person={data as VisibleEmployeeProfile} />
        ) : (
          <TraceDetails trace={data as ActivityTrace} />
        )}
      </div>
    </Modal>
  );
}

function ProposalDetails({ proposal: p }: { proposal: Proposal }) {
  const w = useWorklore();
  const task = w.tasks.find((t) => t.id === p.targetTaskId);
  const initial = () =>
    ({
      title: '',
      description: '',
      owner: null,
      dueDate: null,
      status: 'Not Started',
      ...task?.fields,
      ...p.currentApprovedValues,
      ...p.proposedValues,
    }) as TaskFields;
  const [editing, setEditing] = useState(false);
  const [values, setValues] = useState(initial);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  useEffect(() => {
    setValues(initial());
    setEditing(false);
  }, [p.id, p.revision]);
  const finalized = !isOpen(p);
  const stale =
    p.operation === 'update_task' &&
    !!task &&
    p.targetTaskVersionAtProposal !== task.version &&
    p.executionState !== 'Applied';
  const canApprove =
    w.role === 'Manager' && !finalized && !editing && !p.uncertaintyFlags.length && !stale;
  const fields: Array<keyof TaskFields> = ['title', 'owner', 'dueDate', 'status', 'description'];
  const changed = fields.filter((field) =>
    Object.prototype.hasOwnProperty.call(p.proposedValues, field),
  );
  const draftResult = (r: ReturnType<typeof w.command>) => {
    if (!r.ok) setError(r.message);
    else {
      setError('');
      if (r.recordId && r.recordId !== p.id)
        w.navigation.openRecord({ projectId: w.activeProjectId, kind: 'proposal', id: r.recordId });
    }
  };
  return (
    <div className="detail-stack">
      <div>
        <div className="row wrap">
          <span className="tiny">
            {p.id} · REVISION {p.revision}
          </span>
          <Badge tone={p.validity !== 'Current' ? 'neutral' : undefined}>{p.proposalState}</Badge>
          <Badge tone={p.validity !== 'Current' ? 'neutral' : undefined}>{p.executionState}</Badge>
          <Badge>{p.validity}</Badge>
        </div>
        <h2>{p.proposedValues.title ?? task?.fields.title ?? 'Task change'}</h2>
        <p className="muted">
          {p.operation === 'create_task'
            ? 'Create a new commitment'
            : `Update ${p.targetTaskId} · reviewed against task v${p.targetTaskVersionAtProposal}`}
        </p>
      </div>
      <section className="evidence-block">
        <div className="row between">
          <h3>
            <FileText size={17} /> Proposed evidence
          </h3>
          <RecordLink id={p.sourceId} kind="source" locator={p.sourceLocator}>
            Source: {p.sourceId}
          </RecordLink>
        </div>
        <blockquote>{p.citedPassage}</blockquote>
        <small>{p.sourceLocator}</small>
      </section>
      {w.allAlerts.some((a) => a.linkedProposalId === p.id) && (
        <section>
          <h3>Related risk signals</h3>
          {w.allAlerts
            .filter((a) => a.linkedProposalId === p.id)
            .map((a) => (
              <div className="row wrap" key={a.id}>
                <Badge tone={w.alerts.some((open) => open.id === a.id) ? 'warn' : 'neutral'}>
                  {w.alerts.some((open) => open.id === a.id) ? 'Open signal' : 'Historical signal'}
                </Badge>
                <RecordLink kind="alert" id={a.id}>
                  {a.title}
                </RecordLink>
              </div>
            ))}
        </section>
      )}
      {p.priorEvidence && (
        <details className="evidence-details">
          <summary>Earlier evidence / approved baseline</summary>
          <blockquote>{p.priorEvidence.excerpt}</blockquote>
          <RecordLink id={p.priorEvidence.sourceId} kind="source" locator={p.priorEvidence.locator}>
            {p.priorEvidence.locator}
          </RecordLink>
        </details>
      )}
      <section>
        <div className="row between wrap">
          <h3>What would change</h3>
          {(w.role === 'Manager' || !finalized) && !editing && (
            <button className="button secondary compact" onClick={() => setEditing(true)}>
              <Pencil size={14} />
              {finalized ? 'Create amendment' : 'Edit proposal'}
            </button>
          )}
        </div>
        <div className="diff-table">
          <div className="diff-header">
            <span>Field</span>
            <span>Approved at proposal</span>
            <span>Proposed</span>
          </div>
          {changed.map((field) => (
            <div className="diff-row" key={field}>
              <span>
                {field === 'dueDate' ? 'Due date' : field.charAt(0).toUpperCase() + field.slice(1)}
              </span>
              <span>{String(p.currentApprovedValues?.[field] ?? 'Not set')}</span>
              <strong>
                {p.proposedValues[field] === null || p.proposedValues[field] === ''
                  ? 'Cleared / missing'
                  : String(p.proposedValues[field])}
              </strong>
            </div>
          ))}
        </div>
      </section>
      {stale && (
        <div className="callout warning">
          <strong>The task changed after this proposal.</strong>
          <p>
            Current task v{task?.version} is due {task?.fields.dueDate}. Prepare a new review
            against the latest version; this action will not apply the change.
          </p>
          {w.role === 'Manager' && (
            <button
              className="button secondary"
              onClick={() => draftResult(w.retryExecution(p.id))}
            >
              <RefreshCw size={16} /> Prepare fresh review
            </button>
          )}
        </div>
      )}
      {p.uncertaintyFlags.length > 0 && (
        <div className="callout warning">
          <strong>Resolve before approval</strong>
          <p>{p.uncertaintyFlags.join(' · ')}</p>
          {p.uncertaintyFlags.includes('Potential Legal Risk') && (
            <p>
              Flagged contract risk requires separate human investigation. This demo cannot verify a
              legal clearance; rejection and the evidence remain available.
            </p>
          )}
        </div>
      )}
      {editing && (
        <form
          className="form-stack edit-form"
          onSubmit={(e) => {
            e.preventDefault();
            const r = w.editProposal(
              p.id,
              Object.fromEntries(
                fields
                  .filter((field) => values[field] !== initial()[field])
                  .map((field) => [field, values[field]]),
              ),
              p.revision,
            );
            draftResult(r);
            if (r.ok) setEditing(false);
          }}
        >
          <h3>{finalized ? 'Prepare an amendment' : 'Edit this revision'}</h3>
          <Field label="Task title">
            <input
              value={values.title}
              required
              onChange={(e) => setValues({ ...values, title: e.target.value })}
            />
          </Field>
          <div className="form-grid">
            <Field
              label="Owner"
              hint="An empty value explicitly clears the owner and blocks approval."
            >
              <OwnerInput
                value={values.owner ?? ''}
                onValueChange={(owner) => setValues({ ...values, owner: owner || null })}
                options={[...w.employees.map((e) => e.name), 'Elena Vance']}
              />
            </Field>
            <Field label="Due date">
              <input
                type="date"
                value={values.dueDate ?? ''}
                onChange={(e) => setValues({ ...values, dueDate: e.target.value || null })}
              />
            </Field>
          </div>
          <Field label="Status">
            <AppSelect
              value={values.status}
              onValueChange={(value) =>
                setValues({ ...values, status: value as TaskFields['status'] })
              }
              options={['Not Started', 'In Progress', 'Blocked', 'Done']}
            />
          </Field>
          <Field label="Description">
            <textarea
              rows={2}
              value={values.description}
              onChange={(e) => setValues({ ...values, description: e.target.value })}
            />
          </Field>
          <div className="form-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                setEditing(false);
                setValues(initial());
              }}
            >
              Cancel edit
            </button>
            <button className="button primary">
              {finalized ? 'Save amendment for review' : 'Save revision'}
            </button>
          </div>
        </form>
      )}
      {p.reviewedAt && (
        <section className="review-receipt">
          <span className="avatar small">EV</span>
          <div>
            <strong>
              {p.reviewerName} · {p.reviewerRole}
            </strong>
            <p>{p.reviewNote || 'Decision recorded.'}</p>
            <small>
              {dateLabel(p.reviewedAt)} · Historical execution: {p.executionState}
            </small>
          </div>
        </section>
      )}
      {p.executionState === 'Applied' && p.targetTaskId && (
        <RecordLink kind="task" id={p.targetTaskId} className="button primary">
          Open approved task
        </RecordLink>
      )}
      {p.amendsId && (
        <RecordLink id={p.amendsId} kind="proposal">
          Original decision: {p.amendsId}
        </RecordLink>
      )}
      {p.supersededByDecisionId && (
        <RecordLink id={p.supersededByDecisionId} kind="proposal">
          Replaced by: {p.supersededByDecisionId}
        </RecordLink>
      )}
      {!finalized && w.role === 'Manager' && (
        <>
          <Field
            label="Review note"
            hint="Required for rejection. Record the reason behind your decision."
          >
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Explain the decision…"
            />
          </Field>
          <div className="sticky-actions">
            <button
              className="button danger-quiet"
              disabled={editing || !note.trim()}
              onClick={() => draftResult(w.rejectProposal(p.id, note, p.revision))}
            >
              Reject proposal
            </button>
            <button
              className="button primary"
              disabled={!canApprove}
              onClick={() => draftResult(w.approveProposal(p.id, note, p.revision))}
            >
              <Check size={16} /> Approve revision {p.revision}
            </button>
          </div>
          {editing && <p className="tiny">Save or cancel your edits before making a decision.</p>}
        </>
      )}
      {w.role !== 'Manager' && (
        <div className="callout">
          Members may edit accessible current drafts. A manager must approve or reject.
        </div>
      )}
      {error && (
        <p role="alert" className="form-error">
          {error}
        </p>
      )}
      {!!p.revisionHistory?.length && (
        <details className="evidence-details">
          <summary>Previous draft revisions ({p.revisionHistory.length})</summary>
          {p.revisionHistory.map((r) => (
            <div className="revision-entry" key={r.revision}>
              <strong>Revision {r.revision}</strong>
              <p>
                {Object.entries(r.values)
                  .map(([k, value]) => `${k}: ${value ?? 'Cleared'}`)
                  .join(' · ')}
              </p>
            </div>
          ))}
        </details>
      )}
    </div>
  );
}

function SourceDetails({ source: s, locator }: { source: ProjectSource; locator?: string }) {
  const w = useWorklore();
  const [removing, setRemoving] = useState(false);
  const [baseline, setBaseline] = useState(false);
  const [title, setTitle] = useState('');
  const [owner, setOwner] = useState('');
  const [date, setDate] = useState('');
  const [passage, setPassage] = useState('');
  const [error, setError] = useState('');
  const highlighted = Number(locator?.match(/lines?\s+(\d+)/)?.[1]);
  const highlightedEnd = Number(locator?.match(/lines?\s+\d+[–-](\d+)/)?.[1] ?? highlighted);
  const sourceRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    sourceRef.current?.querySelector('.highlighted')?.scrollIntoView?.({ block: 'nearest' });
  }, [highlighted]);
  return (
    <div className="detail-stack">
      <div>
        <div className="row wrap">
          <span className="tiny">
            {s.id} · {s.version}
          </span>
          <Badge tone="neutral">{s.visibility}</Badge>
        </div>
        <h2>{s.title}</h2>
        <p className="muted">
          Added by {s.uploadedBy} · {dateLabel(s.uploadedAt)}
        </p>
        {s.meetingDate && <p className="muted">Meeting date: {dateLabel(s.meetingDate)}</p>}
        {s.transcriptionOf && (
          <p className="callout">
            Manual transcription of {s.transcriptionOf}. Entered by {s.uploadedBy}; no PDF parsing
            or OCR was performed.
          </p>
        )}
      </div>
      {s.ingestionStatus !== 'Ready' ? (
        <div className="callout warning">
          {s.errorDetail}
          <p>Add a separate source containing a verified transcription to continue.</p>
        </div>
      ) : (
        <>
          <div className="source-text" ref={sourceRef} aria-label="Original source text">
            {s.content.split('\n').map((line, i) => (
              <div
                className={i + 1 >= highlighted && i + 1 <= highlightedEnd ? 'highlighted' : ''}
                key={i}
              >
                <span aria-hidden="true">{i + 1}</span>
                <p>{line || '\u00a0'}</p>
              </div>
            ))}
          </div>
          {w.role === 'Manager' && (
            <button className="button secondary" onClick={() => setBaseline((v) => !v)}>
              Prepare a baseline proposal <ArrowRight size={16} />
            </button>
          )}
        </>
      )}
      {baseline && (
        <form
          className="form-stack"
          onSubmit={(e) => {
            e.preventDefault();
            const r = w.confirmInitialDecision({
              sourceId: s.id,
              title,
              owner,
              dueDate: date,
              passage,
            });
            if (!r.ok) setError(r.message);
            else if (r.recordId)
              w.navigation.openRecord({
                projectId: w.activeProjectId,
                kind: 'proposal',
                id: r.recordId,
              });
          }}
        >
          <h3>Record an explicit commitment</h3>
          <Field label="Commitment title">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <div className="form-grid">
            <Field label="Explicit owner">
              <input required value={owner} onChange={(e) => setOwner(e.target.value)} />
            </Field>
            <Field label="Due date">
              <input type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
          </div>
          <Field
            label="Exact supporting passage"
            hint="Copy the relevant passage verbatim from the source above."
          >
            <textarea
              required
              rows={3}
              value={passage}
              onChange={(e) => setPassage(e.target.value)}
            />
          </Field>
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          <button className="button primary">Prepare for review</button>
        </form>
      )}
      {w.role === 'Manager' && (
        <div className="danger-zone">
          {!removing ? (
            <button className="text-link danger-text" onClick={() => setRemoving(true)}>
              <Trash2 size={15} /> Remove source
            </button>
          ) : (
            <>
              <h3>Remove this source?</h3>
              <p>
                Its text will be cleared. Dependent proposals, tasks, drafts, answers and evidence
                links will become unavailable. Historical execution records will not be rewritten.
                Resetting the project can restore sample material.
              </p>
              <div className="row">
                <button className="button secondary" onClick={() => setRemoving(false)}>
                  Keep source
                </button>
                <button
                  className="button danger"
                  onClick={() => {
                    const r = w.removeSource(s.id);
                    if (r.ok) w.navigation.closeRecord();
                  }}
                >
                  Remove evidence
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function TaskDetails({ task: t }: { task: InternalTask }) {
  const w = useWorklore();
  return (
    <div className="detail-stack">
      <div className="row wrap">
        <span className="tiny">
          {t.id} · VERSION {t.version}
        </span>
        <Badge>{t.fields.status}</Badge>
      </div>
      <h2>{t.fields.title}</h2>
      <p>{t.fields.description}</p>
      <dl className="detail-grid">
        <div>
          <dt>Accountable owner</dt>
          <dd>{t.fields.owner ?? 'Unassigned'}</dd>
        </div>
        <div>
          <dt>Approved due date</dt>
          <dd>{dateLabel(t.fields.dueDate)}</dd>
        </div>
        <div>
          <dt>External reference (sample)</dt>
          <dd>{t.pmSync.externalId}</dd>
        </div>
        <div>
          <dt>Last update</dt>
          <dd>{dateLabel(t.lastUpdatedAt)}</dd>
        </div>
      </dl>
      <div className="evidence-block">
        <h3>Why this is the current commitment</h3>
        <div className="row wrap">
          {t.sourceId && (
            <RecordLink kind="source" id={t.sourceId}>
              Supporting source: {t.sourceId}
            </RecordLink>
          )}
          {t.approvingDecisionId && (
            <RecordLink kind="proposal" id={t.approvingDecisionId}>
              Approved decision: {t.approvingDecisionId}
            </RecordLink>
          )}
        </div>
      </div>
      <section>
        <h3>{t.pmSync.tool} synchronization</h3>
        <div className="row wrap">
          <Badge>{t.pmSync.status}</Badge>
          <span className="tiny">SIMULATED EXTERNAL PROGRESS: {t.pmSync.externalProgress}</span>
        </div>
        {t.pmSync.syncError && <p className="form-error">{t.pmSync.syncError}</p>}
        <p className="muted">This updates local demo state only; no API is connected.</p>
      </section>
      {w.role === 'Manager' && (
        <div className="row wrap">
          <button className="button secondary" onClick={() => w.syncTaskToPm(t.id)}>
            <RefreshCw size={16} /> Simulate sync
          </button>
          <button
            className="button primary"
            onClick={() => {
              const r = w.command({ type: 'taskDraft', id: t.id });
              if (r.recordId)
                w.navigation.openRecord({
                  projectId: w.activeProjectId,
                  kind: 'outbox',
                  id: r.recordId,
                });
            }}
          >
            <Send size={16} /> Draft current reminder
          </button>
        </div>
      )}
      <section>
        <h3>Related proposals</h3>
        <div className="link-list">
          {w.proposals
            .filter((p) => p.targetTaskId === t.id)
            .map((p) => (
              <RecordLink key={p.id} kind="proposal" id={p.id}>
                {p.id} · {p.proposalState} · {p.validity}
              </RecordLink>
            ))}
        </div>
      </section>
    </div>
  );
}

function AlertDetails({ alert: a }: { alert: DetectiveAlert }) {
  const w = useWorklore();
  const open = w.alerts.some((signal) => signal.id === a.id);
  return (
    <div className="detail-stack">
      <div className="row wrap">
        <span className="tiny">
          {a.id} · {a.category}
        </span>
        <Badge tone={open ? undefined : 'neutral'}>{a.severity}</Badge>
        {!open && <Badge tone="neutral">Historical signal</Badge>}
      </div>
      <h2>{a.title}</h2>
      <p>{a.impact}</p>
      <div className="evidence-block">
        <h3>Evidence for this signal</h3>
        <blockquote>{a.citedLine}</blockquote>
        <RecordLink id={a.sourceId} kind="source" locator={a.sourceLocator}>
          Source: {a.sourceId}
        </RecordLink>
      </div>
      <p>
        <strong>Follow-up owner:</strong> {a.affectedOwner}
      </p>
      <div className="row wrap">
        {a.linkedTaskId && (
          <RecordLink kind="task" id={a.linkedTaskId}>
            {a.linkedTaskId}
          </RecordLink>
        )}
        {a.linkedProposalId && (
          <RecordLink kind="proposal" id={a.linkedProposalId}>
            {a.linkedProposalId}
          </RecordLink>
        )}
      </div>
      <div className="callout">
        {open
          ? 'This sample signal requires human investigation. It is not a verified legal conclusion or an allegation of misconduct.'
          : 'This signal is retained as history and is not included in open risks. Its original wording and severity describe the recorded context. Open the linked decision to see the outcome.'}
      </div>
      {open && w.role === 'Manager' && (
        <div className="row wrap">
          {(['Email', 'Reminder'] as const).map((kind) => (
            <button
              className={kind === 'Email' ? 'button primary' : 'button secondary'}
              key={kind}
              onClick={() => {
                const r = w.draftOutboxFromAlert(a.id, kind);
                if (r.recordId)
                  w.navigation.openRecord({
                    projectId: w.activeProjectId,
                    kind: 'outbox',
                    id: r.recordId,
                  });
              }}
            >
              Draft {kind.toLowerCase()} <Send size={16} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function OutboxDetails({ item: o }: { item: OutboxItem }) {
  const w = useWorklore();
  const [recipient, setRecipient] = useState(o.recipient);
  const [subject, setSubject] = useState(o.subject);
  const [body, setBody] = useState(o.body);
  const dirty = recipient !== o.recipient || subject !== o.subject || body !== o.body;
  const readOnly = w.role !== 'Manager' || o.state === 'Sent';
  const task = w.tasks.find((t) => t.id === o.linkedTaskId);
  const stale =
    o.state !== 'Sent' && (o.stale || (!!o.linkedTaskId && task?.version !== o.taskVersion));
  if (stale)
    return (
      <div className="detail-stack">
        <div className="row">
          <span className="tiny">{o.id}</span>
          <Badge tone="warn">Outdated · review invalidated</Badge>
        </div>
        <div className="callout warning">
          <strong>Supporting evidence changed.</strong>
          <p>
            The old unsent text and review are unavailable. Prepare a current draft and review it
            before sending.
          </p>
        </div>
        {w.role === 'Manager' && (o.linkedTaskId || o.linkedAlertId || o.employeeId) && (
          <button
            className="button primary"
            onClick={() => {
              const result = o.linkedAlertId
                ? w.command({ type: 'alertDraft', id: o.linkedAlertId, kind: o.kind })
                : o.employeeId
                  ? w.command({
                      type: 'employeeDraft',
                      id: o.employeeId,
                      action: o.employeeAction ?? 'Check-in',
                    })
                  : w.command({ type: 'taskDraft', id: o.linkedTaskId! });
              if (result.ok && result.recordId)
                w.navigation.openRecord({
                  projectId: w.activeProjectId,
                  kind: 'outbox',
                  id: result.recordId,
                });
            }}
          >
            <RefreshCw size={16} /> Prepare fresh draft
          </button>
        )}
        <h3>Current evidence</h3>
        {[...new Set(o.citations.flatMap(refsIn))].map((id) => (
          <AutoLink key={id} id={id} />
        ))}
      </div>
    );
  return (
    <div className="detail-stack">
      <div className="row wrap">
        <span className="tiny">
          {o.id} · {o.kind.toUpperCase()}
        </span>
        <Badge>{o.state}</Badge>
      </div>
      <div className="callout">
        Local sending simulation. No email account or delivery service is connected.
      </div>
      {stale && (
        <div className="callout warning">
          <strong>This reminder is out of date.</strong>
          <p>
            Supporting evidence changed after this draft was prepared. Create a fresh draft from the
            current task, person or risk signal, then review it.
          </p>
          {task && (
            <RecordLink kind="task" id={task.id}>
              Open current task
            </RecordLink>
          )}
        </div>
      )}
      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          w.updateOutbox(o.id, { recipient, subject, body });
        }}
      >
        <Field label="Recipient">
          <input
            value={recipient}
            disabled={readOnly}
            onChange={(e) => setRecipient(e.target.value)}
          />
        </Field>
        <Field label="Subject">
          <input value={subject} disabled={readOnly} onChange={(e) => setSubject(e.target.value)} />
        </Field>
        <Field label="Message">
          <textarea
            rows={9}
            value={body}
            disabled={readOnly}
            onChange={(e) => setBody(e.target.value)}
          />
        </Field>
        {!readOnly && dirty && (
          <div className="form-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                setRecipient(o.recipient);
                setSubject(o.subject);
                setBody(o.body);
              }}
            >
              Discard edits
            </button>
            <button className="button primary">Save draft edits</button>
          </div>
        )}
      </form>
      <div>
        <h3>Evidence links</h3>
        <div className="row wrap">
          {[...new Set(o.citations.flatMap(refsIn))].map((id) => (
            <AutoLink key={id} id={id} />
          ))}
        </div>
      </div>
      {o.errorDetail && (
        <p className="form-error" role="alert">
          {o.errorDetail}
        </p>
      )}
      {!readOnly && (
        <div className="sticky-actions">
          <button
            className="button secondary"
            disabled={dirty || stale || o.state === 'Ready to Send'}
            onClick={() => w.markOutboxReady(o.id)}
          >
            <Check size={16} /> Mark reviewed
          </button>
          <button
            className="button primary"
            disabled={dirty || stale || o.state !== 'Ready to Send'}
            onClick={() => w.sendOutbox(o.id)}
          >
            <Send size={16} /> Simulate send
          </button>
        </div>
      )}
      {!readOnly && (
        <details className="evidence-details">
          <summary>Test a delivery failure</summary>
          <p>Use the reviewed draft to demonstrate a failed delivery and retry.</p>
          <button
            className="button secondary"
            disabled={dirty || stale || o.state !== 'Ready to Send'}
            onClick={() => w.sendOutbox(o.id, true)}
          >
            Simulate delivery failure
          </button>
        </details>
      )}
      {!!o.attempts?.length && (
        <section>
          <h3>Delivery attempts</h3>
          {o.attempts.map((a, i) => (
            <div className="row between attempt" key={`${a.timestamp}-${i}`}>
              <span>
                Attempt {i + 1} · {dateLabel(a.timestamp)}
              </span>
              <Badge>{a.outcome}</Badge>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}

function PersonDetails({ person: e }: { person: VisibleEmployeeProfile }) {
  const w = useWorklore();
  const tasks = w.tasks.filter((t) => t.fields.owner === e.name);
  return (
    <div className="detail-stack">
      <div className="row">
        <span className="avatar large">
          {e.name
            .split(' ')
            .map((part) => part[0])
            .join('')}
        </span>
        <div>
          <h2>{e.name}</h2>
          <p>{e.role}</p>
          <div className="person-detail-meta">
            <DepartmentLabel department={e.department} />
            <small>Sample team member since {dateLabel(e.joinedAt)}</small>
          </div>
        </div>
      </div>
      <section className="callout">
        <h3>Current project summary</h3>
        <p>{e.valueSummary}</p>
        <small>On-time delivery and lifetime impact: Not measured.</small>
      </section>
      <section>
        <h3>Sample onboarding</h3>
        <p>
          {dateLabel(e.joinedAt)} · Joined {e.department}.
        </p>
        <small>
          Fictional team profile date. The available project sources do not establish HR sign-offs.
        </small>
      </section>
      {w.role === 'Manager' && e.sampleHistoricalProfile && (
        <details className="evidence-details sample-profile">
          <summary>Sample historical profile</summary>
          <p className="muted">
            Fixed fictional Version 1 profile, separate from current project records. Observation
            period not established. These figures do not drive alerts or follow-up recommendations.
          </p>
          <dl className="sample-profile-metrics">
            <div>
              <dt>Assigned / completed</dt>
              <dd>
                {e.sampleHistoricalProfile.metrics.tasksAssigned} /{' '}
                {e.sampleHistoricalProfile.metrics.tasksCompleted}
              </dd>
            </div>
            <div>
              <dt>On-time rate · fixture</dt>
              <dd>{e.sampleHistoricalProfile.metrics.onTimeRatio}</dd>
            </div>
            <div>
              <dt>Blockers resolved · fixture</dt>
              <dd>{e.sampleHistoricalProfile.metrics.blockersResolved}</dd>
            </div>
            <div>
              <dt>Compliance flags · fixture</dt>
              <dd>{e.sampleHistoricalProfile.metrics.complianceFlags}</dd>
            </div>
          </dl>
          <p>
            <strong>Original sample label:</strong> {e.sampleHistoricalProfile.impactBadge}
          </p>
          <blockquote>{e.sampleHistoricalProfile.valueSummary}</blockquote>
          <p className="tiny">
            Original fictional narrative, not a measured assessment. Historical day counts and
            source references are not proof.
          </p>
          {e.sampleHistoricalProfile.timeline
            .filter((event) => event.category === 'Onboarding')
            .map((event) => (
              <p key={event.id}>
                {dateLabel(event.date)} · {event.title}
                <br />
                <small>{event.detail} (Fictional onboarding example; unverified.)</small>
              </p>
            ))}
        </details>
      )}
      <section>
        <h3>Current responsibilities</h3>
        <div className="link-list responsibility-list">
          {tasks.map((t) => (
            <RecordLink kind="task" id={t.id} key={t.id} className="responsibility-link">
              <span className="responsibility-title">
                <small>{t.id}</small>
                {t.fields.title}
              </span>
              <Badge>{t.fields.status}</Badge>
            </RecordLink>
          ))}
          {!tasks.length && <p>No visible assigned tasks.</p>}
        </div>
      </section>
      <section>
        <h3>Evidence-linked history</h3>
        <div className="timeline">
          {e.timeline.map((event) => (
            <article key={event.id}>
              <span className="timeline-dot" />
              <span className="tiny">
                {dateLabel(event.date)} · {event.category}
              </span>
              <h3>{event.title}</h3>
              <p>{event.detail}</p>
              {event.refId && <AutoLink id={event.refId} />}
            </article>
          ))}
          {!e.timeline.length && <p>No visible historical evidence.</p>}
        </div>
      </section>
      {w.role === 'Manager' && (
        <section>
          <h3>Prepare a conversation</h3>
          <p className="muted">
            Drafts are editable and require review. They do not change an employee record or send
            anything.
          </p>
          <div className="action-grid conversation-actions">
            {[
              { action: 'Commendation Email', hint: 'Recognize a contribution', Icon: Award },
              {
                action: '1-on-1 Check-In Invite',
                hint: 'Start a focused conversation',
                Icon: MessageSquare,
              },
              { action: 'Task Load Rebalance', hint: 'Discuss responsibilities', Icon: Scale },
              { action: 'Reconciliation Email', hint: 'Clarify a discrepancy', Icon: ReceiptText },
            ].map(({ action, hint, Icon }) => (
              <button
                key={action}
                className="button secondary"
                onClick={() => {
                  const r = w.draftEmployeeOutbox(e.id, action);
                  if (r.recordId)
                    w.navigation.openRecord({
                      projectId: w.activeProjectId,
                      kind: 'outbox',
                      id: r.recordId,
                    });
                }}
              >
                <Icon size={20} className="conversation-icon" aria-hidden="true" />
                <span>
                  {action}
                  <small>{hint}</small>
                </span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function TraceDetails({ trace: t }: { trace: ActivityTrace }) {
  return (
    <div className="detail-stack">
      <span className="tiny">
        {t.id} · {dateLabel(t.timestamp)}
      </span>
      <h2>{t.label}</h2>
      <div className="row wrap">
        <Badge tone={t.validity !== 'Current' ? 'neutral' : undefined}>{t.proposalState}</Badge>
        <Badge tone={t.validity !== 'Current' ? 'neutral' : undefined}>{t.executionState}</Badge>
        <Badge>{t.validity}</Badge>
      </div>
      <dl className="trace-chain">
        <div>
          <dt>1 · Evidence</dt>
          <dd>
            {refsIn(t.sourceRef).map((id) => (
              <AutoLink key={id} id={id} />
            ))}
          </dd>
        </div>
        <div>
          <dt>2 · Decision</dt>
          <dd>
            {refsIn(t.proposalRef).map((id) => (
              <AutoLink key={id} id={id} />
            ))}
          </dd>
        </div>
        <div>
          <dt>3 · Reviewer</dt>
          <dd>{t.reviewerRef}</dd>
        </div>
        <div>
          <dt>4 · Recorded outcome</dt>
          <dd>{t.outcomeRef}</dd>
        </div>
      </dl>
      <div className="callout">
        This is the outcome recorded at the time. Open the decision to see its current validity and
        any later amendment.
      </div>
    </div>
  );
}
export function AutoLink({ id }: { id: string }) {
  const w = useWorklore();
  const kind: RecordKind | undefined = w.sources.some((r) => r.id === id)
    ? 'source'
    : w.proposals.some((r) => r.id === id)
      ? 'proposal'
      : w.tasks.some((r) => r.id === id)
        ? 'task'
        : w.allAlerts.some((r) => r.id === id)
          ? 'alert'
          : w.outbox.some((r) => r.id === id)
            ? 'outbox'
            : undefined;
  return kind ? (
    <RecordLink kind={kind} id={id}>
      {id}
    </RecordLink>
  ) : (
    <span className="tiny">Evidence unavailable</span>
  );
}
