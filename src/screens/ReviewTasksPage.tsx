import { useState } from 'react';
import { ArrowRight, FilePlus2, RefreshCw } from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { isOpen } from '../domain/model';
import { Badge, Empty, PageHead, RecordLink, dateLabel } from '../ui/primitives';

export function ReviewTasksPage() {
  const w = useWorklore();
  const [tab, setTab] = useState('queue');
  const [search, setSearch] = useState('');
  const proposals = w.proposals
    .filter((p) =>
      tab === 'history'
        ? !isOpen(p)
        : isOpen(p) || (p.executionState === 'Failed' && p.validity === 'Current'),
    )
    .filter((p) =>
      `${p.id} ${p.proposedValues.title ?? w.tasks.find((t) => t.id === p.targetTaskId)?.fields.title}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  const tasks = w.tasks.filter((t) =>
    `${t.id} ${t.fields.title} ${t.fields.owner}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHead
        eyebrow="REVIEW & TASKS"
        title="From proposed to agreed."
        text="Compare the evidence. Resolve the gaps. Approve a specific revision before it changes a commitment."
        action={
          <button className="button primary" onClick={() => w.setActiveTab('knowledge')}>
            <FilePlus2 size={17} /> Add meeting notes
          </button>
        }
      />
      <section className="panel">
        <div className="toolbar">
          <div className="segmented">
            <button className={tab === 'queue' ? 'selected' : ''} onClick={() => setTab('queue')}>
              Review queue
            </button>
            <button className={tab === 'tasks' ? 'selected' : ''} onClick={() => setTab('tasks')}>
              Approved tasks
            </button>
            <button
              className={tab === 'history' ? 'selected' : ''}
              onClick={() => setTab('history')}
            >
              Decision history
            </button>
          </div>
          <input
            className="filter-input"
            aria-label="Filter reviews and tasks"
            placeholder="Filter by title, owner or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {tab !== 'tasks' ? (
          <div className="record-list">
            {proposals.map((p) => (
              <article className="proposal-row" key={p.id}>
                <div className="row wrap">
                  <span className="tiny">
                    {p.id} · REV {p.revision}
                  </span>
                  <Badge tone={p.validity !== 'Current' ? 'neutral' : undefined}>
                    {p.proposalState}
                  </Badge>
                  {!isOpen(p) && (
                    <Badge tone={p.validity !== 'Current' ? 'neutral' : undefined}>
                      {p.executionState}
                    </Badge>
                  )}
                  {p.validity !== 'Current' && <Badge>{p.validity}</Badge>}
                </div>
                <div className="row between wrap">
                  <div>
                    <h3>
                      {p.proposedValues.title ??
                        w.tasks.find((t) => t.id === p.targetTaskId)?.fields.title ??
                        'Task amendment'}
                    </h3>
                    <p>
                      {p.operation === 'create_task' ? 'New commitment' : 'Update commitment'} ·{' '}
                      {p.sourceLocator}
                    </p>
                  </div>
                  <RecordLink kind="proposal" id={p.id} className="button secondary">
                    {isOpen(p) ? 'Review change' : 'View decision'}
                  </RecordLink>
                </div>
                {p.uncertaintyFlags.length > 0 && (
                  <p className="flag-text">Needs attention: {p.uncertaintyFlags.join(' · ')}</p>
                )}
              </article>
            ))}
            {!proposals.length && (
              <Empty
                title={tab === 'history' ? 'No decisions yet' : 'Nothing waiting here'}
                text="Add meeting notes to prepare new proposals, or adjust the filter."
              />
            )}
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Commitment</th>
                  <th>Owner</th>
                  <th>Approved due date</th>
                  <th>Status</th>
                  <th>Connector</th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span className="tiny">
                        {t.id} · v{t.version}
                      </span>
                      <RecordLink kind="task" id={t.id} className="table-title">
                        {t.fields.title}
                      </RecordLink>
                    </td>
                    <td>{t.fields.owner ?? 'Unassigned'}</td>
                    <td>{dateLabel(t.fields.dueDate)}</td>
                    <td>
                      <Badge>{t.fields.status}</Badge>
                    </td>
                    <td>
                      <span className="tiny">{t.pmSync.tool} · SIMULATION</span>
                      <Badge>{t.pmSync.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!tasks.length && (
              <Empty
                title="No approved tasks"
                text="Tasks appear only after a manager approves a sourced proposal."
              />
            )}
          </div>
        )}
        <div className="panel-footer">
          {w.role === 'Manager'
            ? 'Finalized decisions are immutable. Changes create a new amendment.'
            : 'Member preview: you can inspect records and add sources. A manager must approve changes.'}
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
