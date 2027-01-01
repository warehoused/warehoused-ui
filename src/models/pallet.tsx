import { cached, type Mesher } from './mesher.js';
import { palette as p } from './palette.js';
import { paint } from './vehicles.js';

export type PalletLook = 'carton' | 'blue' | 'white' | 'crate' | 'drum';

function base(m: Mesher) {
  for (const x of [-0.78, -0.39, 0, 0.39, 0.78]) m.box([0.26, 0.07, 1.8], [x, 0.27, 0], p.wood);
  for (const z of [-0.8, 0, 0.8]) m.box([1.8, 0.17, 0.18], [0, 0.15, z], p.woodDark);
}
/** Goods as they arrive at a food warehouse: cartons, wrapped drinks, sacks, trays of cans and jars, and oil drums. */
const LABEL = '#fffdf6';
export const palletGeometry = (look: PalletLook) => cached(`pallet:${look}`, (m) => {
  base(m);
  if (look === 'drum') {
    for (const x of [-0.44, 0.44]) for (const z of [-0.44, 0.44]) {
      m.cylinder(0.41, 1.25, [x, 0.94, z], '#f2b632', undefined, 18);
      for (const y of [0.62, 1.0, 1.4]) m.cylinder(0.43, 0.07, [x, y, z], '#cf9420', undefined, 18);
      m.cylinder(0.36, 0.05, [x, 1.59, z], '#ffd674', undefined, 18).cylinder(0.09, 0.08, [x + 0.16, 1.62, z], p.dark, undefined, 10);
    }
    return;
  }
  if (look === 'crate') {
    // Trays of cans and jars, with their lids showing on top.
    for (let y = 0; y < 5; y++) for (const x of [-1, 1]) for (const z of [-1, 1]) {
      m.box([0.84, 0.2, 0.84], [x * 0.43, 0.41 + y * 0.27, z * 0.43], (x * z > 0) === (y % 2 > 0) ? '#3f9d68' : '#348a59');
      m.box([0.76, 0.07, 0.76], [x * 0.43, 0.54 + y * 0.27, z * 0.43], '#d8dfe9');
    }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) m.cylinder(0.11, 0.05, [(i - 2.5) * 0.27, 1.64, (j - 2.5) * 0.27], (i + j) % 2 ? '#e8574a' : '#f2f5fa', undefined, 10);
    return;
  }
  if (look === 'white') {
    // Sacks laid crosswise, layer on layer.
    for (let y = 0; y < 5; y++) for (const a of [-1, 1]) for (const b of [-0.56, 0, 0.56]) {
      const along = y % 2 === 0;
      m.soft(along ? [0.84, 0.28, 0.55] : [0.55, 0.28, 0.84], along ? [a * 0.43, 0.45 + y * 0.27, b] : [b, 0.45 + y * 0.27, a * 0.43], (y + (b ? 1 : 0)) % 2 ? '#fbf7ec' : '#efe8d6', 0.11);
    }
    for (const s of [-1, 1]) for (const y of [0.72, 1.26]) m.box([0.5, 0.14, 0.02], [s * 0.43, y, 0.845], '#4f86d9').box([0.5, 0.14, 0.02], [s * 0.43, y, -0.845], '#4f86d9');
    return;
  }
  if (look === 'blue') {
    // Drinks in shrink wrap: a layer of bottles between every two sheets.
    for (let y = 0; y < 4; y++) m.soft([1.68, 0.3, 1.68], [0, 0.46 + y * 0.34, 0], y % 2 ? '#5b9df5' : '#4a8ff0', 0.06).box([1.7, 0.09, 1.7], [0, 0.46 + y * 0.34, 0], LABEL).box([1.6, 0.03, 1.6], [0, 0.625 + y * 0.34, 0], '#dcd3c2');
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) m.cylinder(0.07, 0.09, [(i - 2.5) * 0.27, 1.68, (j - 2.5) * 0.27], '#1d5bee', undefined, 8);
    return;
  }
  for (let y = 0; y < 3; y++) for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const at = 0.53 + y * 0.45;
    m.soft([0.84, 0.44, 0.84], [x * 0.43, at, z * 0.43], (x + z) / 2 + (y % 2) ? p.carton : '#d99f5f', 0.03).box([0.12, 0.445, 0.85], [x * 0.43, at, z * 0.43], p.tape);
    m.box([0.24, 0.16, 0.01], [x * 0.43 + 0.24, at - 0.04, z * 0.858], LABEL).box([0.01, 0.16, 0.24], [x * 0.858, at - 0.04, z * 0.43 + 0.24], LABEL);
  }
});

const RACKED: Record<Exclude<PalletLook, 'drum'> | 'plain', [body: string, band: string]> = { plain: ['#ffffff', '#e8ecf5'], carton: [p.carton, p.tape], crate: ['#3f9d68', '#d8dfe9'], blue: ['#4a8ff0', LABEL], white: ['#fbf7ec', '#d9cfb8'] };
/** A few boxes instead of rounded cases, for the thousands standing in racks. */
export const rackPalletGeometry = (look: PalletLook | 'plain') => cached(`rack-pallet:${look}`, (m) => {
  const plain = look === 'plain';
  for (const z of [-0.8, 0, 0.8]) m.box([1.8, 0.2, 0.2], [0, 0.12, z], plain ? '#c9d2e6' : p.woodDark);
  m.box([1.8, 0.07, 1.8], [0, 0.26, 0], plain ? '#dbe2f0' : p.wood);
  if (look === 'drum') {
    for (const x of [-0.44, 0.44]) for (const z of [-0.44, 0.44]) m.cylinder(0.41, 1.25, [x, 0.94, z], '#f2b632', undefined, 10).cylinder(0.43, 0.09, [x, 1.0, z], '#cf9420', undefined, 10);
    return;
  }
  const [body, band] = RACKED[look];
  m.box([1.66, 1.36, 1.66], [0, 0.98, 0], body);
  if (look === 'crate' || look === 'white' || look === 'blue') for (const y of look === 'blue' ? [0.55, 0.9, 1.25] : [0.53, 0.8, 1.07, 1.34]) m.box([1.69, look === 'blue' ? 0.12 : 0.05, 1.69], [0, y, 0], band);
  else { m.box([1.69, 0.05, 1.69], [0, 0.98, 0], band); for (const s of [-0.43, 0.43]) m.box([0.13, 1.38, 1.69], [s, 0.98, 0], band); }
});
/** One box with a base, for areas that are only seen in the background. White goods take any colour. */
export const farPalletGeometry = () => cached('far-pallet', (m) => { m.box([1.72, 1.64, 1.72], [0, 0.86, 0], '#ffffff'); });
/** What such a box should look like for each kind of goods. */
export const farColour: Record<PalletLook, string> = { carton: p.carton, blue: '#4a8ff0', white: '#f4eedd', crate: '#3f9d68', drum: '#f2b632' };

/** Two by two metres, standing on y = 0. */
export function Pallet({ look }: { look: PalletLook }) {
  return <mesh geometry={palletGeometry(look)} material={paint} castShadow receiveShadow />;
}
