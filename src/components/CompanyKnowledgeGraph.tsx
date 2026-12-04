import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Lock,
  RotateCcw,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useWorklore } from '../store/WorkloreContext';
import { PrimaryTabId } from '../types';

export type GraphNodeType =
  | 'DECISION'
  | 'TASK'
  | 'PERSON'
  | 'SOURCE'
  | 'RISK'
  | 'OUTBOX';

export type GraphEdgeType =
  | 'DERIVED_FROM'
  | 'SUPERSEDED_BY'
  | 'ASSIGNED_TO'
  | 'AFFECTS'
  | 'TRIGGERS'
  | 'RESTRICTED_BY';

interface KgNode {
  id: string;
  type: GraphNodeType;
  label: string;
  sublabel: string;
  stateLabel: string;
  x: number;
  y: number;
  isRiskOrDrift?: boolean;
  targetTab: PrimaryTabId;
  details: string;
}

interface KgEdge {
  id: string;
  from: string;
  to: string;
  type: GraphEdgeType;
}

const NODE_ACCENTS: Record<GraphNodeType, string> = {
  SOURCE: '#787774',
  DECISION: '#2383e2',
  TASK: '#1c7c54',
  PERSON: '#5a5852',
  RISK: '#c43e37',
  OUTBOX: '#b56e17',
};

export const CompanyKnowledgeGraph: React.FC = () => {
    const {
    role,
    theme,
    sources,
    tasks,
    proposals,
    alerts,
    outbox,
    employees,
    isSourceVisible,
    isTaskVisible,
    isProposalVisible,
    isAlertVisible,
    isOutboxVisible,
    setActiveTab,
    askQuestion,
  } = useWorklore();

  const [searchQuery, setSearchQuery] = useState('');
  const [preset, setPreset] = useState<'all' | 'risks' | 'decisions'>('all');
  const [zoom, setZoom] = useState(1);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);

  const { nodes, edges } = useMemo(() => {
    const builtNodes: KgNode[] = [];
    const builtEdges: KgEdge[] = [];

    const visibleSources = sources.filter(isSourceVisible).slice(0, 4);
    visibleSources.forEach((s, idx) => {
      builtNodes.push({
        id: s.id,
        type: 'SOURCE',
        label: s.title.slice(0, 22) + (s.title.length > 22 ? '…' : ''),
        sublabel: `${s.id} · ${s.version}`,
        stateLabel: s.removed ? 'REDACTED' : s.visibility,
        x: 105,
        y: 65 + idx * 96,
        targetTab: 'knowledge',
        details: s.removed
          ? 'Source removed and conservatively redacted.'
          : s.content.slice(0, 180) || s.errorDetail || 'No text layer.',
      });
    });

    const visibleProposals = proposals.filter(isProposalVisible).slice(0, 6);
    visibleProposals.forEach((p, idx) => {
      builtNodes.push({
        id: p.id,
        type: 'DECISION',
        label: `${p.id} (rev ${p.revision})`,
        sublabel: p.validity,
        stateLabel: p.proposalState,
        x: 315,
        y: 65 + idx * 82,
        isRiskOrDrift:
          p.executionState === 'Failed' ||
          p.uncertaintyFlags.length > 0 ||
          p.proposalState === 'Rejected',
        targetTab: 'review',
        details: p.redacted
          ? 'Redacted due to removed source.'
          : p.citedPassage,
      });

      if (visibleSources.some((s) => s.id === p.sourceId)) {
        builtEdges.push({
          id: `E-${p.id}-${p.sourceId}`,
          from: p.id,
          to: p.sourceId,
          type: 'DERIVED_FROM',
        });
      }
      if (
        p.supersedesDecisionId &&
        visibleProposals.some((kp) => kp.id === p.supersedesDecisionId)
      ) {
        builtEdges.push({
          id: `E-${p.supersedesDecisionId}-${p.id}`,
          from: p.supersedesDecisionId,
          to: p.id,
          type: 'SUPERSEDED_BY',
        });
      }
    });

    const visibleTasks = tasks.filter(isTaskVisible).slice(0, 5);
    visibleTasks.forEach((t, idx) => {
      builtNodes.push({
        id: t.id,
        type: 'TASK',
        label:
          t.fields.title.slice(0, 22) + (t.fields.title.length > 22 ? '…' : ''),
        sublabel: `${t.id} · ${t.pmSync.externalId} (${t.pmSync.status})`,
        stateLabel: t.redacted ? 'REDACTED' : t.fields.status,
        x: 525,
        y: 75 + idx * 90,
        isRiskOrDrift:
          t.fields.status === 'Blocked' || t.pmSync.status === 'Sync Failed',
        targetTab: 'review',
        details: `${t.fields.title} (Owner: ${t.fields.owner ?? 'Unassigned'}, Due: ${t.fields.dueDate ?? 'Unset'})`,
      });

      if (
        t.approvingDecisionId &&
        visibleProposals.some((p) => p.id === t.approvingDecisionId)
      ) {
        builtEdges.push({
          id: `E-${t.approvingDecisionId}-${t.id}`,
          from: t.approvingDecisionId,
          to: t.id,
          type: 'AFFECTS',
        });
      }
      if (t.restricted && visibleSources.some((s) => s.id === t.sourceId)) {
        builtEdges.push({
          id: `E-${t.id}-${t.sourceId}-rest`,
          from: t.id,
          to: t.sourceId!,
          type: 'RESTRICTED_BY',
        });
      }
    });

    if (
      visibleProposals.some((p) => p.id === 'PROP-201') &&
      visibleTasks.some((t) => t.id === 'TASK-101')
    ) {
      builtEdges.push({
        id: 'E-PROP-201-TASK-101',
        from: 'PROP-201',
        to: 'TASK-101',
        type: 'AFFECTS',
      });
    }

    const people: Array<{ id: string; role: string; y: number }> = [
      { id: 'Nadia Rahman', role: 'Senior Backend', y: 80 },
      { id: 'Tariq Hasan', role: 'Ops & Finance', y: 185 },
      { id: 'Samiul Karim', role: 'Junior Frontend', y: 290 },
      { id: 'Elena Vance', role: 'Manager', y: 395 },
    ];
    people.forEach((per) => {
      const emp = employees.find((e) => e.name === per.id);
      const owned = visibleTasks.filter((t) => t.fields.owner === per.id);
      builtNodes.push({
        id: per.id,
        type: 'PERSON',
        label: per.id,
        sublabel: emp
          ? `Day ${emp.daysTenure} · ${emp.metrics.onTimeRatio} on-time`
          : `${per.role} · ${owned.length} task(s)`,
        stateLabel: emp ? emp.impactBadge.slice(0, 14) : per.role,
        x: 735,
        y: per.y,
        targetTab: emp ? 'people' : 'review',
        details: emp
          ? `${emp.name} (Joined ${emp.joinedAt}, Day ${emp.daysTenure}): ${emp.valueSummary}`
          : `${per.id} (${per.role}) owns ${owned.map((o) => o.id).join(', ') || 'no active tasks'}.`,
      });

      owned.forEach((t) => {
        builtEdges.push({
          id: `E-${t.id}-${per.id}`,
          from: t.id,
          to: per.id,
          type: 'ASSIGNED_TO',
        });
      });
    });

    const visibleAlerts = alerts.filter(isAlertVisible).slice(0, 3);
    visibleAlerts.forEach((alt, idx) => {
      builtNodes.push({
        id: alt.id,
        type: 'RISK',
        label: alt.title.slice(0, 24) + (alt.title.length > 24 ? '…' : ''),
        sublabel: `${alt.id} · ${alt.severity}`,
        stateLabel: alt.category,
        x: 945,
        y: 75 + idx * 92,
        isRiskOrDrift: true,
        targetTab: 'command',
        details: alt.impact,
      });
    });

    if (
      visibleAlerts.some((a) => a.id === 'DET-01') &&
      people.some((p) => p.id === 'Tariq Hasan')
    ) {
      builtEdges.push({
        id: 'E-DET-01-Tariq',
        from: 'DET-01',
        to: 'Tariq Hasan',
        type: 'AFFECTS',
      });
    }

    const visibleOutbox = outbox.filter(isOutboxVisible).slice(0, 3);
    visibleOutbox.forEach((out, idx) => {
      builtNodes.push({
        id: out.id,
        type: 'OUTBOX',
        label: `${out.kind}: ${out.recipient}`,
        sublabel: out.subject.slice(0, 24) + '…',
        stateLabel: out.state,
        x: 945,
        y: 355 + idx * 80,
        isRiskOrDrift: out.state !== 'Sent',
        targetTab: 'outbox',
        details: `${out.subject}: ${out.body.slice(0, 140)}`,
      });

      if (
        out.linkedAlertId &&
        visibleAlerts.some((a) => a.id === out.linkedAlertId)
      ) {
        builtEdges.push({
          id: `E-${out.linkedAlertId}-${out.id}`,
          from: out.linkedAlertId,
          to: out.id,
          type: 'TRIGGERS',
        });
      }
      if (
        out.linkedTaskId &&
        visibleTasks.some((t) => t.id === out.linkedTaskId)
      ) {
        builtEdges.push({
          id: `E-${out.linkedTaskId}-${out.id}`,
          from: out.linkedTaskId,
          to: out.id,
          type: 'TRIGGERS',
        });
      }
    });

    return { nodes: builtNodes, edges: builtEdges };
  }, [
    sources,
    tasks,
    proposals,
    alerts,
    outbox,
    isSourceVisible,
    isTaskVisible,
    isProposalVisible,
    isAlertVisible,
    isOutboxVisible,
  ]);

  const filteredNodes = nodes.filter((n) => {
    if (preset === 'risks' && !n.isRiskOrDrift) return false;
    if (
      preset === 'decisions' &&
      n.type !== 'DECISION' &&
      n.type !== 'TASK'
    ) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      n.id.toLowerCase().includes(q) ||
      n.label.toLowerCase().includes(q) ||
      n.sublabel.toLowerCase().includes(q)
    );
  });

  const visibleNodeIds = new Set(filteredNodes.map((n) => n.id));
  const filteredEdges = edges.filter(
    (e) => visibleNodeIds.has(e.from) && visibleNodeIds.has(e.to)
  );

  const selectedNode =
    filteredNodes.find((n) => n.id === selectedNodeId) ?? null;
  const selectedEdge =
    filteredEdges.find((e) => e.id === selectedEdgeId) ?? null;

  const connectedEdges = selectedNode
    ? filteredEdges.filter(
        (e) => e.from === selectedNode.id || e.to === selectedNode.id
      )
    : [];

  const isDark = theme === 'dark';

  return (
    <div className="stack-md">
      {/* Toolbar */}
      <div className="db-section">
        <div className="db-toolbar">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              className={`btn btn-sm ${preset === 'all' ? 'btn-primary' : ''}`}
              onClick={() => setPreset('all')}
            >
              All Nodes
            </button>
            <button
              type="button"
              className={`btn btn-sm ${preset === 'risks' ? 'btn-danger' : ''}`}
              onClick={() => setPreset('risks')}
            >
              <AlertTriangle size={12} /> Risks &amp; Drift Only
            </button>
            <button
              type="button"
              className={`btn btn-sm ${
                preset === 'decisions' ? 'btn-primary' : ''
              }`}
              onClick={() => setPreset('decisions')}
            >
              Decisions &amp; Tasks
            </button>
            {role === 'Member' && (
              <span className="badge badge-priv">
                <Lock size={11} /> Restricted Omitted
              </span>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ position: 'relative', width: 220 }}>
              <Search
                size={13}
                style={{
                  position: 'absolute',
                  left: 9,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter graph..."
                style={{ width: '100%', paddingLeft: 28, paddingTop: 4, paddingBottom: 4 }}
              />
            </div>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setZoom((z) => Math.min(1.3, +(z + 0.1).toFixed(1)))}
            >
              <ZoomIn size={13} />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.1).toFixed(1)))}
            >
              <ZoomOut size={13} />
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => {
                setZoom(1);
                setPreset('all');
                setSearchQuery('');
              }}
            >
              <RotateCcw size={13} /> Reset
            </button>
          </div>
        </div>

        <div
          style={{
            padding: 12,
            overflow: 'auto',
            background: isDark ? '#191919' : '#fbfbfa',
            minHeight: 520,
          }}
        >
          <svg
            width={1060 * zoom}
            height={570 * zoom}
            viewBox="0 0 1060 570"
          >
            {filteredEdges.map((edge) => {
              const from = filteredNodes.find((n) => n.id === edge.from);
              const to = filteredNodes.find((n) => n.id === edge.to);
              if (!from || !to) return null;
              const isHighlighted =
                selectedEdgeId === edge.id ||
                selectedNodeId === edge.from ||
                selectedNodeId === edge.to;

              return (
                <g
                  key={edge.id}
                  onClick={() => {
                    setSelectedEdgeId(edge.id);
                    setSelectedNodeId(null);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={
                      isHighlighted
                        ? '#2383e2'
                        : isDark
                          ? 'rgba(255,255,255,0.16)'
                          : '#d3d1cb'
                    }
                    strokeWidth={isHighlighted ? 2 : 1.2}
                    strokeDasharray={
                      edge.type === 'SUPERSEDED_BY' ||
                      edge.type === 'RESTRICTED_BY'
                        ? '4 3'
                        : undefined
                    }
                  />
                  <text
                    x={(from.x + to.x) / 2}
                    y={(from.y + to.y) / 2 - 4}
                    fontSize="9"
                    fontFamily="JetBrains Mono, monospace"
                    fill={isHighlighted ? '#2383e2' : '#787774'}
                    textAnchor="middle"
                  >
                    {edge.type}
                  </text>
                </g>
              );
            })}

            {filteredNodes.map((node) => {
              const accent = NODE_ACCENTS[node.type];
              const isSelected = selectedNodeId === node.id;
              return (
                <g
                  key={node.id}
                  onClick={() => {
                    setSelectedNodeId(node.id);
                    setSelectedEdgeId(null);
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={node.x - 84}
                    y={node.y - 28}
                    width="168"
                    height="56"
                    rx="6"
                    fill={
                      isSelected
                        ? isDark
                          ? '#263445'
                          : '#e7f3f8'
                        : isDark
                          ? '#202020'
                          : '#ffffff'
                    }
                    stroke={
                      isSelected
                        ? '#2383e2'
                        : isDark
                          ? 'rgba(255,255,255,0.14)'
                          : '#d3d1cb'
                    }
                    strokeWidth={isSelected ? 2 : 1}
                  />
                  <text
                    x={node.x - 74}
                    y={node.y - 11}
                    fontSize="9"
                    fontWeight="700"
                    fontFamily="JetBrains Mono, monospace"
                    fill={accent}
                  >
                    {node.type} · {node.stateLabel}
                  </text>
                  <text
                    x={node.x - 74}
                    y={node.y + 6}
                    fontSize="11.5"
                    fontWeight="600"
                    fill={isDark ? '#ebebea' : '#37352f'}
                  >
                    {node.label}
                  </text>
                  <text
                    x={node.x - 74}
                    y={node.y + 20}
                    fontSize="9.5"
                    fill={isDark ? '#9b9a97' : '#787774'}
                  >
                    {node.sublabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Notion Right Side-Peek Drawer */}
      {(selectedNode || selectedEdge) && (
        <div
          className="peek-backdrop"
          onClick={() => {
            setSelectedNodeId(null);
            setSelectedEdgeId(null);
          }}
        >
          <div className="peek-drawer" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span className="mono" style={{ color: 'var(--text-muted)' }}>
                Side-Peek Inspector
              </span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setSelectedNodeId(null);
                  setSelectedEdgeId(null);
                }}
              >
                <X size={14} />
              </button>
            </div>

            {selectedEdge ? (
              <div className="stack-sm">
                <span className="badge badge-warn">{selectedEdge.type}</span>
                <div style={{ fontSize: 14 }}>
                  <strong className="mono">{selectedEdge.from}</strong> →{' '}
                  <strong className="mono">{selectedEdge.to}</strong>
                </div>
              </div>
            ) : (
              selectedNode && (
                <>
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className="badge badge-muted">
                        {selectedNode.type}
                      </span>
                      <span className="badge badge-warn">
                        {selectedNode.stateLabel}
                      </span>
                    </div>
                    <h2 style={{ margin: '8px 0 4px', fontSize: 20 }}>
                      {selectedNode.label}
                    </h2>
                    <div className="mono" style={{ color: 'var(--text-muted)' }}>
                      {selectedNode.sublabel}
                    </div>
                  </div>

                  <div className="callout">{selectedNode.details}</div>

                  <div className="stack-sm">
                    <strong style={{ fontSize: 13 }}>
                      Upstream / Downstream ({connectedEdges.length})
                    </strong>
                    {connectedEdges.map((ce) => {
                      const otherId =
                        ce.from === selectedNode.id ? ce.to : ce.from;
                      return (
                        <button
                          key={ce.id}
                          type="button"
                          className="btn btn-sm"
                          style={{ justifyContent: 'space-between' }}
                          onClick={() => setSelectedNodeId(otherId)}
                        >
                          <span className="mono" style={{ fontSize: 11 }}>
                            {ce.type}
                          </span>
                          <span>{otherId}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="stack-sm">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setActiveTab(selectedNode.targetTab)}
                    >
                      Open Record <ArrowRight size={13} />
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        askQuestion(`What changed with ${selectedNode.id}?`);
                        setActiveTab('outbox');
                      }}
                    >
                      Ask Scoped Question
                    </button>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
