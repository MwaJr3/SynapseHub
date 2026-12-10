import { useCallback, useEffect, useState } from 'react';
import { api, type Overview } from '../api';
import { Card, ErrorBanner, StatusBadge, fmt, SeverityPill } from '../ui';
import { NumberTicker } from '../components/ui/number-ticker';
import { TextureButton } from '../components/ui/texture-button';
import { SEVERITIES } from '../status';
import { cn } from '../lib/cn';

const VERDICT_TONE = {
  no_data: 'border-slate-700 bg-slate-900', incomplete: 'border-orange-700 bg-orange-950/60',
  findings: 'border-amber-700 bg-amber-950/60', clean: 'border-emerald-700 bg-emerald-950/60',
} as const;

export function OverviewPage() {
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(() => api.overview().then(setData).catch((e: Error) => setError(e.message)), []);
  useEffect(() => { void load(); }, [load]);

  async function run(module: string) {
    setBusy(module); setError('');
    try {
      const { run_id } = await api.startRun(module);
      for (let i = 0; i < 60; i++) {           // poll until the run leaves "running"
        await new Promise((r) => setTimeout(r, 1000));
        const r = await api.run(run_id);
        if (r.status !== 'running') break;
      }
      await load();
    } catch (e) { setError((e as Error).message); } finally { setBusy(null); }
  }

  if (!data) return error ? <ErrorBanner message={error} /> : <p className="text-slate-400">Loading…</p>;
  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error} />}
      <div className={cn('rounded-xl border p-4', VERDICT_TONE[data.verdict.state])} role="status">
        <p className="font-semibold">{data.verdict.text}</p>
        <p className="mt-1 text-xs text-slate-400">{data.note}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <Card className="col-span-2 lg:col-span-1"><p className="text-xs text-slate-400">Open findings</p><p className="text-3xl font-bold"><NumberTicker value={data.open_findings} /></p></Card>
        {SEVERITIES.map((s) => (
          <Card key={s}><p className="text-xs text-slate-400"><SeverityPill severity={s} /></p><p className="mt-1 text-2xl font-bold"><NumberTicker value={data.by_severity[s] ?? 0} /></p></Card>
        ))}
      </div>

      {data.warnings.length > 0 && (
        <Card title="Failed checks and operational warnings">
          <ul className="space-y-2">
            {data.warnings.map((w) => (
              <li key={w.run_id} className="flex flex-wrap items-center gap-2 text-sm"><StatusBadge status={w.status} /><strong>{w.module}</strong><span className="text-slate-400">{w.message}</span><span className="text-xs text-slate-500">{fmt(w.at)}</span></li>
            ))}
          </ul>
        </Card>
      )}

      <Card title="Security checks — runs start only when you press Run">
        <ul className="grid gap-3 md:grid-cols-2">
          {data.modules.map((m) => (
            <li key={m.id} className="rounded-lg border border-slate-800 p-3">
              <div className="flex items-start justify-between gap-2">
                <div><p className="font-medium">{m.name}</p><p className="text-xs text-slate-400">{m.description}</p></div>
                {m.last_run ? <StatusBadge status={m.last_run.status} /> : <span className="text-xs text-slate-500">never run</span>}
              </div>
              <p className="mt-2 text-xs text-slate-400">Scope: {m.scope || <em>not configured</em>} · {m.enabled ? 'enabled' : 'disabled'}</p>
              {m.last_run && <p className="text-xs text-slate-500">Last result {fmt(m.last_run.finished_at)}{m.last_run.message ? ` — ${m.last_run.message}` : ''}</p>}
              <TextureButton variant="primary" className="mt-3" disabled={busy !== null || !m.available} onClick={() => void run(m.id)}>
                {busy === m.id ? 'Running…' : 'Run check'}
              </TextureButton>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Recent runs (trend)">
        {data.trend.length === 0 ? <p className="text-sm text-slate-400">No runs yet.</p> : (
          <ol className="flex flex-wrap gap-1.5" aria-label="Run history, oldest first">
            {data.trend.map((t) => (<li key={t.id} title={`${t.module}: ${t.n} finding(s) at ${fmt(t.finished_at)}`}><StatusBadge status={t.status} /></li>))}
          </ol>
        )}
      </Card>
    </div>
  );
}
