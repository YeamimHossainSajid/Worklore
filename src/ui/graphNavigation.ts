type Point = { x: number; y: number };
type Transform = Point & { scale: number };

export function zoomGraphAt(
  current: Transform,
  scale: number,
  anchor: Point,
  minimum = 0.2,
): Transform {
  const next = Math.min(1.6, Math.max(minimum, scale));
  return {
    scale: next,
    x: anchor.x - ((anchor.x - current.x) * next) / current.scale,
    y: anchor.y - ((anchor.y - current.y) * next) / current.scale,
  };
}
