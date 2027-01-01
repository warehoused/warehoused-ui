import { OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import type { ReactNode } from 'react';
import { FastDoor, OrderPicker, PalletJack, ReachTruck, liveries, Pallet, Truck, Warehouse, Worker, type PalletLook, type WarehouseKind } from './index.js';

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
export const InsideEquipment = () => <Stage distance={14}><group position-x={-2.5}><ReachTruck carrying="white" read={() => ({ y: 4.8, r: 0 })} /></group><group position-x={2}><Worker role="checker" /></group></Stage>;
export const PalletJacks = () => <Stage distance={14}><group position-x={-4}><PalletJack crew="dock" carrying="white" /></group><group position-x={0}><PalletJack carrying="carton" /></group><group position-x={4}><PalletJack forks={3} count={3} carrying="crate" /></group></Stage>;
export const Staff = () => <Stage distance={8}><group position-x={-2}><Worker role="checker" /></group><Worker role="packer" read={() => 4} /><group position-x={2}><Worker role="supervisor" read={() => 4} /></group></Stage>;
export const FastDoors = () => <Stage distance={12}><group position-x={-3}><FastDoor isOpen={() => false} /></group><group position-x={3}><FastDoor isOpen={() => true} /></group></Stage>;
export const OrderPickers = () => <Stage distance={12}><group position-x={-2}><OrderPicker carrying="carton" /></group><group position-x={2}><OrderPicker read={() => ({ y: 3 })} /></group></Stage>;
export const Pallets = () => <Stage distance={9}>{(['carton', 'blue', 'white', 'crate', 'drum'] as PalletLook[]).map((l, i) => <group key={l} position-x={(i - 2) * 2.6}><Pallet look={l} /></group>)}</Stage>;
export const Warehouses = {
  args: { kind: 'general' as WarehouseKind, inside: false },
  argTypes: { kind: { control: 'select', options: ['general', 'distribution', 'cold', 'crossdock', 'automated'] } },
  render: ({ kind, inside }: { kind: WarehouseKind; inside: boolean }) => <Stage distance={80}><Warehouse inside={inside} kind={kind} width={64} depth={32} height={12} doors={[-13, 0, 13]} wallZ={0} open={[true, false, true]} /></Stage>,
};
