import { cached, type Mesher } from './mesher.js';
import { palette as p } from './palette.js';

/** Small scenery. Each returns a shared geometry, ready for instancing. */
export const treeGeometry = () => cached('tree', (m) => {
  m.cylinder(0.22, 2, [0, 1, 0], p.trunk, undefined, 8, 0.16);
  m.ball(1.55, [0, 3.2, 0], p.leaf, 1.12);
  m.ball(1.1, [0.55, 2.55, 0.5], p.leafDark);
  m.ball(1.0, [-0.6, 2.7, -0.35], '#86dba9');
});
export const bushGeometry = () => cached('bush', (m) => { m.ball(0.8, [0, 0.45, 0], p.leaf, 0.75); m.ball(0.6, [0.7, 0.35, 0.2], p.leafDark, 0.75); });
export const pinGeometry = () => cached('pin', (m) => { m.cylinder(0.02, 1.7, [0, -0.75, 0], p.trim, undefined, 20, 0.72); m.ball(0.85, [0, 0.35, 0], p.trim); m.ball(0.42, [0, 0.35, 0.55], p.white); m.ball(0.42, [0, 0.35, -0.55], p.white); });
export const containerGeometry = (color: string) => cached(`container:${color}`, (m) => {
  m.box([3, 3.1, 8], [0, 1.6, 0], color);
  for (let z = -3.7; z <= 3.7; z += 0.62) for (const s of [-1, 1]) m.box([0.1, 2.7, 0.26], [s * 1.52, 1.6, z], color);
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.box([0.3, 3.25, 0.3], [x * 1.42, 1.62, z * 3.92], '#ffffff');
});
export const rackGeometry = () => cached('rack', (m) => {
  for (const x of [-3, 0, 3]) for (const z of [-0.9, 0.9]) m.box([0.16, 7, 0.16], [x, 3.5, z], p.blueDark);
  for (const y of [0.3, 2.6, 4.9]) {
    m.box([6.2, 0.16, 2], [0, y, 0], p.trim);
    for (const x of [-2.2, -0.8, 0.8, 2.2]) m.soft([1.25, 1.5, 1.5], [x, y + 0.85, 0], (x + y) % 2 > 0.6 ? p.carton : '#d99f5f', 0.04);
  }
});
export const boothGeometry = () => cached('booth', (m) => {
  m.soft([3, 2.8, 3], [0, 1.4, 0], p.white, 0.1).box([2.4, 1, 3.06], [0, 1.8, 0], p.glass).box([3.06, 1, 2.4], [0, 1.8, 0], p.glass).box([3.7, 0.3, 3.7], [0, 2.95, 0], p.trim);
});
export const chargerGeometry = () => cached('charger', (m) => { m.soft([0.8, 1.7, 0.5], [0, 0.85, 0], p.white, 0.08).box([0.5, 0.4, 0.06], [0, 1.25, 0.26], '#1fae69').box([0.82, 0.12, 0.52], [0, 1.65, 0], p.trim); });
export const lampGeometry = () => cached('lamp', (m) => { m.cylinder(0.1, 7, [0, 3.5, 0], '#9aa9ca', undefined, 8).box([0.12, 0.12, 2], [0, 6.95, 0.9], '#9aa9ca').soft([0.4, 0.14, 0.9], [0, 6.85, 1.7], p.white, 0.05); });
export function officeBlock(m: Mesher, w: number, h: number, d: number) {
  m.box([w, h, d], [0, h / 2, 0], '#e9effc').box([w + 0.6, 0.6, d + 0.6], [0, h + 0.2, 0], '#cbd8f6');
  for (let y = 2.4; y < h - 1; y += 3.2) {
    for (let x = -w / 2 + 1.8; x < w / 2 - 0.9; x += 2.6) for (const s of [-1, 1]) m.box([1.5, 1.6, 0.1], [x, y, s * (d / 2 + 0.02)], '#9db9f3');
    for (let z = -d / 2 + 1.8; z < d / 2 - 0.9; z += 2.6) for (const s of [-1, 1]) m.box([0.1, 1.6, 1.5], [s * (w / 2 + 0.02), y, z], '#9db9f3');
  }
}

/** One side of an aisle: uprights at every bay, beams at every level above the floor. Runs from z = 0 towards -z. */
export const rackRunGeometry = (bays: number, levels: number, bay: number, level: number) => cached(`rack-run:${bays}:${levels}:${bay}:${level}`, (m) => {
  const top = Math.max(1.4, (levels - 1) * level + 1.5), length = bays * bay;
  for (let i = 0; i <= bays; i++) for (const x of [-0.95, 0.95]) m.box([0.12, top, 0.12], [x, top / 2 + 0.2, -i * bay], p.blueDark);
  for (let i = 0; i <= bays; i += Math.max(1, bays)) m.box([1.9, 0.1, 0.08], [0, top - 0.2, -i * bay], p.blueDark);
  for (let l = 1; l < levels; l++) for (const x of [-0.95, 0.95]) m.box([0.1, 0.18, length], [x, 0.2 + l * level - 0.03, -length / 2], p.orange);
});
/** The same side of an aisle as a few flat shapes, for areas that are only seen in the background. */
export const farRackGeometry = (bays: number, levels: number, bay: number, level: number) => cached(`far-rack:${bays}:${levels}:${bay}:${level}`, (m) => {
  const top = Math.max(1.4, (levels - 1) * level + 1.5), length = bays * bay;
  for (let i = 0; i <= bays; i += 5) m.box([1.96, top, 0.08], [0, top / 2 + 0.2, -i * bay], '#9db4ee');
  for (let l = 1; l < levels; l++) m.box([1.96, 0.1, length], [0, 0.2 + l * level - 0.05, -length / 2], '#e3e8f5');
});
/** Where mixed pallets get their film and labels: a bench with a screen, a printer and rolls of film. Faces +z. */
export const packingStation = () => cached('packing-station', (m) => {
  m.soft([2.6, 0.12, 1.1], [0, 1.1, 0], '#e9effc', 0.04).box([2.4, 0.08, 0.9], [0, 0.4, 0], '#c3cde3');
  for (const x of [-1.2, 1.2]) for (const z of [-0.45, 0.45]) m.box([0.1, 1.1, 0.1], [x, 0.55, z], p.metal);
  m.box([0.8, 0.52, 0.06], [-0.7, 1.62, -0.3], p.glass).box([0.08, 0.3, 0.08], [-0.7, 1.28, -0.3], p.dark).soft([0.5, 0.34, 0.44], [0.1, 1.33, -0.1], p.white, 0.05).box([0.34, 0.02, 0.24], [0.1, 1.42, 0.2], '#fffdf6');
  for (const [x, z] of [[0.75, -0.2], [1.02, 0.15], [0.72, 0.25]] as const) m.cylinder(0.12, 0.5, [x, 1.41, z], '#cfe2ff', undefined, 14).cylinder(0.05, 0.54, [x, 1.42, z], '#c98f55', undefined, 10);
  for (const x of [-0.8, 0, 0.8]) m.box([0.62, 0.42, 0.62], [x, 0.66, 0], p.carton).box([0.1, 0.43, 0.63], [x, 0.66, 0], p.tape);
});
