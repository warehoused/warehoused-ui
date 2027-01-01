import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace, type Group, type Mesh } from 'three';
import { cached } from './mesher.js';
import { palette as p } from './palette.js';
import { Pallet, type PalletLook } from './pallet.js';

/** Shared by every vertex-coloured model. */
export const paint = new MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.02 });

export interface Livery { name: string; cab: string; body: string; accent: string }
export const liveries: Record<string, Livery> = {
  Warehoused: { name: 'Warehoused', cab: '#2467f2', body: '#fbfcff', accent: '#2467f2' },
  Fjordline: { name: 'Fjordline', cab: '#fbfcff', body: '#fbfcff', accent: '#17877f' },
  Amberway: { name: 'Amberway', cab: '#fbfcff', body: '#fbfcff', accent: '#ee7a1b' },
  Greenhaul: { name: 'Greenhaul', cab: '#38a169', body: '#fbfcff', accent: '#38a169' },
  Kestrel: { name: 'Kestrel', cab: '#33415f', body: '#eef2fb', accent: '#33415f' },
};
const fallback: Livery = { name: '', cab: '#8a98ba', body: '#fbfcff', accent: '#8a98ba' };
export const liveryOf = (carrier: string): Livery => liveries[carrier] ?? { ...fallback, name: carrier };

const truckGeometry = (l: Livery) => cached(`truck:${l.cab}:${l.body}:${l.accent}`, (m) => {
  // Chassis and wheels
  m.box([1.5, 0.35, 10], [0, 0.95, -0.1], p.dark);
  for (const z of [3.35, -2.5, -3.95]) for (const x of [-1, 1]) {
    m.cylinder(0.62, 0.5, [x * 1.32, 0.62, z], p.tyre, [0, 0, Math.PI / 2], 18);
    m.cylinder(0.3, 0.54, [x * 1.32, 0.62, z], '#cfd8ec', [0, 0, Math.PI / 2], 10);
  }
  m.box([3.2, 0.12, 3.4], [0, 1.36, -3.2], p.dark);
  for (const x of [-1, 1]) m.box([0.08, 0.5, 3.2], [x * 1.55, 0.95, 0.9], '#c3cde3');
  // Cab
  m.soft([3.2, 1.35, 2.5], [0, 1.65, 3.95], l.cab, 0.2);
  m.soft([3.05, 1.7, 2.15], [0, 2.85, 3.75], l.cab, 0.24);
  m.box([2.74, 0.98, 0.1], [0, 2.92, 4.81], p.glass);
  for (const x of [-1, 1]) {
    m.box([0.08, 0.82, 1.15], [x * 1.51, 2.95, 4.02], p.glass);
    m.box([0.22, 0.7, 0.3], [x * 1.82, 2.75, 4.7], p.dark);
    m.soft([0.62, 0.32, 0.12], [x * 1.12, 1.5, 5.2], '#fff6d8', 0.05);
    m.box([0.62, 0.55, 1.5], [x * 1.33, 1.36, 3.35], l.cab);
  }
  m.box([1.35, 0.5, 0.1], [0, 1.72, 5.2], p.dark);
  m.soft([3.2, 0.42, 0.42], [0, 0.95, 5.05], p.dark, 0.1);
  m.box([2.6, 0.12, 0.3], [0, 3.72, 4.72], p.glass);
  // Box body
  m.soft([3.36, 3.15, 7.55], [0, 3.05, -1.42], l.body, 0.09);
  m.box([3.4, 0.55, 7.35], [0, 1.78, -1.42], l.accent);
  m.box([3.42, 0.09, 7.6], [0, 4.62, -1.42], '#dbe4f6');
  m.box([3, 2.75, 0.06], [0, 2.95, -5.21], '#dfe7f7');
  m.box([0.06, 2.75, 0.08], [0, 2.95, -5.22], '#a9b7d6');
  for (const x of [-1, 1]) { m.box([0.36, 0.2, 0.08], [x * 1.4, 1.2, -5.18], p.red); m.box([0.07, 2.4, 0.09], [x * 0.35, 2.95, -5.23], '#a9b7d6'); }
});
const openTail = () => cached('truck:tail', (m) => {
  m.box([2.9, 2.62, 0.05], [0, 2.95, -5.27], '#2c3a63');
  m.box([2.7, 0.08, 0.05], [0, 1.72, -5.3], '#8fa0c8');
  for (const x of [-1, 1]) m.box([0.07, 2.7, 1.45], [x * 1.74, 2.95, -4.6], '#dfe7f7');
});

const logos = new Map<string, MeshStandardMaterial>();
function logoMaterial(l: Livery) {
  let material = logos.get(l.name);
  if (!material) {
    const canvas = document.createElement('canvas');
    canvas.width = 512; canvas.height = 128;
    const c = canvas.getContext('2d')!;
    c.fillStyle = l.accent;
    drawMark(c, 16, 26, 76);
    c.font = '700 62px "Figtree Variable", system-ui, sans-serif';
    c.textBaseline = 'middle';
    c.fillText(l.name, 108, 68, 390);
    const map = new CanvasTexture(canvas);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    material = new MeshStandardMaterial({ map, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
    logos.set(l.name, material);
  }
  return material;
}
/** The Warehoused mark: a roof over two stacked pallets. */
export function drawMark(c: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const u = size / 24;
  c.beginPath();
  for (const [i, [px, py]] of ([[12, 1], [23, 8], [23, 22], [19, 22], [19, 10.4], [12, 6], [5, 10.4], [5, 22], [1, 22], [1, 8]] as const).entries()) c[i ? 'lineTo' : 'moveTo'](x + px * u, y + py * u);
  c.closePath();
  c.fill();
  c.fillRect(x + 7.5 * u, y + 12 * u, 9 * u, 4 * u);
  c.fillRect(x + 7.5 * u, y + 18 * u, 9 * u, 4 * u);
}

/** Faces +z, wheels on y = 0, 10.5 long. */
export function Truck({ carrier, open = false }: { carrier: string; open?: boolean }) {
  const livery = liveryOf(carrier);
  const geometry = useMemo(() => truckGeometry(livery), [livery]);
  const logo = useMemo(() => logoMaterial(livery), [livery]);
  return (
    <group>
      <mesh geometry={geometry} material={paint} castShadow receiveShadow />
      {open && <mesh geometry={openTail()} material={paint} />}
      <mesh position={[1.7, 3.2, -1.3]} rotation-y={Math.PI / 2} material={logo}><planeGeometry args={[5, 1.25]} /></mesh>
      <mesh position={[-1.7, 3.2, -1.3]} rotation-y={-Math.PI / 2} material={logo}><planeGeometry args={[5, 1.25]} /></mesh>
    </group>
  );
}

const reachBody = () => cached('reach', (m) => {
  m.soft([1.5, 1.1, 2.1], [0, 0.85, -0.75], p.blue, 0.14).box([1.54, 0.24, 2.6], [0, 0.42, -0.5], p.dark);
  m.soft([1.42, 0.5, 0.6], [0, 1.6, -1.45], p.blueDark, 0.12);
  for (const [z, r] of [[0.7, 0.3], [-1.35, 0.34]] as const) for (const x of [-1, 1]) m.cylinder(r, 0.28, [x * 0.68, r, z], p.tyre, [0, 0, Math.PI / 2], 14);
  // Driver
  m.box([0.7, 0.7, 0.12], [0, 1.75, -1.1], p.dark).soft([0.54, 0.7, 0.36], [0, 1.78, -0.78], '#f2790f', 0.12).box([0.56, 0.12, 0.38], [0, 1.78, -0.78], '#ffe27a');
  m.ball(0.2, [0, 2.28, -0.76], p.skin).ball(0.24, [0, 2.36, -0.77], p.white, 0.72);
  for (const x of [-1, 1]) for (const z of [0.2, -1.55]) m.box([0.09, 1.7, 0.09], [x * 0.66, 2.2, z], p.dark);
  m.box([1.5, 0.08, 2], [0, 3.05, -0.67], p.dark).cylinder(0.1, 0.16, [0, 3.18, -1.3], p.orange, undefined, 10);
  for (const x of [-1, 1]) m.box([0.14, 4, 0.2], [x * 0.56, 2.2, 0.62], '#3a4768');
  for (const y of [0.4, 2.2, 4.15]) m.box([1.2, 0.12, 0.14], [0, y, 0.62], '#3a4768');
});
/** One metre tall; stretched to the height of the forks. */
const reachMast = () => cached('reach:mast', (m) => { for (const x of [-1, 1]) m.box([0.1, 1, 0.14], [x * 0.42, 0.5, 0.64], '#59688f'); });
const reachCarriage = () => cached('reach:carriage', (m) => {
  m.box([1.3, 0.34, 0.12], [0, 0.42, 0.78], '#4a587c').box([1.3, 0.16, 0.12], [0, 0.1, 0.78], '#4a587c');
});
const reachForks = () => cached('reach:forks', (m) => {
  m.box([0.5, 0.6, 0.3], [0, 0.34, 0.92], p.orange);
  for (const x of [-1, 1]) m.box([0.13, 0.07, 1.8], [x * 0.3, 0.06, 1.95], '#59688f');
});
/** An aisle truck. Faces +z; `read` gives the live fork height and the sideways reach. */
export function ReachTruck({ carrying = null, read }: { carrying?: PalletLook | null; read?: () => { y: number; r: number } | null }) {
  const mast = useRef<Mesh>(null), lift = useRef<Group>(null), forks = useRef<Group>(null);
  useFrame(() => {
    const { y, r } = read?.() ?? { y: 0, r: 0 };
    if (lift.current) lift.current.position.y = y;
    if (forks.current) forks.current.position.x = r;
    if (mast.current) mast.current.scale.y = Math.max(4, y + 1.2);
  });
  return (
    <group>
      <mesh geometry={reachBody()} material={paint} castShadow receiveShadow />
      <mesh ref={mast} geometry={reachMast()} material={paint} castShadow />
      <group ref={lift}>
        <mesh geometry={reachCarriage()} material={paint} />
        <group ref={forks}><mesh geometry={reachForks()} material={paint} castShadow />{carrying && <group position={[0, 0.02, 2.05]}><Pallet look={carrying} /></group>}</group>
      </group>
    </group>
  );
}

const pickerBody = () => cached('picker', (m) => {
  m.soft([1.4, 1.15, 1.2], [0, 0.8, -1.35], p.orange, 0.14).box([1.44, 0.24, 1.7], [0, 0.4, -1.1], p.dark);
  for (const x of [-1, 1]) m.box([0.24, 0.2, 2.6], [x * 0.56, 0.3, 0.6], '#4a587c').cylinder(0.2, 0.22, [x * 0.56, 0.2, 1.75], p.tyre, [0, 0, Math.PI / 2], 12);
  m.cylinder(0.34, 0.3, [0, 0.34, -1.5], p.tyre, [0, 0, Math.PI / 2], 14);
  for (const x of [-1, 1]) m.box([0.13, 3.4, 0.18], [x * 0.5, 1.95, -0.62], '#3a4768');
  for (const y of [0.4, 1.9, 3.6]) m.box([1.08, 0.12, 0.14], [0, y, -0.62], '#3a4768');
});
const pickerMast = () => cached('picker:mast', (m) => { for (const x of [-1, 1]) m.box([0.09, 1, 0.12], [x * 0.36, 0.5, -0.6], '#59688f'); });
/** The operator stands on the platform and rises with it. */
const pickerCab = () => cached('picker:cab', (m) => {
  m.box([1.2, 0.12, 0.95], [0, 0.46, 0], p.dark).box([1.2, 0.7, 0.08], [0, 0.95, 0.46], p.orange).box([1.16, 0.1, 0.12], [0, 1.36, 0.46], p.dark);
  for (const x of [-1, 1]) m.box([0.08, 2.3, 0.08], [x * 0.56, 1.65, -0.42], p.dark).box([0.08, 2.3, 0.08], [x * 0.56, 1.65, 0.44], p.dark);
  m.box([1.24, 0.08, 1], [0, 2.82, 0], p.dark);
  for (const x of [-1, 1]) m.box([0.2, 0.75, 0.24], [x * 0.14, 0.88, -0.05], '#33415f').box([0.13, 0.13, 0.5], [x * 0.32, 1.6, 0.16], '#2f73f6');
  m.soft([0.54, 0.68, 0.34], [0, 1.56, -0.05], '#17877f', 0.12).box([0.56, 0.11, 0.36], [0, 1.52, -0.05], '#ffe27a');
  m.ball(0.2, [0, 2.12, -0.03], p.skin).ball(0.24, [0, 2.2, -0.04], p.white, 0.72);
  for (const x of [-1, 1]) m.box([0.13, 0.07, 1.8], [x * 0.3, 0.14, 1.4], '#59688f');
});
/** Lifts its operator to the goods. Faces +z; `read` gives the live platform height. */
export function OrderPicker({ carrying = null, read }: { carrying?: PalletLook | null; read?: () => { y: number } | null }) {
  const mast = useRef<Mesh>(null), cab = useRef<Group>(null);
  useFrame(() => {
    const y = read?.()?.y ?? 0;
    if (cab.current) cab.current.position.y = y;
    if (mast.current) mast.current.scale.y = Math.max(3.4, y + 3);
  });
  return (
    <group>
      <mesh geometry={pickerBody()} material={paint} castShadow receiveShadow />
      <mesh ref={mast} geometry={pickerMast()} material={paint} castShadow />
      <group ref={cab}><mesh geometry={pickerCab()} material={paint} castShadow />{carrying && <group position={[0, 0.1, 1.5]}><Pallet look={carrying} /></group>}</group>
    </group>
  );
}

/** Middle of each pallet on the forks of a jack, ahead of the operator. */
const JACK_PALLETS = [1.1, 3, 4.9];
/** Colours tell a selector's jack from a dock worker's at a glance. */
const CREW = { selector: { body: '#17877f', vest: p.yellow, helmet: '#f2790f' }, dock: { body: '#33415f', vest: '#f2790f', helmet: p.white } } as const;
export type JackCrew = keyof typeof CREW;
const jackBody = (crew: JackCrew, forks: number) => cached(`jack:${crew}:${forks}`, (m) => {
  const c = CREW[crew], tip = JACK_PALLETS[forks - 1]! + 0.78, long = tip - 0.02;
  m.soft([0.84, 0.7, 0.62], [0, 0.6, -0.28], c.body, 0.1).box([0.88, 0.16, 1.1], [0, 0.26, -0.5], p.dark);
  m.cylinder(0.2, 0.24, [0, 0.2, -0.28], p.tyre, [0, 0, Math.PI / 2], 12);
  for (const x of [-1, 1]) {
    m.box([0.17, 0.08, long], [x * 0.28, 0.13, 0.02 + long / 2], '#59688f');
    for (let i = 0; i < forks; i++) m.cylinder(0.09, 0.14, [x * 0.28, 0.09, JACK_PALLETS[i]! + 0.6], p.tyre, [0, 0, Math.PI / 2], 10);
  }
  // A long jack carries a taller battery case and a grab rail, because its operator stays on board between picks.
  if (forks > 1) m.soft([0.88, 0.5, 0.5], [0, 1.05, -0.25], c.body, 0.08).box([0.7, 0.34, 0.04], [0, 1.1, 0.02], '#dfe7f7');
  m.box([0.84, 0.62, 0.07], [0, 1.02, 0.04], '#3a4768').box([0.09, 0.6, 0.09], [0, 1.15, -0.38], p.dark, [0.35, 0, 0]).box([0.56, 0.08, 0.1], [0, 1.42, -0.5], p.dark);
  // The operator rides on the step behind.
  for (const x of [-1, 1]) m.box([0.2, 0.78, 0.24], [x * 0.14, 0.74, -0.9], '#33415f').box([0.13, 0.13, 0.46], [x * 0.3, 1.46, -0.7], '#2f73f6');
  m.soft([0.54, 0.68, 0.34], [0, 1.45, -0.92], c.vest, 0.12).box([0.56, 0.1, 0.36], [0, 1.4, -0.92], p.white);
  m.ball(0.2, [0, 2.01, -0.9], p.skin).ball(0.24, [0, 2.09, -0.91], c.helmet, 0.72);
});
/** An electric pallet jack with room for one pallet, or for three in a row. Faces +z. */
export function PalletJack({ carrying = null, count = 1, forks = 1, crew = 'selector' }: { carrying?: PalletLook | null; /** Pallets on the forks. */ count?: number; forks?: 1 | 3; crew?: JackCrew }) {
  return (
    <group>
      <mesh geometry={jackBody(crew, forks)} material={paint} castShadow receiveShadow />
      {carrying && JACK_PALLETS.slice(0, Math.min(count, forks)).map((z) => <group key={z} position={[0, 0.05, z]}><Pallet look={carrying} /></group>)}
    </group>
  );
}

const ROLE = {
  checker: { vest: p.yellow, stripe: p.white, sleeve: '#2f73f6', helmet: p.trim },
  packer: { vest: '#17877f', stripe: '#ffe27a', sleeve: '#33415f', helmet: '#ffb627' },
  supervisor: { vest: p.white, stripe: p.trim, sleeve: p.white, helmet: p.white },
} as const;
export type FloorRole = keyof typeof ROLE;
const torso = (role: FloorRole) => cached(`staff:${role}`, (m) => {
  const c = ROLE[role];
  m.soft([0.66, 0.8, 0.4], [0, 1.32, 0], c.vest, 0.12).box([0.68, 0.1, 0.42], [0, 1.2, 0], c.stripe).box([0.68, 0.1, 0.42], [0, 1.45, 0], c.stripe);
  for (const x of [-1, 1]) m.box([0.16, 0.16, 0.6], [x * 0.36, 1.36, 0.24], c.sleeve);
  if (role === 'packer') m.cylinder(0.13, 0.62, [0, 1.36, 0.6], '#cfe2ff', [0, 0, Math.PI / 2], 14).cylinder(0.05, 0.74, [0, 1.36, 0.6], '#c98f55', [0, 0, Math.PI / 2], 10);
  else m.box([0.56, 0.04, 0.42], [0, 1.34, 0.56], role === 'supervisor' ? p.glass : p.white, [-0.5, 0, 0]);
  m.ball(0.22, [0, 1.98, 0], p.skin).ball(0.26, [0, 2.07, -0.01], c.helmet, 0.72);
});
/** Swings from the hip, which is at its origin. */
const leg = () => cached('staff:leg', (m) => { m.soft([0.24, 0.9, 0.28], [0, -0.45, 0], '#33415f', 0.06).box([0.24, 0.14, 0.42], [0, -0.88, 0.06], p.dark); });
/** Someone who works on foot. `read` gives the speed in km/h. Drawn a little larger than life, like everything else here. */
export function Worker({ role, read }: { role: FloorRole; read?: () => number }) {
  const left = useRef<Mesh>(null), right = useRef<Mesh>(null), stride = useRef(0), swing = useRef(0);
  useFrame((_, dt) => {
    const v = read?.() ?? 0;
    stride.current += dt * (4 + Math.min(v, 12));
    swing.current += ((v > 0.3 ? 0.55 : 0) - swing.current) * Math.min(1, dt * 8);
    const a = Math.sin(stride.current) * swing.current;
    if (left.current) left.current.rotation.x = a;
    if (right.current) right.current.rotation.x = -a;
  });
  return (
    <group scale={1.15}>
      <mesh geometry={torso(role)} material={paint} castShadow />
      <mesh ref={left} geometry={leg()} material={paint} position={[-0.16, 0.95, 0]} castShadow /><mesh ref={right} geometry={leg()} material={paint} position={[0.16, 0.95, 0]} castShadow />
    </group>
  );
}
