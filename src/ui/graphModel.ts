import { refsIn, type projectView } from '../domain/access';
import type { RecordKind } from '../domain/model';
import { routeGraphEdges } from './graphRouting';
export type GraphNode = {
  id: string;
  title: string;
  kind: RecordKind;
  state: string;
  column: number;
};
export type GraphEdge = { id: string; from: string; to: string; label: string; proposed: boolean };
export type Graph = { nodes: GraphNode[]; edges: GraphEdge[] };
type Size = { width: number; height: number };
type Box = Size & { x: number; y: number };
export function fitGraph(
  layout: Size & { bounds?: Box },
  size: Size,
  insets = { top: 20, right: 20, bottom: 20, left: 20 },
) {
  const bounds = layout.bounds ?? { x: 0, y: 0, ...layout };
  const availableWidth = Math.max(1, size.width - insets.left - insets.right);
  const availableHeight = Math.max(1, size.height - insets.top - insets.bottom);
  const scale = Math.min(
    1,
    availableWidth / Math.max(1, bounds.width),
    availableHeight / Math.max(1, bounds.height),
  );
  return {
    scale,
    x: insets.left + (availableWidth - bounds.width * scale) / 2 - bounds.x * scale,
    y: insets.top + (availableHeight - bounds.height * scale) / 2 - bounds.y * scale,
  };
}
export function centerGraphNode(n: Box, size: Size, currentScale: number) {
  const scale = Math.max(1, currentScale);
  return {
    scale,
    x: size.width / 2 - (n.x + n.width / 2) * scale,
    y: size.height / 2 - (n.y + n.height / 2) * scale,
  };
}
export function initialGraphPosition(layout: { nodes: Box[] }) {
  return {
    x: 24,
    y: 80 - (layout.nodes.length ? Math.min(...layout.nodes.map((n) => n.y)) : 80),
    scale: 1,
  };
}
export const graphColumns = [
  'Sources',
  'Decisions & proposals',
  'Tasks',
  'People',
  'Open risks',
  'Outbox',
];
export function buildGraph(
  v: Pick<
    ReturnType<typeof projectView>,
    'sources' | 'proposals' | 'tasks' | 'employees' | 'alerts' | 'outbox'
  >,
): Graph {
  const nodes: GraphNode[] = [
    ...v.sources.map((s) => ({
      id: s.id,
      title: s.title,
      kind: 'source' as const,
      state: s.ingestionStatus === 'Ready' ? 'Ready' : 'Needs transcription',
      column: 0,
    })),
    ...v.proposals.map((p) => ({
      id: p.id,
      title:
        p.proposedValues.title ??
        v.tasks.find((t) => t.id === p.targetTaskId)?.fields.title ??
        'Task decision',
      kind: 'proposal' as const,
      state:
        p.validity !== 'Current'
          ? p.validity
          : p.executionState === 'Applied'
            ? 'Applied'
            : p.executionState === 'Failed'
              ? 'Failed update'
              : p.proposalState,
      column: 1,
    })),
    ...v.tasks.map((t) => ({
      id: t.id,
      title: t.fields.title,
      kind: 'task' as const,
      state: t.fields.status,
      column: 2,
    })),
    ...v.employees.map((e) => ({
      id: e.id,
      title: e.name,
      kind: 'person' as const,
      state: e.role,
      column: 3,
    })),
    ...v.alerts.map((a) => ({
      id: a.id,
      title: a.title,
      kind: 'alert' as const,
      state: a.severity,
      column: 4,
    })),
    ...v.outbox.map((o) => ({
      id: o.id,
      title: o.subject,
      kind: 'outbox' as const,
      state: o.stale ? 'Outdated draft' : o.state,
      column: 5,
    })),
  ];
  const ids = new Set(nodes.map((n) => n.id));
  const edges: GraphEdge[] = [];
  const add = (from: string | undefined | null, to: string, label: string, proposed = false) => {
    if (!from || !ids.has(from) || !ids.has(to)) return;
    const id = `${from}:${to}:${label}`;
    if (!edges.some((e) => e.id === id)) edges.push({ id, from, to, label, proposed });
  };
  for (const p of v.proposals) {
    add(p.sourceId, p.id, 'supports');
    if (p.priorEvidence) add(p.priorEvidence.sourceId, p.id, 'baseline evidence');
    if (p.targetTaskId)
      add(
        p.id,
        p.targetTaskId,
        p.executionState === 'Applied'
          ? 'applied to'
          : p.executionState === 'Failed'
            ? 'failed update to'
            : p.proposalState === 'Rejected'
              ? 'rejected change to'
              : 'proposes change to',
        p.executionState !== 'Applied',
      );
    add(
      p.supersedesDecisionId,
      p.id,
      p.executionState === 'Applied'
        ? 'superseded by'
        : p.proposalState === 'Rejected'
          ? 'replacement rejected in'
          : p.executionState === 'Failed'
            ? 'replacement failed in'
            : 'would be superseded by',
      p.executionState !== 'Applied',
    );
    if (p.amendsId && p.amendsId !== p.supersedesDecisionId)
      add(p.amendsId, p.id, 'amended by', p.executionState !== 'Applied');
  }
  for (const t of v.tasks)
    add(t.id, v.employees.find((e) => e.name === t.fields.owner)?.id ?? '', 'owned by');
  for (const a of v.alerts) {
    add(a.linkedTaskId ?? a.sourceId, a.id, a.linkedTaskId ? 'flagged by' : 'evidence for');
    if (a.linkedProposalId) add(a.linkedProposalId, a.id, 'raises signal');
  }
  for (const o of v.outbox) {
    const label = o.state === 'Sent' ? 'simulated follow-up sent' : 'draft follow-up';
    add(o.linkedTaskId, o.id, label, o.state !== 'Sent');
    add(o.linkedAlertId, o.id, 'risk follow-up', o.state !== 'Sent');
    add(o.employeeId, o.id, 'person follow-up', o.state !== 'Sent');
    const cited = new Set(o.citations.flatMap(refsIn));
    for (const id of cited) add(id, o.id, 'cited by');
    for (const id of o.sourceIds ?? [])
      if (!cited.has(id)) add(id, o.id, 'underlying evidence for');
  }
  return { nodes, edges };
}

export function layoutGraph(graph: Graph) {
  const width = 232,
    height = 112,
    pitch = 372,
    rowPitch = 184;
  const top =
    90 +
    graph.edges.filter((e) => {
      const a = graph.nodes.find((n) => n.id === e.from),
        b = graph.nodes.find((n) => n.id === e.to);
      return a && b && b.column - a.column !== 1 && b.column !== a.column;
    }).length *
      10;
  const columns = [...new Set(graph.nodes.map((n) => n.column))].sort((a, b) => a - b);
  const rows = new Map<number, number>();
  const nodes = graph.nodes.map((n) => {
    const row = rows.get(n.column) ?? 0;
    rows.set(n.column, row + 1);
    return {
      ...n,
      x: 40 + columns.indexOf(n.column) * pitch,
      y: top + row * rowPitch,
      width,
      height,
    };
  });
  const edges = routeGraphEdges(nodes, graph.edges);
  const content = [
    ...nodes.flatMap((n) => [
      { x: n.x, y: n.y },
      { x: n.x + n.width, y: n.y + n.height },
    ]),
    ...edges.flatMap((e) => e.points),
  ];
  const left = Math.min(...content.map((p) => p.x));
  const topBound = Math.min(...content.map((p) => p.y));
  return {
    nodes,
    edges,
    bounds: content.length
      ? {
          x: left,
          y: topBound,
          width: Math.max(...content.map((p) => p.x)) - left,
          height: Math.max(...content.map((p) => p.y)) - topBound,
        }
      : { x: 0, y: 0, width: 420, height: 420 },
    width: Math.max(420, ...nodes.map((n) => n.x + width + 140)),
    height: Math.max(420, ...nodes.map((n) => n.y + height + 70)),
  };
}
