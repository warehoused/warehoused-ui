import { cached, type Mesher } from './mesher.js';
import { palette as p } from './palette.js';
import { paint } from './vehicles.js';

export type PalletLook = 'carton' | 'blue' | 'white' | 'crate' | 'drum';

function base(m: Mesher) {
  for (const x of [-0.78, -0.39, 0, 0.39, 0.78]) m.box([0.26, 0.07, 1.8], [x, 0.27, 0], p.wood);
  for (const z of [-0.8, 0, 0.8]) m.box([1.8, 0.17, 0.18], [0, 0.15, z], p.woodDark);
}
export const palletGeometry = (look: PalletLook) => cached(`pallet:${look}`, (m) => {
  base(m);
  if (look === 'drum') {
    for (const x of [-0.44, 0.44]) for (const z of [-0.44, 0.44]) {
      m.cylinder(0.41, 1.25, [x, 0.94, z], p.blue, undefined, 18);
      for (const y of [0.62, 1.0, 1.4]) m.cylinder(0.43, 0.07, [x, y, z], p.blueDark, undefined, 18);
      m.cylinder(0.36, 0.05, [x, 1.59, z], '#7ea6fb', undefined, 18);
    }
    return;
  }
  if (look === 'crate') {
    m.box([1.68, 1.35, 1.68], [0, 0.99, 0], '#dcb37c');
    for (const s of [-1, 1]) for (const y of [0.45, 0.98, 1.53]) { m.box([1.76, 0.15, 0.05], [0, y, s * 0.86], p.wood); m.box([0.05, 0.15, 1.76], [s * 0.86, y, 0], p.wood); }
    for (const x of [-1, 1]) for (const z of [-1, 1]) m.box([0.14, 1.42, 0.14], [x * 0.83, 1.0, z * 0.83], p.woodDark);
    m.box([1.78, 0.07, 1.78], [0, 1.69, 0], p.wood);
    return;
  }
  const [main, alt, tape] = look === 'carton' ? [p.carton, '#d99f5f', p.tape] : look === 'blue' ? [p.blue, '#3f80fa', '#8fb4ff'] : ['#f4f7fe', '#e6edfb', '#b9cbf3'];
  for (const y of [0, 1]) for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const c = (x + z) / 2 + y ? main : alt;
    m.soft([0.84, 0.68, 0.84], [x * 0.43, 0.65 + y * 0.69, z * 0.43], c, 0.035);
    m.box([0.13, 0.69, 0.85], [x * 0.43, 0.65 + y * 0.69, z * 0.43], tape);
  }
});

/** A few boxes instead of rounded cartons, for the hundreds standing in racks. */
export const rackPalletGeometry = (look: PalletLook | 'plain') => cached(`rack-pallet:${look}`, (m) => {
  const plain = look === 'plain';
  for (const z of [-0.8, 0, 0.8]) m.box([1.8, 0.2, 0.2], [0, 0.12, z], plain ? '#c9d2e6' : p.woodDark);
  m.box([1.8, 0.07, 1.8], [0, 0.26, 0], plain ? '#dbe2f0' : p.wood);
  if (look === 'drum') {
    for (const x of [-0.44, 0.44]) for (const z of [-0.44, 0.44]) m.cylinder(0.41, 1.25, [x, 0.94, z], p.blue, undefined, 10).cylinder(0.43, 0.09, [x, 1.0, z], p.blueDark, undefined, 10);
    return;
  }
  const [body, band] = plain ? ['#ffffff', '#e8ecf5'] : look === 'carton' ? [p.carton, p.tape] : look === 'crate' ? ['#dcb37c', p.wood] : look === 'blue' ? [p.blue, '#8fb4ff'] : ['#f4f7fe', '#b9cbf3'];
  m.box([1.66, 1.36, 1.66], [0, 0.98, 0], body!);
  if (look === 'crate') for (const y of [0.4, 0.98, 1.58]) m.box([1.74, 0.14, 1.74], [0, y, 0], band!);
  else { m.box([1.69, 0.05, 1.69], [0, 0.98, 0], band!); for (const s of [-0.43, 0.43]) m.box([0.13, 1.38, 1.69], [s, 0.98, 0], band!); }
});

/** Two by two metres, standing on y = 0. */
export function Pallet({ look }: { look: PalletLook }) {
  return <mesh geometry={palletGeometry(look)} material={paint} castShadow receiveShadow />;
}
