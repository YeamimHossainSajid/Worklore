import { describe, expect, it } from 'vitest';
import { createSeed } from '../domain/seed';
import { projectView } from '../domain/access';
import {
  buildGraph,
  layoutGraph,
  fitGraph,
  centerGraphNode,
  initialGraphPosition,
} from '../ui/graphModel';

describe('scoped graph and routing', () => {
  it('fits the actual content bounds rather than empty space around the graph', () => {
    const layout = {
      width: 2400,
      height: 3000,
      bounds: { x: 300, y: 900, width: 1000, height: 500 },
    };
    const transform = fitGraph(layout, { width: 600, height: 400 });
    expect(transform.scale).toBeCloseTo(0.56);
    expect(transform.x).toBeCloseTo(-148);
    expect(transform.y).toBeCloseTo(-444);
  });
  it('describes pending, applied, rejected and failed replacement arrows in their actual direction', () => {
    const view = projectView(createSeed(), { projectId: 'proj-alpha', role: 'Manager' });
    const graph = buildGraph(view);
    expect(graph.edges).toContainEqual(
      expect.objectContaining({
        from: 'DEC-001',
        to: 'PROP-201',
        label: 'would be superseded by',
        proposed: true,
      }),
    );
    expect(graph.edges).toContainEqual(
      expect.objectContaining({
        from: 'DEC-001B',
        to: 'DEC-002',
        label: 'superseded by',
        proposed: false,
      }),
    );
    const rejected = view.proposals.find((p) => p.id === 'PROP-204')!;
    rejected.supersedesDecisionId = 'DEC-001';
    const failed = view.proposals.find((p) => p.id === 'DEC-003')!;
    failed.supersedesDecisionId = 'DEC-BASE-103';
    const history = buildGraph(view);
    expect(history.edges).toContainEqual(
      expect.objectContaining({
        from: 'DEC-001',
        to: 'PROP-204',
        label: 'replacement rejected in',
      }),
    );
    expect(history.edges).toContainEqual(
      expect.objectContaining({
        from: 'DEC-BASE-103',
        to: 'DEC-003',
        label: 'replacement failed in',
      }),
    );
    expect(history.edges.find((e) => e.to === 'DET-03' && e.from === 'TASK-103')?.label).toBe(
      'flagged by',
    );
  });
  it('preserves direct draft citations while distinguishing underlying source dependencies', () => {
    const view = projectView(createSeed(), { projectId: 'proj-alpha', role: 'Manager' });
    const outbox = view.outbox.find((o) => o.id === 'OUT-02')!;
    outbox.sourceIds = ['SRC-01'];
    const graph = buildGraph(view);
    for (const from of ['SRC-02', 'PROP-204'])
      expect(graph.edges).toContainEqual(
        expect.objectContaining({ from, to: 'OUT-02', label: 'cited by' }),
      );
    expect(graph.edges).toContainEqual(
      expect.objectContaining({ from: 'SRC-01', to: 'OUT-02', label: 'underlying evidence for' }),
    );
    expect(graph.edges.some((e) => e.from === 'DET-02' && e.to === 'OUT-02')).toBe(false);
  });
  it('fits a large map completely, opens on records, and centers a node at readable scale', () => {
    const size = { width: 600, height: 400 };
    const layout = { width: 2400, height: 9000 };
    const transform = fitGraph(layout, size);
    expect(transform.x).toBeGreaterThanOrEqual(0);
    expect(transform.y).toBeGreaterThanOrEqual(0);
    expect(transform.x + layout.width * transform.scale).toBeLessThanOrEqual(size.width);
    expect(transform.y + layout.height * transform.scale).toBeLessThanOrEqual(size.height);
    const n = { x: 100, y: 2500, width: 232, height: 112 };
    const initial = initialGraphPosition({ nodes: [n] });
    expect(initial.y + n.y).toBeLessThan(size.height - n.height);
    const centered = centerGraphNode(n, size, transform.scale);
    expect(centered.scale).toBeGreaterThanOrEqual(0.85);
    expect(centered.x + (n.x + n.width / 2) * centered.scale).toBeCloseTo(size.width / 2);
  });
  it('keeps all records, including unsupported sources and outbox links, without caps', () => {
    const view = projectView(createSeed(), { projectId: 'proj-alpha', role: 'Manager' });
    const graph = buildGraph(view);
    expect(graph.nodes).toHaveLength(
      view.sources.length +
        view.proposals.length +
        view.tasks.length +
        view.employees.length +
        view.alerts.length +
        view.outbox.length,
    );
    for (const draft of view.outbox) {
      expect(graph.nodes.some((n) => n.id === draft.id)).toBe(true);
      if (draft.linkedTaskId)
        expect(graph.edges.some((e) => e.from === draft.linkedTaskId && e.to === draft.id)).toBe(
          true,
        );
    }
    const member = buildGraph(
      projectView(createSeed(), { projectId: 'proj-alpha', role: 'Member' }),
    );
    expect(member.nodes.some((n) => n.id === 'SRC-03')).toBe(false);
    expect(
      member.edges.every(
        (e) => member.nodes.some((n) => n.id === e.from) && member.nodes.some((n) => n.id === e.to),
      ),
    ).toBe(true);
  });
  it('routes every connection outside node interiors even with many same-lane records', () => {
    const graph = buildGraph(
      projectView(createSeed(), { projectId: 'proj-alpha', role: 'Manager' }),
    );
    graph.nodes.push(
      ...Array.from({ length: 35 }, (_, i) => ({
        id: `extra-${i}`,
        title: `Source ${i}`,
        kind: 'source' as const,
        state: 'Ready',
        column: 0,
      })),
    );
    graph.nodes.push({
      id: 'test-alert',
      title: 'A risk',
      kind: 'alert',
      state: 'High',
      column: 4,
    });
    graph.edges.push({
      id: 'long',
      from: 'extra-34',
      to: 'test-alert',
      label: 'flags',
      proposed: false,
    });
    const layout = layoutGraph(graph);
    expect(layout.nodes.length).toBe(graph.nodes.length);
    for (const a of layout.nodes)
      for (const b of layout.nodes) {
        if (a.id !== b.id)
          expect(
            a.x + a.width <= b.x ||
              b.x + b.width <= a.x ||
              a.y + a.height <= b.y ||
              b.y + b.height <= a.y,
          ).toBe(true);
      }
    for (const edge of layout.edges)
      for (let i = 1; i < edge.points.length; i++) {
        const a = edge.points[i - 1],
          b = edge.points[i];
        for (const n of layout.nodes) {
          if (n.id === edge.from || n.id === edge.to) continue;
          const crosses =
            a.x === b.x
              ? a.x > n.x &&
                a.x < n.x + n.width &&
                Math.max(a.y, b.y) > n.y &&
                Math.min(a.y, b.y) < n.y + n.height
              : a.y > n.y &&
                a.y < n.y + n.height &&
                Math.max(a.x, b.x) > n.x &&
                Math.min(a.x, b.x) < n.x + n.width;
          expect(crosses, `${edge.id} crosses ${n.id}`).toBe(false);
        }
      }
  });
});
