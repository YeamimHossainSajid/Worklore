import React, { useEffect, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { PrimaryTabId } from '../types';

interface QuickFindModalProps {
  open: boolean;
  onClose: () => void;
}

export const QuickFindModal: React.FC<QuickFindModalProps> = ({
  open,
  onClose,
}) => {
  const {
    alerts,
    tasks,
    proposals,
    outbox,
    isAlertVisible,
    isTaskVisible,
    isProposalVisible,
    isOutboxVisible,
    setActiveTab,
    askQuestion,
  } = useWorklore();

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const jump = (tab: PrimaryTabId) => {
    setActiveTab(tab);
    onClose();
  };

  const allPages: Array<{ label: string; tab: PrimaryTabId }> = [
    { label: 'Command & Detective', tab: 'command' },
    { label: 'Knowledge & Sources', tab: 'knowledge' },
    { label: 'Knowledge Graph', tab: 'graph' },
    { label: 'Meeting Review & Tasks', tab: 'review' },
    { label: 'People & History (Day-1 Ledger)', tab: 'people' },
    { label: 'Outbox & Memory', tab: 'outbox' },
  ];
  const pages = allPages.filter((p) => !q || p.label.toLowerCase().includes(q));

  const alertHits = alerts
    .filter(isAlertVisible)
    .filter(
      (a) =>
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q)
    );

  const taskHits = tasks
    .filter(isTaskVisible)
    .filter(
      (t) =>
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.fields.title.toLowerCase().includes(q)
    );

  const proposalHits = proposals
    .filter(isProposalVisible)
    .filter(
      (p) =>
        !q ||
        p.id.toLowerCase().includes(q) ||
        (p.proposedValues.title ?? '').toLowerCase().includes(q)
    )
    .slice(0, 4);

  const outboxHits = outbox
    .filter(isOutboxVisible)
    .filter(
      (o) =>
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.subject.toLowerCase().includes(q)
    );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="cmdk-modal" onClick={(e) => e.stopPropagation()}>
        <div className="cmdk-input-row">
          <Search size={15} color="var(--text-muted)" />
          <input
            autoFocus
            className="cmdk-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pages, BDT 100 alerts, tasks, or press Enter to ask..."
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && query.trim()) {
                askQuestion(query.trim());
                jump('outbox');
              }
            }}
          />
          <button type="button" className="btn btn-sm" onClick={onClose}>
            <X size={13} />
          </button>
        </div>

        <div className="cmdk-list">
          {query.trim() && (
            <button
              type="button"
              className="cmdk-item"
              onClick={() => {
                askQuestion(query.trim());
                jump('outbox');
              }}
            >
              <span>
                Ask scoped question: <strong>&ldquo;{query}&rdquo;</strong>
              </span>
              <ArrowRight size={13} />
            </button>
          )}

          {pages.map((p) => (
            <button
              key={p.tab}
              type="button"
              className="cmdk-item"
              onClick={() => jump(p.tab)}
            >
              <span>{p.label}</span>
              <span className="badge badge-muted">Page</span>
            </button>
          ))}

          {alertHits.map((a) => (
            <button
              key={a.id}
              type="button"
              className="cmdk-item"
              onClick={() => jump('command')}
            >
              <span>
                <span className="mono" style={{ marginRight: 8 }}>
                  {a.id}
                </span>
                {a.title}
              </span>
              <span className="badge badge-err">{a.category}</span>
            </button>
          ))}

          {taskHits.map((t) => (
            <button
              key={t.id}
              type="button"
              className="cmdk-item"
              onClick={() => jump('review')}
            >
              <span>
                <span className="mono" style={{ marginRight: 8 }}>
                  {t.id}
                </span>
                {t.fields.title}
              </span>
              <span className="badge badge-ok">{t.pmSync.externalId}</span>
            </button>
          ))}

          {proposalHits.map((p) => (
            <button
              key={p.id}
              type="button"
              className="cmdk-item"
              onClick={() => jump('review')}
            >
              <span>
                <span className="mono" style={{ marginRight: 8 }}>
                  {p.id}
                </span>
                {p.proposedValues.title || p.targetTaskId}
              </span>
              <span className="badge badge-warn">{p.proposalState}</span>
            </button>
          ))}

          {outboxHits.map((o) => (
            <button
              key={o.id}
              type="button"
              className="cmdk-item"
              onClick={() => jump('outbox')}
            >
              <span>
                <span className="mono" style={{ marginRight: 8 }}>
                  {o.id}
                </span>
                {o.subject}
              </span>
              <span className="badge badge-muted">{o.state}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
