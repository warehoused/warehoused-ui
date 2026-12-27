import { BoxGeometry, BufferAttribute, BufferGeometry, Color, ConeGeometry, CylinderGeometry, Euler, Matrix4, Quaternion, SphereGeometry, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

type V3 = [number, number, number];

/**
 * Assembles a model from coloured primitives and merges them into one geometry,
 * so a whole truck or warehouse costs a single draw call.
 */
export class Mesher {
  private readonly parts: BufferGeometry[] = [];
  private offset = new Matrix4();

  /** Places everything added inside `build` relative to a point. */
  at(x: number, y: number, z: number, build: (m: Mesher) => void, turn = 0): this {
    const previous = this.offset;
    this.offset = previous.clone().multiply(new Matrix4().makeRotationY(turn).setPosition(x, y, z));
    build(this);
    this.offset = previous;
    return this;
  }

  add(geometry: BufferGeometry, at: V3, color: string, rotation: V3 = [0, 0, 0]): this {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.applyMatrix4(new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...rotation)), new Vector3(1, 1, 1)));
    g.applyMatrix4(this.offset);
    const count = g.getAttribute('position').count, c = new Color(color), colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) c.toArray(colors, i * 3);
    g.setAttribute('color', new BufferAttribute(colors, 3));
    g.deleteAttribute('uv');
    this.parts.push(g);
    return this;
  }
  /** Adds a finished model, keeping its colours. */
  place(model: BufferGeometry, x: number, y: number, z: number, turn = 0): this {
    const g = model.clone().applyMatrix4(this.offset.clone().multiply(new Matrix4().makeRotationY(turn).setPosition(x, y, z)));
    this.parts.push(g);
    return this;
  }
  /** `at` is the centre of the box. */
  box(size: V3, at: V3, color: string, rotation?: V3) { return this.add(new BoxGeometry(...size), at, color, rotation); }
  soft(size: V3, at: V3, color: string, radius = 0.12, rotation?: V3) { return this.add(new RoundedBoxGeometry(...size, 2, radius), at, color, rotation); }
  cylinder(radius: number, height: number, at: V3, color: string, rotation?: V3, sides = 16, top = radius) { return this.add(new CylinderGeometry(top, radius, height, sides), at, color, rotation); }
  cone(radius: number, height: number, at: V3, color: string, sides = 8) { return this.add(new ConeGeometry(radius, height, sides), at, color); }
  ball(radius: number, at: V3, color: string, squash = 1) { const g = new SphereGeometry(radius, 14, 10); g.scale(1, squash, 1); return this.add(g, at, color); }
  /** Extrudes a polygon in the x-y plane along z, starting at z. Points run anticlockwise. */
  prism(points: [number, number][], z: number, depth: number, color: string, side = color): this {
    const face: number[] = [], sides: number[] = [];
    const tri = (out: number[], ...v: V3[]) => v.forEach((p) => out.push(...p));
    for (let i = 1; i < points.length - 1; i++) {
      const [a, b, c] = [points[0]!, points[i]!, points[i + 1]!];
      tri(face, [a[0], a[1], z + depth], [b[0], b[1], z + depth], [c[0], c[1], z + depth]);
      tri(face, [a[0], a[1], z], [c[0], c[1], z], [b[0], b[1], z]);
    }
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length]!;
      tri(sides, [a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], z + depth]);
      tri(sides, [a[0], a[1], z], [b[0], b[1], z + depth], [a[0], a[1], z + depth]);
    });
    for (const [data, tint] of [[face, color], [sides, side]] as const) {
      const g = new BufferGeometry();
      g.setAttribute('position', new BufferAttribute(new Float32Array(data), 3));
      g.computeVertexNormals();
      this.add(g, [0, 0, 0], tint);
    }
    return this;
  }
  build(): BufferGeometry {
    const merged = mergeGeometries(this.parts);
    if (!merged) throw new Error('Nothing to build');
    this.parts.forEach((p) => p.dispose());
    merged.computeBoundingSphere();
    merged.computeBoundingBox();
    return merged;
  }
}

const cache = new Map<string, BufferGeometry>();
/** Builds a shared geometry once per key. */
export function cached(key: string, build: (m: Mesher) => void): BufferGeometry {
  let g = cache.get(key);
  if (!g) { const m = new Mesher(); build(m); g = m.build(); cache.set(key, g); }
  return g;
}
