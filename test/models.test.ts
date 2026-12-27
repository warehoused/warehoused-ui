import { describe, expect, it } from 'vitest';
import { Mesher } from '../src/models/mesher.js';
import { palletGeometry } from '../src/models/pallet.js';
import { containerGeometry, treeGeometry } from '../src/models/props.js';

describe('models', () => {
  it('merges parts into one coloured geometry', () => {
    const g = new Mesher().box([1, 1, 1], [0, 0.5, 0], '#ff0000').box([1, 1, 1], [2, 0.5, 0], '#0000ff').build();
    expect(g.getAttribute('position').count).toBe(72);
    expect(g.getAttribute('color').count).toBe(72);
    expect(g.boundingBox!.max.x).toBeCloseTo(2.5);
  });
  it('faces prism sides outwards', () => {
    const g = new Mesher().prism([[0, 0], [1, 0], [1, 1], [0, 1]], 0, 1, '#fff').build();
    const p = g.getAttribute('position'), n = g.getAttribute('normal');
    for (let i = 0; i < p.count; i += 3) {
      const mid = [0, 1, 2].map((k) => (p.getComponent(i, k) + p.getComponent(i + 1, k) + p.getComponent(i + 2, k)) / 3 - 0.5);
      expect(mid[0]! * n.getX(i) + mid[1]! * n.getY(i) + mid[2]! * n.getZ(i)).toBeGreaterThan(0);
    }
  });
  it('stands on the ground and fits a two-metre footprint', () => {
    for (const look of ['carton', 'blue', 'white', 'crate', 'drum'] as const) {
      const box = palletGeometry(look).boundingBox!;
      expect(box.min.y).toBeGreaterThanOrEqual(0);
      expect(box.max.x - box.min.x).toBeLessThanOrEqual(2);
    }
  });
  it('shares geometry between instances', () => {
    expect(treeGeometry()).toBe(treeGeometry());
    expect(containerGeometry('#111')).not.toBe(containerGeometry('#222'));
  });
});
