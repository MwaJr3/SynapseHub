import type { RunStatus } from './api';

/** Label + colour for every run status. Only `clean` is ever green: failure is never shown as safe. */
export const STATUS_META: Record<RunStatus, { label: string; tone: string; meaning: string }> = {
  clean: { label: 'Clean', tone: 'border-emerald-700 bg-emerald-950 text-emerald-300', meaning: 'Completed successfully with no findings.' },
  findings: { label: 'Findings', tone: 'border-amber-700 bg-amber-950 text-amber-300', meaning: 'Completed successfully; findings need review.' },
  partial: { label: 'Partial', tone: 'border-orange-700 bg-orange-950 text-orange-300', meaning: 'Completed with incomplete coverage — not a clean result.' },
  failed: { label: 'Failed', tone: 'border-rose-700 bg-rose-950 text-rose-300', meaning: 'The check crashed or timed out — NOT a clean result.' },
  cancelled: { label: 'Cancelled', tone: 'border-slate-600 bg-slate-800 text-slate-300', meaning: 'Stopped before completion.' },
  unavailable: { label: 'Unavailable', tone: 'border-rose-700 bg-rose-950 text-rose-300', meaning: 'The module is not installed.' },
  skipped: { label: 'Skipped', tone: 'border-slate-600 bg-slate-800 text-slate-300', meaning: 'Not run: disabled, unconfigured or scope not authorised.' },
  running: { label: 'Running', tone: 'border-sky-700 bg-sky-950 text-sky-300', meaning: 'In progress.' },
};

export const SEVERITY_TONE: Record<string, string> = {
  critical: 'bg-rose-900 text-rose-200', high: 'bg-orange-900 text-orange-200', medium: 'bg-amber-900 text-amber-200',
  low: 'bg-sky-900 text-sky-200', info: 'bg-slate-700 text-slate-200',
};
export const SEVERITIES = ['critical', 'high', 'medium', 'low', 'info'] as const;
