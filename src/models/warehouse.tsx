import { useFrame } from '@react-three/fiber';
import { useMemo, useRef, useState } from 'react';
import { Vector3, type Group, type Mesh } from 'three';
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
  /** Shows the hall without its roof. */
  inside?: boolean;
}
export const DOOR = { width: 5.4, height: 5.2 };

type Shape = Omit<WarehouseProps, 'open' | 'inside'>;
type Side = 'back' | 'left' | 'right' | 'front';
type Part = 'floor' | Side | 'lintels' | 'roof' | 'annex';
const T = 0.5;

function floor(m: Mesher, { width: w, depth: d, wallZ: z }: Shape) {
  m.box([w, 0.2, d], [0, 0.1, z - d / 2], p.interiorFloor);
  m.box([w + 0.12, 0.5, d + 0.12], [0, -0.14, z - d / 2 - 0.1], '#c4d2f3');
}
function wallSide(m: Mesher, side: Side, { width: w, depth: d, height: h, doors, wallZ: z, kind }: Shape) {
  const wall = kind === 'general' ? p.wall : p.wallLight, back = z - d;
  const post = (x: number, cz: number) => m.box([0.8, h + 0.1, 0.8], [x, h / 2, cz], p.trim);
  if (side === 'back') {
    m.box([w, h, T], [0, h / 2, back + T / 2], wall).box([w + 0.12, 0.5, 0.1], [0, 0.25, back - 0.08], '#c4d2f3');
    if (kind === 'cold') for (let x = -w / 2 + 4; x < w / 2; x += 4) m.box([0.12, h - 0.6, 0.12], [x, h / 2 + 0.2, back - 0.02], '#cddaf5');
    for (const s of [-1, 1]) post(s * (w / 2 - 0.2), back + 0.1);
    return;
  }
  if (side !== 'front') { const s = side === 'left' ? -1 : 1; m.box([T, h, d], [s * (w / 2 - T / 2), h / 2, z - d / 2], wall).box([0.1, 0.5, d], [s * (w / 2 + 0.03), 0.25, z - d / 2], '#c4d2f3'); return; }
  let x = -w / 2;
  for (const door of [...doors, null]) {
    const end = door === null ? w / 2 : door - DOOR.width / 2;
    if (end - x > 0.05) m.box([end - x, h, T], [(x + end) / 2, h / 2, z - T / 2], wall).box([end - x, 0.5, 0.1], [(x + end) / 2, 0.25, z + 0.05], '#c4d2f3');
    if (door !== null) x = door + DOOR.width / 2;
  }
  for (const s of [-1, 1]) post(s * (w / 2 - 0.2), z - 0.1);
}
/** Everything above and around the doors. */
function lintels(m: Mesher, { height: h, doors, wallZ: z, kind }: Shape) {
  for (const door of doors) {
    m.box([DOOR.width, h - DOOR.height, T], [door, (h + DOOR.height) / 2, z - T / 2], kind === 'general' ? p.wall : p.wallLight);
    for (const s of [-1, 1]) m.box([0.5, DOOR.height + 0.4, 1], [door + s * (DOOR.width / 2 + 0.05), DOOR.height / 2 + 0.2, z + 0.12], p.trim);
    m.box([DOOR.width + 1.1, 0.6, 1], [door, DOOR.height + 0.35, z + 0.12], p.trim);
    m.box([DOOR.width + 1.6, 0.16, 2.2], [door, DOOR.height + 1.05, z + 0.9], '#cddafa');
    for (const s of [-1, 1]) m.box([0.55, 0.7, 0.4], [door + s * (DOOR.width / 2 + 0.75), 0.75, z + 0.35], p.dark);
  }
}
const vents = (m: Mesher, xs: number[], zs: number[], y: number) => xs.forEach((x) => zs.forEach((z) => {
  m.soft([4.2, 1.5, 2.6], [x, y + 0.75, z], p.white, 0.12);
  for (const s of [-1, 1]) { m.cylinder(0.85, 0.1, [x + s, y + 1.53, z], '#aebddf', undefined, 18); m.cylinder(0.32, 0.14, [x + s, y + 1.55, z], '#7f90b8', undefined, 10); }
}));
function windows(m: Mesher, x: number, z: number, y: number, count: number, step: number, along: 'x' | 'z') {
  for (let i = 0; i < count; i++) m.box(along === 'x' ? [step * 0.62, 1.3, 0.12] : [0.12, 1.3, step * 0.62], along === 'x' ? [x + i * step, y, z] : [x, y, z + i * step], '#7ea1ef');
}

function roof(m: Mesher, { kind, width: w, depth: d, height: h, wallZ: z }: Shape) {
  const mid = z - d / 2, back = z - d;
  if (kind === 'general') {
    // Two gabled halls side by side
    for (const s of [-1, 1]) {
      const x = s * (w / 4), half = w / 4 + 0.9;
      m.prism([[x - half, h], [x + half, h], [x, h + 5.2]], back - 0.8, d + 1.8, p.wall, p.roof);
      for (const k of [-0.62, 0, 0.62]) m.box([0.35, 0.3, d * 0.62], [x + k * (w / 4), h + 5.3 - Math.abs(k) * 5.2, mid], p.roofDark);
      m.cylinder(1.7, 0.2, [x, h + 1.9, z + 1.05], p.white, [Math.PI / 2, 0, 0], 24);
    }
  } else if (kind === 'distribution') {
    m.box([w + 1, 0.5, d + 1], [0, h + 0.2, mid], '#e4ebfb');
    m.box([w + 1.2, 1.5, 0.6], [0, h + 0.5, z + 0.2], p.trim).box([w + 1.2, 1.5, 0.6], [0, h + 0.5, back - 0.2], p.trim);
    for (const s of [-1, 1]) m.box([0.6, 1.5, d + 1], [s * (w / 2 + 0.3), h + 0.5, mid], p.trim);
    for (let x = -w / 2 + 9; x < w / 2 - 6; x += 9) m.box([4, 0.5, d * 0.62], [x, h + 0.65, mid - 2], '#8fb2f8').box([4.5, 0.3, d * 0.66], [x, h + 0.5, mid - 2], p.white);
    vents(m, [-w / 2 + 6, w / 2 - 6], [z - 5], h + 0.4);
  } else if (kind === 'cold') {
    m.box([w + 0.8, 0.7, d + 0.8], [0, h + 0.3, mid], p.white);
    vents(m, [-w / 2 + 10, -w / 6, w / 6, w / 2 - 10], [mid - 8, mid + 7], h + 0.65);
    m.cylinder(4.4, 0.25, [0, h + 0.75, mid], p.trim, undefined, 32).cylinder(3.4, 0.3, [0, h + 0.78, mid], p.white, undefined, 32);
    for (const r of [0, Math.PI / 3, -Math.PI / 3]) m.box([5.2, 0.2, 0.55], [0, h + 0.95, mid], p.trim, [0, r, 0]);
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
    // Bands around the walls, hollow so they lift off with the roof
    for (const [height, y, out, color] of [[1.8, h - 1.9, 0.5, p.trim], [0.4, h - 3.6, 0.4, '#a8c4fb']] as const) {
      for (const cz of [z + out / 4, back - out / 4]) m.box([w + out, height, out / 2], [0, y, cz], color);
      for (const s of [-1, 1]) m.box([out / 2, height, d + out], [s * (w / 2 + out / 4), y, mid], color);
    }
    for (let x = -w / 2 + 8; x < w / 2 - 5; x += 7) for (const dz of [-9, 0, 9]) m.box([5.6, 0.18, 6.4], [x, h + 1.5, mid + dz - 1], '#2b4a9c', [0.24, 0, 0]).box([5.8, 0.1, 6.6], [x, h + 1.4, mid + dz - 1], '#c9d6f5', [0.24, 0, 0]);
  }
}
/** Offices and tanks beside the hall. */
function annex(m: Mesher, { kind, width: w, depth: d, wallZ: z }: Shape) {
  const back = z - d;
  if (kind === 'general') {
    m.box([14, 6, 12], [w / 2 + 7, 3, back + 8], p.wallLight).box([15, 0.6, 13], [w / 2 + 7, 6.2, back + 8], p.roof);
    windows(m, w / 2 + 2.6, back + 14.06, 3.4, 4, 2.9, 'x');
  } else if (kind === 'distribution') {
    m.box([16, 9, 14], [-w / 2 - 8, 4.5, back + 9], p.wallLight).box([16.6, 0.7, 14.6], [-w / 2 - 8, 9.2, back + 9], p.trim);
    for (const y of [2.6, 6.2]) windows(m, -w / 2 - 14, back + 16.06, y, 5, 3, 'x');
  } else if (kind === 'cold') {
    for (const k of [0, 1, 2]) m.cylinder(1.9, 9, [w / 2 + 3.5, 4.5, back + 5 + k * 5], p.white, undefined, 22).cylinder(1.95, 0.5, [w / 2 + 3.5, 6.5, back + 5 + k * 5], '#8fb8f6', undefined, 22).ball(1.9, [w / 2 + 3.5, 9, back + 5 + k * 5], p.white, 0.5);
  } else if (kind === 'automated') {
    m.box([12, 11, 16], [-w / 2 - 6, 5.5, back + 9], '#eaf0fd').box([12.4, 1, 16.4], [-w / 2 - 6, 11, back + 9], p.trim);
    for (const y of [3, 7]) windows(m, -w / 2 - 12.06, back + 3.5, y, 4, 3.6, 'z');
  } else m.box([0.1, 0.1, 0.1], [0, 0.05, z - 1], p.interiorFloor);
}
const SIDES: Side[] = ['back', 'left', 'right', 'front'];
const builders: Record<Part, (m: Mesher, s: Shape) => void> = {
  floor, lintels, roof, annex, back: (m, s) => wallSide(m, 'back', s), left: (m, s) => wallSide(m, 'left', s), right: (m, s) => wallSide(m, 'right', s), front: (m, s) => wallSide(m, 'front', s),
};
const partOf = (part: Part, s: Shape) => cached(`warehouse:${part}:${JSON.stringify(s)}`, (m) => builders[part](m, s));
/** The closed building as one mesh, with a dark backdrop behind the doors. */
const wholeOf = (s: Shape) => cached(`warehouse:${JSON.stringify(s)}`, (m) => {
  for (const part of Object.keys(builders) as Part[]) builders[part](m, s);
  m.box([s.width - 1, s.height - 1, 0.2], [0, s.height / 2, s.wallZ - 13], p.interior);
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

/** Height of a wall that has dropped out of the way. */
const LOW = 1.1;
const LIFT = 26;

function Opened({ shape, inside, onClosed, open }: { shape: Shape; inside: boolean; onClosed: () => void; open: boolean[] }) {
  const root = useRef<Group>(null), top = useRef<Mesh>(null), front = useRef<Group>(null), walls = useRef<Partial<Record<Side, Mesh | null>>>({}), lifted = useRef(0);
  const eye = useMemo(() => new Vector3(), []);
  useFrame(({ camera }, dt) => {
    const g = root.current;
    if (!g) return;
    const k = Math.min(1, dt * 4.5);
    lifted.current += ((inside ? 1 : 0) - lifted.current) * k;
    if (!inside && lifted.current < 0.004) { onClosed(); return; }
    const roofMesh = top.current;
    if (roofMesh) { roofMesh.position.y = lifted.current * LIFT; roofMesh.visible = lifted.current < 0.93; }
    // Walls between the viewer and the floor sink into the ground.
    g.worldToLocal(eye.copy(camera.position));
    const { width: w, depth: d, height: h, wallZ: z } = shape;
    const facing: Record<Side, boolean> = { left: eye.x < -w / 2, right: eye.x > w / 2, front: eye.z > z, back: eye.z < z - d };
    for (const side of SIDES) {
      const wall = walls.current[side];
      if (!wall) continue;
      wall.position.y += ((inside && facing[side] ? LOW - h : 0) - wall.position.y) * k;
    }
    const f = front.current;
    if (f) { f.position.y = ((walls.current.front?.position.y ?? 0) / (h - LOW)) * (h + 2.5); f.visible = f.position.y > -h - 2; }
  });
  return (
    <group ref={root}>
      <mesh geometry={partOf('floor', shape)} material={paint} receiveShadow />
      <mesh geometry={partOf('annex', shape)} material={paint} castShadow receiveShadow />
      {SIDES.map((side) => <mesh key={side} ref={(m) => { walls.current[side] = m; }} geometry={partOf(side, shape)} material={paint} castShadow receiveShadow />)}
      <group ref={front}><mesh geometry={partOf('lintels', shape)} material={paint} castShadow receiveShadow />{shape.doors.map((x, i) => <Shutter key={x} x={x} z={shape.wallZ} open={open[i] ?? false} />)}</group>
      <mesh ref={top} geometry={partOf('roof', shape)} material={paint} castShadow />
    </group>
  );
}

const SPEED_DOOR = { width: 4.6, height: 3.6 };
const fastFrame = () => cached('fast-door', (m) => {
  const { width: w, height: h } = SPEED_DOOR;
  for (const s of [-1, 1]) m.box([0.36, h, 0.34], [s * (w / 2 + 0.05), h / 2, 0], p.yellow);
  m.soft([w + 0.6, 0.7, 0.62], [0, h + 0.3, 0], p.trim, 0.08);
});
const curtain = () => cached('fast-door:curtain', (m) => {
  const { width: w, height: h } = SPEED_DOOR;
  m.box([w - 0.3, h, 0.06], [0, -h / 2, 0], '#8fb2f8').box([w - 0.3, 0.7, 0.07], [0, -h * 0.4, 0], '#dfeaff').box([w - 0.3, 0.14, 0.1], [0, -h + 0.07, 0], p.dark);
});
/** A curtain between two temperatures that rolls up in a moment. Lies in the x-y plane; `isOpen` is asked every frame. */
export function FastDoor({ isOpen }: { isOpen: () => boolean }) {
  const ref = useRef<Mesh>(null);
  useFrame((_, dt) => { if (ref.current) ref.current.scale.y += ((isOpen() ? 0.04 : 1) - ref.current.scale.y) * Math.min(1, dt * 7); });
  return <group><mesh geometry={fastFrame()} material={paint} castShadow /><mesh ref={ref} geometry={curtain()} material={paint} position={[0, SPEED_DOOR.height, 0]} castShadow /></group>;
}

/** Local frame of a lot: docks face +z. With `inside` the roof lifts off and the near walls drop. */
export function Warehouse({ open, inside = false, ...shape }: WarehouseProps) {
  const [apart, setApart] = useState(false);
  if (inside && !apart) setApart(true);
  if (apart || inside) return <Opened shape={shape} inside={inside} open={open} onClosed={() => setApart(false)} />;
  return (
    <group>
      <mesh geometry={wholeOf(shape)} material={paint} castShadow receiveShadow />
      {shape.doors.map((x, i) => <Shutter key={x} x={x} z={shape.wallZ} open={open[i] ?? false} />)}
    </group>
  );
}
