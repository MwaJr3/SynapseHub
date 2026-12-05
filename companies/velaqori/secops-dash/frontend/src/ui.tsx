import type { ReactNode } from 'react';
import type { RunStatus } from './api';
import { SEVERITY_TONE, STATUS_META } from './status';
import { cn } from './lib/cn';

export function StatusBadge({ status }: { status: RunStatus }) {
  const m = STATUS_META[status];
  return <span title={m.meaning} className={cn('inline-block rounded-full border px-2 py-0.5 text-xs font-medium', m.tone)}>{m.label}</span>;
}

export function SeverityPill({ severity }: { severity: string }) {
  return <span className={cn('inline-block rounded px-2 py-0.5 text-xs font-semibold uppercase', SEVERITY_TONE[severity] ?? SEVERITY_TONE.info)}>{severity}</span>;
}

export function Card({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return <section className={cn('card', className)}>{title && <h2 className="mb-3 text-sm font-semibold text-slate-300">{title}</h2>}{children}</section>;
}

export function ErrorBanner({ message }: { message: string }) {
  return <p role="alert" className="rounded-lg border border-rose-800 bg-rose-950 px-3 py-2 text-sm text-rose-200">{message}</p>;
}

export function Empty({ title, hint }: { title: string; hint: string }) {
  return <div className="rounded-lg border border-dashed border-slate-700 p-6 text-center"><p className="font-medium">{title}</p><p className="mt-1 text-sm text-slate-400">{hint}</p></div>;
}

export const fmt = (iso: string) => (iso ? iso.slice(0, 19).replace('T', ' ') + ' UTC' : '—');
