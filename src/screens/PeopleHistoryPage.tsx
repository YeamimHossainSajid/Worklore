import { useState } from 'react';
import { Check, ListTodo, Users } from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { Empty, PageHead, RecordLink } from '../ui/primitives';
import { DepartmentLabel } from '../ui/semantics';

export function PeopleHistoryPage() {
  const w = useWorklore();
  const [search, setSearch] = useState('');
  const people = w.employees.filter((e) =>
    `${e.name} ${e.role} ${e.department}`.toLowerCase().includes(search.toLowerCase().trim()),
  );
  return (
    <>
      <PageHead
        eyebrow="PEOPLE & HISTORY"
        title="The people behind the work."
        text="Explore responsibilities and source-linked history. Bring context to a conversation, not a score to a person."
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
          <span className="muted">{people.length} people in this project</span>
        </div>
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
