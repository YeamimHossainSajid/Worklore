import { refsIn, type projectView } from '../domain/access';
import type { RecordKind } from '../domain/model';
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
export function fitGraph(layout: Size, size: Size) {
  const scale = Math.min(
    1,
    Math.max(1, size.width - 40) / layout.width,
    Math.max(1, size.height - 40) / layout.height,
  );
  return {
    scale,
    x: (size.width - layout.width * scale) / 2,
    y: (size.height - layout.height * scale) / 2,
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
  const positions = new Map(nodes.map((n) => [n.id, n]));
  let track = 0;
  const port = (id: string, edgeId: string) => {
    const links = graph.edges.filter((e) => e.from === id || e.to === id);
    return 20 + ((links.findIndex((e) => e.id === edgeId) + 1) * 72) / (links.length + 1);
  };
  const edges = graph.edges.map((e, i) => {
    const a = positions.get(e.from)!,
      b = positions.get(e.to)!;
    const forward = b.column > a.column;
    const start = { x: a.x + width, y: a.y + port(a.id, e.id) };
    const end = { x: forward ? b.x : b.x + width, y: b.y + port(b.id, e.id) };
    const channel = 24 + ((i + 1) * 80) / (graph.edges.length + 1);
    const xa = start.x + channel;
    let points: { x: number; y: number }[];
    if (b.x === a.x + pitch || b.column === a.column) {
      points = [start, { x: xa, y: start.y }, { x: xa, y: end.y }, end];
    } else {
      const y = 62 + track++ * 10;
      const xb = forward ? end.x - 24 - channel / 2 : end.x + 24 + channel / 2;
      points = [start, { x: xa, y: start.y }, { x: xa, y }, { x: xb, y }, { x: xb, y: end.y }, end];
    }
    return {
      ...e,
      points,
      path: points.map((p, index) => `${index ? 'L' : 'M'} ${p.x} ${p.y}`).join(' '),
    };
  });
  return {
    nodes,
    edges,
    width: Math.max(420, ...nodes.map((n) => n.x + width + 140)),
    height: Math.max(420, ...nodes.map((n) => n.y + height + 70)),
  };
}
