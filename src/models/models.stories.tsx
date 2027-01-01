import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import type { ReactNode } from 'react';
import { Checker, Forklift, OrderPicker, PalletJack, ReachTruck, liveries, Pallet, Truck, Warehouse, type PalletLook, type WarehouseKind } from './index.js';

const Stage = ({ children, distance = 14 }: { children: ReactNode; distance?: number }) => (
  <div style={{ width: 900, height: 560 }}>
    <Canvas shadows camera={{ position: [distance, distance * 0.7, distance], fov: 32 }}>
      <color attach="background" args={['#e8eefb']} />
      <hemisphereLight args={['#ffffff', '#c7d5f7', 2]} />
      <directionalLight position={[20, 40, 15]} intensity={2} castShadow />
      <OrbitControls makeDefault />
      {children}
    </Canvas>
  </div>
);
export default { title: '3D models' };
export const Trucks = () => <Stage distance={26}>{Object.keys(liveries).map((c, i) => <group key={c} position-x={(i - 2) * 6}><Truck carrier={c} open={i % 2 === 1} /></group>)}</Stage>;
export const Forklifts = () => <Stage distance={8}><group position-x={-2}><Forklift /></group><group position-x={2}><Forklift carrying="carton" /></group></Stage>;
export const InsideEquipment = () => <Stage distance={14}><group position-x={-2.5}><ReachTruck carrying="white" read={() => ({ y: 4.8, r: 0 })} /></group><group position-x={2}><Checker /></group></Stage>;
export const PalletJacks = () => <Stage distance={9}><group position-x={-1.5}><PalletJack /></group><group position-x={1.5}><PalletJack carrying="carton" /></group></Stage>;
export const OrderPickers = () => <Stage distance={12}><group position-x={-2}><OrderPicker carrying="carton" /></group><group position-x={2}><OrderPicker read={() => ({ y: 3 })} /></group></Stage>;
export const Pallets = () => <Stage distance={9}>{(['carton', 'blue', 'white', 'crate', 'drum'] as PalletLook[]).map((l, i) => <group key={l} position-x={(i - 2) * 2.6}><Pallet look={l} /></group>)}</Stage>;
export const Warehouses = {
  args: { kind: 'general' as WarehouseKind, inside: false },
  argTypes: { kind: { control: 'select', options: ['general', 'distribution', 'cold', 'crossdock', 'automated'] } },
  render: ({ kind, inside }: { kind: WarehouseKind; inside: boolean }) => <Stage distance={80}><Warehouse inside={inside} kind={kind} width={64} depth={32} height={12} doors={[-13, 0, 13]} wallZ={0} open={[true, false, true]} /></Stage>,
};
