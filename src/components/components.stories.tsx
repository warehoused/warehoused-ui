import { Boxes, ClipboardCheck, Clock, PackageCheck, Truck, Warehouse } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Field, KeyValue, ListRow, Panel, Progress, StatCard, Stepper, Tabs, type Tone } from './index.js';

export default { title: 'Components' };
export const Stats = () => <div className="flex gap-3"><StatCard icon={Boxes} label="Stock on hand" value="1,412" delta="+15" note="pallets · WH-01" /><StatCard icon={Clock} label="On-time delivery" value="94.1%" delta="-0.4%" good={false} note="last 30 days" /></div>;
export const Badges = () => <div className="flex gap-2">{(['neutral', 'info', 'good', 'warn', 'bad'] as Tone[]).map((t) => <Badge key={t} tone={t}>{t}</Badge>)}</div>;
export const Buttons = () => <div className="flex gap-2"><Button variant="primary">Assign dock</Button><Button>Recall</Button><Button variant="danger">Hold</Button><Button disabled>Disabled</Button></div>;
export const Tracking = () => <Panel className="w-[560px] p-4"><Stepper steps={[
  { label: 'Confirmed', note: '06:50', state: 'done', icon: ClipboardCheck }, { label: 'Picked', note: '08:21', state: 'done', icon: Boxes },
  { label: 'Loading 2/6', note: 'ETA 09:54', state: 'current', icon: Warehouse }, { label: 'In transit', note: '', state: 'todo', icon: Truck }, { label: 'Delivered', note: '', state: 'todo', icon: PackageCheck },
]} /></Panel>;
export const List = () => {
  const [tab, setTab] = useState<'docks' | 'trucks'>('docks');
  return <Panel className="w-96 p-3"><Tabs label="Operations" tabs={[{ id: 'docks', label: 'Docks', count: '2/3' }, { id: 'trucks', label: 'Trucks', count: '4' }]} value={tab} onChange={setTab} />
    <ListRow title="Bay 1" subtitle="WH-01" body="TRK-2101" badge={<Badge tone="good">Loading</Badge>} trailing="2/6" onClick={() => undefined} /><KeyValue rows={[['Speed', '12 km/h'], ['Driver', 'Mara Quill']]} /><Progress label="Loading" value={2} max={6} /></Panel>;
};
export const Input = () => <div className="w-72"><Field label="Email" placeholder="you@company.example" error="Enter a valid email" /></div>;
