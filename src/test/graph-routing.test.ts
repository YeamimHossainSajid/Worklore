import { describe, expect, it } from 'vitest';
import { buildGraph, layoutGraph, type Graph } from '../ui/graphModel';
import { createSeed } from '../domain/seed';
import { projectView } from '../domain/access';

function crowdedOutbox(): Graph {
  const nodes = Array.from({ length: 6 }, (_, column) =>
    Array.from({ length: 4 }, (_, row) => ({
      id: `${column}-${row}`,
      title: `Record ${column}-${row}`,
      kind: 'source' as const,
      state: 'Ready',
      column,
    })),
  ).flat();
  const edges = [0, 2].flatMap((column) =>
    [0, 1, 2, 3].map((row) => ({
      id: `${column}-${row}:5-2`,
      from: `${column}-${row}`,
      to: '5-2',
      label: 'cited by',
      proposed: row === 3,
    })),
  );
  return { nodes, edges };
}

function assertClearRoutes(graph: Graph) {
  const layout = layoutGraph(graph);
  expect(
    layout.edges.map(({ id, from, to, label, proposed }) => ({ id, from, to, label, proposed })),
  ).toEqual(graph.edges);
  expect(new Set(layout.edges.map((e) => e.path)).size).toBe(graph.edges.length);
  for (const edge of layout.edges) {
    for (let i = 1; i < edge.points.length; i++) {
      const a = edge.points[i - 1];
      const b = edge.points[i];
      expect(a.x === b.x || a.y === b.y).toBe(true);
      for (const n of layout.nodes) {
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
      for (const p of [a, b]) {
        expect(p.x).toBeGreaterThanOrEqual(layout.bounds.x);
        expect(p.y).toBeGreaterThanOrEqual(layout.bounds.y);
        expect(p.x).toBeLessThanOrEqual(layout.bounds.x + layout.bounds.width);
        expect(p.y).toBeLessThanOrEqual(layout.bounds.y + layout.bounds.height);
      }
    }
  }
  return layout;
}

describe('readable connection routing', () => {
  it('uses nearby row gaps instead of sending every long connection above the graph', () => {
    const layout = assertClearRoutes(crowdedOutbox());
    const firstRow = Math.min(...layout.nodes.map((n) => n.y));
    const overhead = layout.edges.filter((e) => e.points.some((p) => p.y < firstRow));
    expect(overhead.length).toBeLessThanOrEqual(2);
  });

  it('separates concurrent vertical routes in the busy Outbox gutter', () => {
    const layout = assertClearRoutes(crowdedOutbox());
    const target = layout.nodes.find((n) => n.id === '5-2')!;
    const segments = layout.edges
      .flatMap((e) => e.points.slice(1).map((b, i) => ({ id: e.id, a: e.points[i], b })))
      .filter(({ a, b }) => a.x === b.x && a.x > target.x - 140 && a.x < target.x);
    for (const a of segments)
      for (const b of segments) {
        if (a.id === b.id) continue;
        const overlap =
          Math.min(Math.max(a.a.y, a.b.y), Math.max(b.a.y, b.b.y)) -
          Math.max(Math.min(a.a.y, a.b.y), Math.min(b.a.y, b.b.y));
        if (overlap > 24) expect(Math.abs(a.a.x - b.a.x)).toBeGreaterThanOrEqual(8);
      }
  });

  it('retains parallel, same-column, reverse and dense sample relationships without crossing nodes', () => {
    const graph = crowdedOutbox();
    graph.edges.push(
      { id: 'parallel', from: '0-0', to: '5-2', label: 'underlying evidence', proposed: true },
      { id: 'same', from: '1-0', to: '1-3', label: 'replaced by', proposed: false },
      { id: 'reverse', from: '4-3', to: '1-0', label: 'refers to', proposed: false },
    );
    assertClearRoutes(graph);
    assertClearRoutes(
      buildGraph(projectView(createSeed(), { projectId: 'proj-alpha', role: 'Manager' })),
    );
  });

  it('handles an empty graph and an isolated record with finite framing bounds', () => {
    for (const graph of [
      { nodes: [], edges: [] },
      { nodes: crowdedOutbox().nodes.slice(0, 1), edges: [] },
    ]) {
      const layout = layoutGraph(graph);
      expect(Object.values(layout.bounds).every(Number.isFinite)).toBe(true);
      expect(layout.bounds.width).toBeGreaterThan(0);
      expect(layout.bounds.height).toBeGreaterThan(0);
    }
  });
});
