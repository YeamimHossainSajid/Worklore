import { describe, expect, it } from 'vitest';
import { zoomGraphAt } from '../ui/graphNavigation';

describe('pointer-anchored graph zoom', () => {
  it('keeps the graph point under the cursor in exactly the same viewport position', () => {
    const before = { x: -230, y: 40, scale: 0.5 };
    const anchor = { x: 325, y: 180 };
    const after = zoomGraphAt(before, 1.2, anchor);
    expect((anchor.x - after.x) / after.scale).toBeCloseTo((anchor.x - before.x) / before.scale);
    expect((anchor.y - after.y) / after.scale).toBeCloseTo((anchor.y - before.y) / before.scale);
  });
  it('bounds zoom while allowing a large graph to return to its fitted scale', () => {
    const before = { x: 0, y: 0, scale: 1 };
    expect(zoomGraphAt(before, 99, { x: 100, y: 100 }).scale).toBe(1.6);
    expect(zoomGraphAt(before, 0, { x: 100, y: 100 }, 0.03).scale).toBe(0.03);
    expect(zoomGraphAt(before, 0, { x: 100, y: 100 }).scale).toBe(0.2);
  });
});
