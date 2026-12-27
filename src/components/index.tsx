import { useId, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Check, ChevronRight, type LucideIcon } from 'lucide-react';

export const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(' ');
const focus = 'outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-1';

export function Panel({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <section {...props} className={cx('rounded-panel bg-surface/96 text-ink shadow-panel', className)} />;
}

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="text-brand">
      <path fill="currentColor" d="M12 1 23 8v14h-4V10.4L12 6l-7 4.4V22H1V8z" />
      <path fill="currentColor" d="M7.5 12h9v4h-9zM7.5 18h9v4h-9z" opacity=".75" />
    </svg>
  );
}

export type Tone = 'neutral' | 'info' | 'good' | 'warn' | 'bad';
const tones: Record<Tone, string> = {
  neutral: 'bg-sunken text-ink-2', info: 'bg-brand-soft text-brand-strong', good: 'bg-good-soft text-good', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad',
};
const fills: Record<Tone, string> = { neutral: 'bg-ink-3', info: 'bg-brand', good: 'bg-good-mark', warn: 'bg-warn-mark', bad: 'bg-bad-mark' };

export function Badge({ tone = 'neutral', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <span className={cx('inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap', tones[tone], className)}>{children}</span>;
}

export function Progress({ value, max = 100, tone = 'info', label, className }: { value: number; max?: number; tone?: Tone; label: string; className?: string }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  return (
    <div role="progressbar" aria-label={label} aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} className={cx('h-1.5 overflow-hidden rounded-full bg-line', className)}>
      <div className={cx('h-full rounded-full transition-[width] duration-500', fills[tone])} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Button({ variant = 'secondary', small, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger'; small?: boolean }) {
  const look = { primary: 'bg-brand text-white hover:bg-brand-strong', secondary: 'bg-sunken text-ink hover:bg-brand-soft', danger: 'bg-bad-soft text-bad hover:bg-bad hover:text-white' }[variant];
  return <button type="button" {...props} className={cx('inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50', small ? 'h-7 px-2.5 text-xs' : 'h-9 px-3 text-sm', focus, look, className)} />;
}

export function IconButton({ icon: Icon, label, active, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string; active?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={active} {...props}
      className={cx('inline-grid size-8 shrink-0 place-items-center rounded-lg transition-colors disabled:opacity-40', focus, active ? 'bg-brand text-white' : 'text-ink-2 hover:bg-brand-soft hover:text-brand-strong', className)}>
      <Icon size={16} strokeWidth={2.2} />
    </button>
  );
}

/** `good` says whether the change is welcome, which is not always "up". */
export function StatCard({ icon: Icon, label, value, delta, good = true, note }: { icon: LucideIcon; label: string; value: string; delta?: string; good?: boolean; note: string }) {
  const down = delta?.startsWith('-') || delta?.startsWith('−');
  return (
    <Panel className="flex items-center gap-3 px-3 py-2.5" aria-label={label}>
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><Icon size={20} strokeWidth={2.2} /></span>
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-2">{label}</p>
        <p className="flex items-baseline gap-2">
          <span className="text-xl leading-6 font-bold tabular-nums">{value}</span>
          {delta && <span className={cx('inline-flex items-center gap-0.5 text-xs font-semibold tabular-nums', good ? 'text-good' : 'text-warn')}>{down ? <ArrowDown size={11} /> : <ArrowUp size={11} />}{delta.replace(/^[+−-]/, '')}</span>}
        </p>
        <p className="truncate text-xs text-ink-3">{note}</p>
      </div>
    </Panel>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange, label }: { tabs: { id: T; label: string; count?: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="flex rounded-lg bg-sunken p-0.5" onKeyDown={(e) => {
      const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!step) return;
      const i = (tabs.findIndex((t) => t.id === value) + step + tabs.length) % tabs.length;
      onChange(tabs[i]!.id);
      (e.currentTarget.children[i] as HTMLElement).focus();
    }}>
      {tabs.map((t) => (
        <button key={t.id} role="tab" type="button" aria-selected={t.id === value} tabIndex={t.id === value ? 0 : -1} onClick={() => onChange(t.id)}
          className={cx('rounded-md px-2.5 py-1 text-xs font-semibold whitespace-nowrap transition-colors', focus, t.id === value ? 'bg-surface text-ink shadow-sm' : 'text-ink-2 hover:text-ink')}>
          {t.label}{t.count && <span className="ml-1 font-medium text-ink-3 tabular-nums">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function KeyValue({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-line text-[13px]">
      {rows.map(([k, v]) => <div key={k} className="flex items-baseline justify-between gap-4 py-1.5"><dt className="shrink-0 text-ink-2">{k}</dt><dd className="min-w-0 truncate text-right font-semibold tabular-nums">{v}</dd></div>)}
    </dl>
  );
}
export function LinkButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" onClick={onClick} className={cx('rounded font-semibold text-brand hover:underline', focus)}>{children}</button>;
}

export interface Step { label: string; note: string; state: 'done' | 'current' | 'todo'; icon: LucideIcon }
export function Stepper({ steps }: { steps: Step[] }) {
  return (
    <ol className="flex">
      {steps.map((s, i) => {
        const Icon = s.state === 'done' ? Check : s.icon;
        return (
          <li key={i} aria-current={s.state === 'current' ? 'step' : undefined} className="relative flex min-w-0 flex-1 flex-col items-center text-center">
            {i > 0 && <span aria-hidden className={cx('absolute top-[15px] right-1/2 left-[-50%] h-0.5', s.state === 'todo' ? 'bg-line' : 'bg-brand')} />}
            <span className={cx('relative z-10 grid size-8 place-items-center rounded-full border-4 border-surface', s.state === 'todo' ? 'bg-line text-ink-3' : 'bg-brand text-white', s.state === 'current' && 'outline-2 outline-brand/35')}><Icon size={13} strokeWidth={2.6} /></span>
            <span className={cx('mt-0.5 w-full truncate px-1 text-xs font-semibold', s.state === 'todo' && 'text-ink-2')}>{s.label}</span>
            <span className="w-full truncate px-1 text-[11px] text-ink-3 tabular-nums">{s.note}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function ListRow({ title, subtitle, body, badge, trailing, selected, onClick }: { title: string; subtitle: string; body: ReactNode; badge: ReactNode; trailing?: ReactNode; selected?: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={selected}
      className={cx('grid w-full grid-cols-[70px_1fr_auto_52px_14px] items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors', focus, selected ? 'bg-brand-soft' : 'hover:bg-sunken')}>
      <span className="min-w-0"><span className="block truncate text-xs font-bold">{title}</span><span className="block truncate text-[11px] text-ink-3">{subtitle}</span></span>
      <span className="truncate text-xs text-ink-2">{body}</span>{badge}
      <span className="text-right text-[11px] text-ink-2 tabular-nums">{trailing}</span><ChevronRight size={14} className="text-ink-3" />
    </button>
  );
}

export function Field({ label, error, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-e` : undefined} {...props} className={cx('h-11 w-full rounded-lg border border-line bg-surface px-3 text-[15px]', focus)} />
      {error && <p id={`${id}-e`} className="mt-1 text-sm text-bad">{error}</p>}
    </div>
  );
}
export function Avatar({ name }: { name: string }) {
  return <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-xs font-bold text-white">{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>;
}
