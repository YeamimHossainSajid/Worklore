import { useState } from 'react';
import { ArrowRight, FilePlus2, RefreshCw } from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { isOpen } from '../domain/model';
import type { TaskFields } from '../types';
import { Badge, Empty, PageHead, RecordLink, dateLabel } from '../ui/primitives';

export function ReviewTasksPage() {
  const w = useWorklore();
  const view = ['commitments', 'history'].includes(w.navigation.view ?? '')
    ? w.navigation.view!
    : 'proposals';
  const choices =
    view === 'commitments'
      ? [
          ['active', 'Active commitments'],
          ['all', 'All commitments'],
        ]
      : view === 'history'
        ? [
            ['all', 'All decisions'],
            ['current', 'Current'],
            ['superseded', 'Superseded'],
            ['rejected', 'Rejected'],
          ]
        : [
            ['actionable', 'Needs action'],
            ['pending', 'Pending review'],
            ['all', 'All proposals'],
          ];
  const filter = choices.some(([key]) => key === w.navigation.filter)
    ? w.navigation.filter!
    : choices[0][0];
  const [search, setSearch] = useState('');
  const match = (value: string) => value.toLowerCase().includes(search.trim().toLowerCase());
  const proposals = w.proposals
    .filter((p) => {
      if (view === 'history')
        return (
          !isOpen(p) &&
          (filter === 'all' ||
            (filter === 'current'
              ? p.validity === 'Current'
              : filter === 'superseded'
                ? p.validity === 'Superseded'
                : p.proposalState === 'Rejected'))
        );
      if (filter === 'all') return true;
      return (
        isOpen(p) ||
        (filter === 'actionable' &&
          p.executionState === 'Failed' &&
          p.validity === 'Current' &&
          !w.proposals.some((other) => other.amendsId === p.id && isOpen(other)))
      );
    })
    .filter((p) =>
      match(
        `${p.id} ${p.proposedValues.title ?? p.currentApprovedValues?.title ?? w.tasks.find((t) => t.id === p.targetTaskId)?.fields.title ?? ''} ${p.proposedValues.owner ?? p.currentApprovedValues?.owner ?? w.tasks.find((t) => t.id === p.targetTaskId)?.fields.owner ?? ''}`,
      ),
    );
  const tasks = w.tasks.filter(
    (t) =>
      (filter !== 'active' || t.fields.status !== 'Done') &&
      match(`${t.id} ${t.fields.title} ${t.fields.owner}`),
  );
  return (
    <>
      <PageHead
        title="Proposals & commitments"
        text="Review proposed changes. Commitments are the tasks already approved."
        action={
          <button
            className="button primary"
            onClick={() =>
              w.navigation.navigate(w.activeProjectId, 'knowledge', undefined, {
                section: 'meeting-notes',
              })
            }
          >
            <FilePlus2 size={17} /> Add meeting notes
          </button>
        }
      />
      <section className="panel">
        <div className="toolbar">
          <div className="segmented" aria-label="Work views">
            {(['proposals', 'commitments', 'history'] as const).map((key) => (
              <button
                key={key}
                className={view === key ? 'selected' : ''}
                aria-pressed={view === key}
                onClick={() => w.setWorkView(key)}
              >
                {key === 'proposals'
                  ? 'Proposals'
                  : key === 'commitments'
                    ? 'Commitments'
                    : 'Decision history'}
              </button>
            ))}
          </div>
          <input
            className="filter-input"
            aria-label="Filter reviews and tasks"
            placeholder="Filter by title, owner or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="work-filters" aria-label="Filter work records">
          {choices.map(([key, label]) => (
            <button
              key={key}
              className={filter === key ? 'selected' : ''}
              aria-pressed={filter === key}
              onClick={() => w.setWorkView(view as 'proposals' | 'commitments' | 'history', key)}
            >
              {label}
            </button>
          ))}
          <span className="muted">
            {view === 'commitments' ? tasks.length : proposals.length} records
          </span>
        </div>
        <div className="table-wrap">
          {view !== 'commitments' ? (
            <table className="work-table">
              <thead>
                <tr>
                  <th>Proposal & owner</th>
                  <th>Proposed change</th>
                  <th>Evidence</th>
                  <th>Review / execution / validity</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {proposals.map((p) => {
                  const task = w.tasks.find((t) => t.id === p.targetTaskId);
                  const base = p.currentApprovedValues ?? {};
                  const owner =
                    'owner' in p.proposedValues
                      ? p.proposedValues.owner
                      : 'owner' in base
                        ? base.owner
                        : task?.fields.owner;
                  const fields = (Object.keys(p.proposedValues) as (keyof TaskFields)[]).filter(
                    (key) =>
                      p.proposedValues[key] !== undefined && p.proposedValues[key] !== base[key],
                  );
                  const value = (v: unknown) =>
                    v === null || v === '' ? 'Not set' : String(v ?? 'Not set');
                  return (
                    <tr key={p.id}>
                      <td data-label="Proposal & owner">
                        <span className="tiny">
                          {p.id} · REV {p.revision}
                        </span>
                        <RecordLink kind="proposal" id={p.id} className="table-title">
                          {p.proposedValues.title ??
                            base.title ??
                            task?.fields.title ??
                            'Task amendment'}
                        </RecordLink>
                        <span className="muted">{owner ?? 'Unassigned'}</span>
                        {view === 'history' && (
                          <small>
                            Reviewed by {p.reviewerName ?? 'Not recorded'} ·{' '}
                            {dateLabel(p.reviewedAt)}
                          </small>
                        )}
                      </td>
                      <td data-label="Proposed change">
                        <dl className="change-summary">
                          {fields.map((key) => (
                            <div key={key}>
                              <dt>{key === 'dueDate' ? 'Due date' : key}</dt>
                              <dd>
                                {p.operation === 'update_task' && (
                                  <>
                                    <span className="muted">{value(base[key])}</span> →{' '}
                                  </>
                                )}
                                <strong>
                                  {p.operation === 'update_task' &&
                                  (p.proposedValues[key] === null || p.proposedValues[key] === '')
                                    ? 'Cleared / missing'
                                    : value(p.proposedValues[key])}
                                </strong>
                              </dd>
                            </div>
                          ))}
                        </dl>
                        {!fields.length && <span>No field changes</span>}
                        {p.uncertaintyFlags.map((flag) => (
                          <Badge key={flag} tone="warn">
                            {flag}
                          </Badge>
                        ))}
                      </td>
                      <td data-label="Evidence">
                        <RecordLink kind="source" id={p.sourceId} locator={p.sourceLocator}>
                          {p.sourceId}
                        </RecordLink>
                        <small>{p.sourceLocator}</small>
                      </td>
                      <td data-label="State">
                        <div className="state-tracks">
                          <span>
                            Review{' '}
                            <Badge tone={p.validity !== 'Current' ? 'neutral' : undefined}>
                              {p.proposalState}
                            </Badge>
                          </span>
                          <span>
                            Execution{' '}
                            <Badge tone={p.validity !== 'Current' ? 'neutral' : undefined}>
                              {p.executionState}
                            </Badge>
                          </span>
                          <span>
                            Validity <Badge>{p.validity}</Badge>
                          </span>
                        </div>
                      </td>
                      <td data-label="Action">
                        <RecordLink kind="proposal" id={p.id} className="text-link">
                          {isOpen(p) ? 'Review change' : 'View decision'}
                        </RecordLink>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <table className="work-table">
              <thead>
                <tr>
                  <th>Commitment & owner</th>
                  <th>Approved due date</th>
                  <th>Internal status</th>
                  <th>External progress · Simulation</th>
                  <th>Sync & action</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td data-label="Commitment & owner">
                      <span className="tiny">
                        {t.id} · v{t.version}
                      </span>
                      <RecordLink kind="task" id={t.id} className="table-title">
                        {t.fields.title}
                      </RecordLink>
                      <span className="muted">{t.fields.owner ?? 'Unassigned'}</span>
                    </td>
                    <td data-label="Approved due date">{dateLabel(t.fields.dueDate)}</td>
                    <td data-label="Internal status">
                      <Badge>{t.fields.status}</Badge>
                    </td>
                    <td data-label="External progress · Simulation">
                      <span className="tiny">
                        {t.pmSync.tool} · {t.pmSync.externalId || 'No external reference'}
                      </span>
                      <Badge>{t.pmSync.externalProgress}</Badge>
                    </td>
                    <td data-label="Sync & action">
                      <Badge>{t.pmSync.status}</Badge>
                      <RecordLink kind="task" id={t.id}>
                        {t.pmSync.status === 'Sync Failed'
                          ? 'Review sync failure'
                          : 'View commitment'}
                      </RecordLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {!(view === 'commitments' ? tasks.length : proposals.length) && (
            <Empty
              title="No matching records"
              text="Try another view or filter. New meeting notes can prepare proposals."
            />
          )}
        </div>
        <div className="panel-footer">
          {w.role === 'Manager'
            ? 'Finalized decisions are immutable. Changes create a new amendment.'
            : 'Members can edit accessible drafts. A manager must approve changes.'}
        </div>
      </section>
      <section className="panel connector-panel">
        <details>
          <summary>
            <div>
              <h2>Connected work tools</h2>
              <p>Jira & ClickUp workflow demonstrations</p>
            </div>
            <span className="text-link">
              View simulations <ArrowRight size={16} />
            </span>
          </summary>
          <div className="connector-grid">
            {w.pmConnectors.map((c) => (
              <div className="connector-card" key={c.id}>
                <div className="row between">
                  <h3>{c.tool}</h3>
                  <Badge tone="neutral">Local simulation</Badge>
                </div>
                <p>{c.workspaceName}</p>
                <small>Sample events: {c.webhookEvents.join(', ')}</small>
                <p className="tiny">Last simulated sync: {dateLabel(c.lastSyncAt)}</p>
                <button
                  className="button secondary"
                  disabled={w.role !== 'Manager'}
                  onClick={() => w.pullPmProgress(c.id)}
                >
                  <RefreshCw size={15} /> Simulate progress pull
                </button>
              </div>
            ))}
            {!w.pmConnectors.length && (
              <Empty
                title="No connectors in this project"
                text="The Alpha sample contains the Jira and ClickUp workflow simulation."
              />
            )}
          </div>
          <p className="panel-footer">
            A pull reads project-specific sample progress; an In Review sample may become Done. No
            API credentials, webhooks or external writes are active.
          </p>
        </details>
      </section>
    </>
  );
}
