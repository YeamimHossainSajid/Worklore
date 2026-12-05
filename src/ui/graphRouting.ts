import type { GraphEdge, GraphNode } from './graphModel';

type Point = { x: number; y: number };
type NodeBox = GraphNode & Point & { width: number; height: number };
type Segment = { a: Point; b: Point };
const distance = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const segments = (points: Point[]): Segment[] =>
  points.slice(1).map((b, i) => ({ a: points[i], b }));

function roundedPath(points: Point[]) {
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const before = points[i - 1],
      corner = points[i],
      after = points[i + 1];
    const radius = Math.min(8, distance(before, corner) / 2, distance(corner, after) / 2);
    const approach = {
      x: corner.x + Math.sign(before.x - corner.x) * radius,
      y: corner.y + Math.sign(before.y - corner.y) * radius,
    };
    const departure = {
      x: corner.x + Math.sign(after.x - corner.x) * radius,
      y: corner.y + Math.sign(after.y - corner.y) * radius,
    };
    path += ` L ${approach.x} ${approach.y} Q ${corner.x} ${corner.y} ${departure.x} ${departure.y}`;
  }
  const end = points[points.length - 1];
  return `${path} L ${end.x} ${end.y}`;
}

/** Keep the existing nodes fixed; use their row gaps and column gutters as routing space. */
export function routeGraphEdges(nodes: NodeBox[], edges: GraphEdge[]) {
  const positions = new Map(nodes.map((n) => [n.id, n]));
  const endpoints = edges.map((edge) => {
    const from = positions.get(edge.from)!,
      to = positions.get(edge.to)!;
    return {
      edge,
      from,
      to,
      fromSide: to.x >= from.x ? 'right' : 'left',
      toSide: from.x < to.x ? 'left' : 'right',
    };
  });
  const ports = new Map<string, Point>();
  for (const node of nodes)
    for (const side of ['left', 'right']) {
      const links = endpoints
        .flatMap((e) => [
          ...(e.from.id === node.id && e.fromSide === side
            ? [{ key: `${e.edge.id}:from`, other: e.to }]
            : []),
          ...(e.to.id === node.id && e.toSide === side
            ? [{ key: `${e.edge.id}:to`, other: e.from }]
            : []),
        ])
        .sort(
          (a, b) => a.other.y - b.other.y || a.other.x - b.other.x || a.key.localeCompare(b.key),
        );
      links.forEach((link, i) =>
        ports.set(link.key, {
          x: node.x + (side === 'right' ? node.width : 0),
          y: node.y + 16 + ((i + 1) * (node.height - 32)) / (links.length + 1),
        }),
      );
    }
  const occupied: Segment[] = [];
  const score = (points: Point[]) =>
    segments(points).reduce((total, { a, b }) => {
      let cost = distance(a, b);
      const vertical = a.x === b.x;
      for (const prior of occupied) {
        if (vertical === (prior.a.x === prior.b.x)) {
          const separation = Math.abs(vertical ? a.x - prior.a.x : a.y - prior.a.y);
          if (separation >= 9) continue;
          const overlap = vertical
            ? Math.min(Math.max(a.y, b.y), Math.max(prior.a.y, prior.b.y)) -
              Math.max(Math.min(a.y, b.y), Math.min(prior.a.y, prior.b.y))
            : Math.min(Math.max(a.x, b.x), Math.max(prior.a.x, prior.b.x)) -
              Math.max(Math.min(a.x, b.x), Math.min(prior.a.x, prior.b.x));
          if (overlap > 0) cost += overlap * (9 - separation) * 12;
        } else {
          const v = vertical ? { a, b } : prior;
          const h = vertical ? prior : { a, b };
          if (
            v.a.x > Math.min(h.a.x, h.b.x) &&
            v.a.x < Math.max(h.a.x, h.b.x) &&
            h.a.y > Math.min(v.a.y, v.b.y) &&
            h.a.y < Math.max(v.a.y, v.b.y)
          )
            cost += 32;
        }
      }
      return total + cost;
    }, 0);
  const tracks = (point: Point, side: string) =>
    Array.from(
      { length: 12 },
      (_, i) => point.x + (side === 'right' ? 1 : -1) * (16 + (i * 108) / 11),
    );
  const rows = [...new Set(nodes.map((n) => n.y))].sort((a, b) => a - b);
  const rowGaps = rows.flatMap((y) =>
    [14, 28, 42, 56].map((offset) => y + nodes[0].height + offset),
  );
  if (rows.length) rowGaps.unshift(rows[0] - 16, rows[0] - 30);
  const routes = new Map<string, Point[]>();
  // Short local relationships get first choice; longer routes use remaining clear tracks.
  const ordered = [...endpoints].sort(
    (a, b) =>
      Math.abs(a.to.x - a.from.x) - Math.abs(b.to.x - b.from.x) ||
      Math.abs(a.to.y - a.from.y) - Math.abs(b.to.y - b.from.y) ||
      a.edge.id.localeCompare(b.edge.id),
  );
  for (const { edge, from, to, fromSide, toSide } of ordered) {
    const start = ports.get(`${edge.id}:from`)!,
      end = ports.get(`${edge.id}:to`)!;
    const exits = tracks(start, fromSide),
      entries = tracks(end, toSide);
    let best: Point[] = [],
      bestScore = Infinity;
    const consider = (points: Point[], routeScore = score(points)) => {
      const value = routeScore + points.length * 8;
      if (value < bestScore) {
        best = points;
        bestScore = value;
      }
    };
    if (Math.abs(to.x - from.x) <= 372) {
      for (const x of exits) consider([start, { x, y: start.y }, { x, y: end.y }, end]);
    } else {
      // All horizontal detours run in existing row gaps, never through intervening cards.
      // Endpoint stubs do not change with the row gap. Score them once per edge.
      const exitCosts = exits.map((x) => ({ x, cost: score([start, { x, y: start.y }]) }));
      const entryCosts = entries.map((x) => ({ x, cost: score([{ x, y: end.y }, end]) }));
      const bestTrack = (choices: typeof exitCosts, portY: number, y: number) => {
        let bestTrack = { x: choices[0].x, cost: Infinity };
        for (const choice of choices) {
          const cost =
            choice.cost +
            score([
              { x: choice.x, y: portY },
              { x: choice.x, y },
            ]);
          if (cost < bestTrack.cost) bestTrack = { x: choice.x, cost };
        }
        return bestTrack;
      };
      const verticalDistance = (y: number) => Math.abs(start.y - y) + Math.abs(end.y - y);
      const nearbyGaps = [...rowGaps].sort((a, b) => verticalDistance(a) - verticalDistance(b));
      for (const y of nearbyGaps) {
        // Even an uncongested route beyond this point cannot beat the current choice.
        if (Math.abs(end.x - start.x) + verticalDistance(y) + 48 >= bestScore) break;
        const exit = bestTrack(exitCosts, start.y, y);
        const entry = bestTrack(entryCosts, end.y, y);
        const xa = exit.x,
          xb = entry.x;
        consider(
          [start, { x: xa, y: start.y }, { x: xa, y }, { x: xb, y }, { x: xb, y: end.y }, end],
          exit.cost +
            entry.cost +
            score([
              { x: xa, y },
              { x: xb, y },
            ]),
        );
      }
    }
    const points = best.filter((p, i) => !i || distance(p, best[i - 1]) > 0);
    routes.set(edge.id, points);
    occupied.push(...segments(points));
  }
  return edges.map((edge) => {
    const points = routes.get(edge.id)!;
    return { ...edge, points, path: roundedPath(points) };
  });
}
