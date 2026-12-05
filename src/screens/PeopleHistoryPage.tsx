import { useState } from 'react';
import { Check, ListTodo, Users } from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { Badge, Empty, PageHead, RecordLink, dateLabel } from '../ui/primitives';
import { DepartmentLabel } from '../ui/semantics';

export function PeopleHistoryPage() {
  const w = useWorklore();
  const [view, setView] = useState<'table' | 'cards'>('table');
  const [search, setSearch] = useState('');
  const people = w.employees.filter((e) =>
    `${e.name} ${e.role} ${e.department}`.toLowerCase().includes(search.toLowerCase().trim()),
  );
  return (
    <>
      <PageHead
        title="People & history"
        text="Visible responsibilities, work history and follow-up context."
      />
      <div className="callout row">
        <Users size={20} />
        <span>
          These summaries use visible project records only. They are not employee ratings, verified
          lifetime metrics, or automated HR decisions.
        </span>
      </div>
      <section className="panel">
        <div className="toolbar">
          <input
            className="filter-input"
            aria-label="Find a person"
            placeholder="Name, role or department…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="segmented" aria-label="People view">
            <button
              className={view === 'table' ? 'selected' : ''}
              aria-pressed={view === 'table'}
              onClick={() => setView('table')}
            >
              Table
            </button>
            <button
              className={view === 'cards' ? 'selected' : ''}
              aria-pressed={view === 'cards'}
              onClick={() => setView('cards')}
            >
              Cards
            </button>
          </div>
          <span className="muted">{people.length} people in this project</span>
        </div>
        {view === 'table' ? (
          <div className="table-wrap">
            <table className="work-table">
              <thead>
                <tr>
                  <th>Person & department</th>
                  <th>Joined · sample date</th>
                  <th>Visible work</th>
                  <th>Follow-up signals</th>
                  <th>History</th>
                </tr>
              </thead>
              <tbody>
                {people.map((e) => (
                  <tr key={e.id}>
                    <td data-label="Person & department">
                      <RecordLink kind="person" id={e.id} className="table-title">
                        {e.name}
                      </RecordLink>
                      <small>{e.role}</small>
                      <DepartmentLabel department={e.department} />
                    </td>
                    <td data-label="Joined · sample date">{dateLabel(e.joinedAt)}</td>
                    <td data-label="Visible work">
                      {e.metrics.tasksAssigned} assigned
                      <br />
                      <span className="completed-metric">{e.metrics.tasksCompleted} completed</span>
                    </td>
                    <td data-label="Follow-up signals">
                      {e.metrics.complianceFlags ? (
                        <Badge tone="warn">{e.metrics.complianceFlags} open signal(s)</Badge>
                      ) : (
                        'No visible signals'
                      )}
                    </td>
                    <td data-label="History">
                      <RecordLink kind="person" id={e.id}>
                        View work & history
                      </RecordLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="people-grid">
            {people.map((e) => (
              <article className="person-card" key={e.id}>
                <div className="row">
                  <span className="avatar">
                    {e.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </span>
                  <div>
                    <h3>{e.name}</h3>
                    <p>{e.role}</p>
                  </div>
                </div>
                <DepartmentLabel department={e.department} />
                <div className="person-metrics">
                  <div>
                    <strong>{e.metrics.tasksAssigned}</strong>
                    <span>
                      <ListTodo size={14} aria-hidden="true" /> Visible assigned
                    </span>
                  </div>
                  <div>
                    <strong>{e.metrics.tasksCompleted}</strong>
                    <span className="completed-metric">
                      <Check size={14} aria-hidden="true" /> Completed
                    </span>
                  </div>
                </div>
                <RecordLink kind="person" id={e.id} className="button secondary person-open">
                  View work & history
                </RecordLink>
              </article>
            ))}
          </div>
        )}
        {!people.length && (
          <Empty
            title="No people to show"
            text="There are no matching people records in this project. Alpha contains the sample team."
          />
        )}
      </section>
    </>
  );
}
