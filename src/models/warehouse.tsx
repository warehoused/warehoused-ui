import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import type { Mesh } from 'three';
import { cached, type Mesher } from './mesher.js';
import { palette as p } from './palette.js';
import { paint } from './vehicles.js';

export type WarehouseKind = 'general' | 'distribution' | 'cold' | 'crossdock' | 'automated';
export interface WarehouseProps {
  kind: WarehouseKind; width: number; depth: number; height: number;
  /** Door centres along the front wall. */
  doors: number[];
  /** z of the front wall. The building extends towards -z. */
  wallZ: number;
  /** Which doors stand open. */
  open: boolean[];
}
export const DOOR = { width: 5.4, height: 5.2 };

function shell(m: Mesher, { width: w, depth: d, height: h, doors, wallZ: z }: Omit<WarehouseProps, 'open'>, wall: string) {
  const back = z - d, t = 0.5;
  m.box([w, 0.2, d], [0, 0.1, z - d / 2], p.interiorFloor);
  m.box([w, h, t], [0, h / 2, back + t / 2], wall);
  for (const s of [-1, 1]) m.box([t, h, d], [s * (w / 2 - t / 2), h / 2, z - d / 2], wall);
  // Front wall with an opening at each door
  let x = -w / 2;
  for (const door of [...doors, null]) {
    const end = door === null ? w / 2 : door - DOOR.width / 2;
    if (end - x > 0.05) m.box([end - x, h, t], [(x + end) / 2, h / 2, z - t / 2], wall);
    if (door !== null) {
      m.box([DOOR.width, h - DOOR.height, t], [door, (h + DOOR.height) / 2, z - t / 2], wall);
      for (const s of [-1, 1]) m.box([0.5, DOOR.height + 0.4, 1], [door + s * (DOOR.width / 2 + 0.05), DOOR.height / 2 + 0.2, z + 0.12], p.trim);
      m.box([DOOR.width + 1.1, 0.6, 1], [door, DOOR.height + 0.35, z + 0.12], p.trim);
      m.box([DOOR.width + 1.6, 0.16, 2.2], [door, DOOR.height + 1.05, z + 0.9], '#cddafa');
      for (const s of [-1, 1]) m.box([0.55, 0.7, 0.4], [door + s * (DOOR.width / 2 + 0.75), 0.75, z + 0.35], p.dark);
      x = door + DOOR.width / 2;
    }
  }
  // Racks seen through the doors
  for (let rx = -w / 2 + 5; rx < w / 2 - 4; rx += 6.5) for (const y of [0.2, 2.4, 4.6]) {
    m.box([4.6, 0.12, 2], [rx, y + 0.1, z - 19], '#7f93c8');
    for (const k of [-1.3, 1.3]) m.box([1.7, 1.5, 1.6], [rx + k, y + 0.95, z - 19], y === 2.4 ? p.blue : p.carton);
  }
  m.box([w - 1, h - 1, 0.2], [0, h / 2, z - 21], p.interior);
  // Base band and corner posts
  m.box([w + 0.12, 0.5, d + 0.12], [0, 0.25, z - d / 2 - 0.1], '#c4d2f3');
  for (const s of [-1, 1]) for (const cz of [z - 0.1, back + 0.1]) m.box([0.8, h + 0.1, 0.8], [s * (w / 2 - 0.2), h / 2, cz], p.trim);
}
const vents = (m: Mesher, xs: number[], zs: number[], y: number) => xs.forEach((x) => zs.forEach((z) => {
  m.soft([4.2, 1.5, 2.6], [x, y + 0.75, z], p.white, 0.12);
  for (const s of [-1, 1]) { m.cylinder(0.85, 0.1, [x + s, y + 1.53, z], '#aebddf', undefined, 18); m.cylinder(0.32, 0.14, [x + s, y + 1.55, z], '#7f90b8', undefined, 10); }
}));
function windows(m: Mesher, x: number, z: number, y: number, count: number, step: number, along: 'x' | 'z') {
  for (let i = 0; i < count; i++) m.box(along === 'x' ? [step * 0.62, 1.3, 0.12] : [0.12, 1.3, step * 0.62], along === 'x' ? [x + i * step, y, z] : [x, y, z + i * step], '#7ea1ef');
}

const geometryOf = (props: Omit<WarehouseProps, 'open'>) => cached(`warehouse:${JSON.stringify(props)}`, (m) => {
  const { kind, width: w, depth: d, height: h, wallZ: z } = props, mid = z - d / 2, back = z - d;
  shell(m, props, kind === 'general' ? p.wall : p.wallLight);
  if (kind === 'general') {
    // Two gabled halls of different depth
    const roof = (x: number, half: number, base: number, rise: number, from: number, depth: number) => m.prism([[x - half, base], [x + half, base], [x, base + rise]], from, depth, p.wall, p.roof);
    roof(-w / 4, w / 4 + 0.9, h, 5.2, back - 0.8, d + 1.8);
    roof(w / 4, w / 4 + 0.9, h, 5.2, back - 0.8, d + 1.8);
    for (const s of [-1, 1]) for (const k of [-0.62, 0, 0.62]) m.box([0.35, 0.3, d * 0.62], [s * (w / 4) + k * (w / 4), h + 5.3 - Math.abs(k) * 5.2, mid], p.roofDark);
    for (const s of [-1, 1]) m.cylinder(1.7, 0.2, [s * (w / 4), h + 1.9, z + 1.05], p.white, [Math.PI / 2, 0, 0], 24);
    m.box([14, 6, 12], [w / 2 + 7, 3, back + 8], p.wallLight).box([15, 0.6, 13], [w / 2 + 7, 6.2, back + 8], p.roof);
    windows(m, w / 2 + 2.6, back + 14.06, 3.4, 4, 2.9, 'x');
  } else if (kind === 'distribution') {
    m.box([w + 1, 0.5, d + 1], [0, h + 0.2, mid], '#e4ebfb');
    m.box([w + 1.2, 1.5, 0.6], [0, h + 0.5, z + 0.2], p.trim).box([w + 1.2, 1.5, 0.6], [0, h + 0.5, back - 0.2], p.trim);
    for (const s of [-1, 1]) m.box([0.6, 1.5, d + 1], [s * (w / 2 + 0.3), h + 0.5, mid], p.trim);
    for (let x = -w / 2 + 9; x < w / 2 - 6; x += 9) m.box([4, 0.5, d * 0.62], [x, h + 0.65, mid - 2], '#8fb2f8').box([4.5, 0.3, d * 0.66], [x, h + 0.5, mid - 2], p.white);
    vents(m, [-w / 2 + 6, w / 2 - 6], [z - 5], h + 0.4);
    m.box([16, 9, 14], [-w / 2 - 8, 4.5, back + 9], p.wallLight).box([16.6, 0.7, 14.6], [-w / 2 - 8, 9.2, back + 9], p.trim);
    for (const y of [2.6, 6.2]) windows(m, -w / 2 - 14, back + 16.06, y, 5, 3, 'x');
  } else if (kind === 'cold') {
    m.box([w + 0.8, 0.7, d + 0.8], [0, h + 0.3, mid], p.white);
    for (let x = -w / 2 + 4; x < w / 2; x += 4) m.box([0.12, h - 0.6, 0.12], [x, h / 2 + 0.2, back - 0.02], '#cddaf5');
    vents(m, [-w / 2 + 10, -w / 6, w / 6, w / 2 - 10], [mid - 8, mid + 7], h + 0.65);
    m.cylinder(4.4, 0.25, [0, h + 0.75, mid], p.trim, undefined, 32).cylinder(3.4, 0.3, [0, h + 0.78, mid], p.white, undefined, 32);
    for (const r of [0, Math.PI / 3, -Math.PI / 3]) m.box([5.2, 0.2, 0.55], [0, h + 0.95, mid], p.trim, [0, r, 0]);
    for (const k of [0, 1, 2]) m.cylinder(1.9, 9, [w / 2 + 3.5, 4.5, back + 5 + k * 5], p.white, undefined, 22).cylinder(1.95, 0.5, [w / 2 + 3.5, 6.5, back + 5 + k * 5], '#8fb8f6', undefined, 22).ball(1.9, [w / 2 + 3.5, 9, back + 5 + k * 5], p.white, 0.5);
  } else if (kind === 'crossdock') {
    // Sawtooth roof
    const teeth = 5, step = w / teeth;
    for (let i = 0; i < teeth; i++) {
      const x = -w / 2 + i * step;
      m.prism([[x, h], [x + step, h], [x, h + 5]], back - 0.3, d + 0.9, p.wall, p.roof);
      m.box([0.2, 3.4, d - 2], [x - 0.06, h + 2.4, mid], '#a8c4fb');
    }
    m.box([w + 0.6, 0.6, 0.6], [0, h, z + 0.25], p.trim);
  } else {
    m.box([w + 0.6, 0.6, d + 0.6], [0, h + 0.2, mid], '#e4ebfb');
    m.box([w + 0.5, 1.8, d + 0.5], [0, h - 1.9, mid], p.trim);
    m.box([w + 0.4, 0.4, d + 0.4], [0, h - 3.6, mid], '#a8c4fb');
    for (let x = -w / 2 + 8; x < w / 2 - 5; x += 7) for (const dz of [-9, 0, 9]) m.box([5.6, 0.18, 6.4], [x, h + 1.5, mid + dz - 1], '#2b4a9c', [0.24, 0, 0]).box([5.8, 0.1, 6.6], [x, h + 1.4, mid + dz - 1], '#c9d6f5', [0.24, 0, 0]);
    m.box([12, 11, 16], [-w / 2 - 6, 5.5, back + 9], '#eaf0fd').box([12.4, 1, 16.4], [-w / 2 - 6, 11, back + 9], p.trim);
    for (const y of [3, 7]) windows(m, -w / 2 - 12.06, back + 3.5, y, 4, 3.6, 'z');
  }
});
const shutter = () => cached('shutter', (m) => {
  m.box([DOOR.width - 0.3, DOOR.height, 0.18], [0, DOOR.height / 2, 0], '#edf2fd');
  for (let y = 0.65; y < DOOR.height; y += 0.65) m.box([DOOR.width - 0.3, 0.06, 0.22], [0, y, 0], '#bccbed');
});

function Shutter({ x, z, open }: { x: number; z: number; open: boolean }) {
  const ref = useRef<Mesh>(null);
  useFrame((_, dt) => {
    const mesh = ref.current;
    if (!mesh) return;
    const target = open ? 0.06 : 1;
    if (Math.abs(mesh.scale.y - target) < 0.002) return;
    mesh.scale.y += (target - mesh.scale.y) * Math.min(1, dt * 2.5);
    mesh.position.y = DOOR.height * (1 - mesh.scale.y);
  });
  return <mesh ref={ref} geometry={shutter()} material={paint} position={[x, 0, z - 0.3]} />;
}

/** Local frame of a lot: docks face +z. */
export function Warehouse({ open, ...props }: WarehouseProps) {
  const key = JSON.stringify(props);
  const geometry = useMemo(() => geometryOf(props), [key]);
  return (
    <group>
      <mesh geometry={geometry} material={paint} castShadow receiveShadow />
      {props.doors.map((x, i) => <Shutter key={x} x={x} z={props.wallZ} open={open[i] ?? false} />)}
    </group>
  );
}
