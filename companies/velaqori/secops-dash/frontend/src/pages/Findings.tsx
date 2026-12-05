import { useCallback, useEffect, useState } from 'react';
import { api, type Finding } from '../api';
import { Card, Empty, ErrorBanner, SeverityPill, fmt } from '../ui';
import { SEVERITIES } from '../status';

const STATES = ['open', 'acknowledged', 'in_progress', 'resolved', 'accepted_risk'];

export function FindingsPage() {
  const [items, setItems] = useState<Finding[] | null>(null);
  const [q, setQ] = useState('');
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [selected, setSelected] = useState<Finding | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (severity) p.set('severity', severity);
    if (status) p.set('status', status);
    api.findings(p).then(setItems).catch((e: Error) => setError(e.message));
  }, [q, severity, status]);
  useEffect(() => { load(); }, [load]);

  async function update(f: Finding, next: string) {
    try { await api.setState(f.fingerprint, next, note); setSelected({ ...f, status: next, note }); load(); } catch (e) { setError((e as Error).message); }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="space-y-3">
        {error && <ErrorBanner message={error} />}
        <div className="flex flex-wrap gap-2">
          <input className="input flex-1" aria-label="Search findings" placeholder="Search title or location" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input" aria-label="Severity" value={severity} onChange={(e) => setSeverity(e.target.value)}><option value="">All severities</option>{SEVERITIES.map((s) => <option key={s}>{s}</option>)}</select>
          <select className="input" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All states</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>
        </div>
        {items === null ? <p className="text-slate-400">Loading…</p> : items.length === 0 ? (
          <Empty title="No open findings" hint="This lists findings from the latest completed run of each module. An empty list is not proof of safety — check module statuses on the Overview." />
        ) : (
          <ul className="space-y-2">
            {items.map((f) => (
              <li key={f.fingerprint}>
                <button className="card w-full text-left hover:border-slate-600" aria-pressed={selected?.fingerprint === f.fingerprint} onClick={() => { setSelected(f); setNote(f.note ?? ''); }}>
                  <span className="flex items-center gap-2"><SeverityPill severity={f.severity} /><span className="font-medium">{f.title}</span></span>
                  <span className="mt-1 block text-xs text-slate-400">{f.tool} · {f.location} · {f.status ?? 'open'} · seen {f.seen_count ?? 1}×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <Card title="Finding details">
        {!selected ? <p className="text-sm text-slate-400">Select a finding to inspect evidence and guidance.</p> : (
          <div className="space-y-3 text-sm">
            <p className="font-medium">{selected.title} <SeverityPill severity={selected.severity} /></p>
            <dl className="space-y-2 text-slate-300">
              <div><dt className="text-xs text-slate-500">Rule</dt><dd>{selected.tool} / {selected.rule_id}</dd></div>
              <div><dt className="text-xs text-slate-500">Location</dt><dd className="break-all">{selected.location}</dd></div>
              <div><dt className="text-xs text-slate-500">Evidence (redacted at source)</dt><dd className="break-all font-mono text-xs">{selected.evidence || '—'}</dd></div>
              <div><dt className="text-xs text-slate-500">Remediation</dt><dd>{selected.remediation || '—'}</dd></div>
              <div><dt className="text-xs text-slate-500">First / last seen</dt><dd>{fmt(selected.first_seen ?? '')} → {fmt(selected.last_seen ?? '')}</dd></div>
            </dl>
            <label className="block text-xs text-slate-400">Note<textarea className="input mt-1 w-full" rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></label>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Set status">
              {STATES.map((s) => <button key={s} className={selected.status === s ? 'btn-primary' : 'btn'} aria-pressed={selected.status === s} onClick={() => void update(selected, s)}>{s.replace('_', ' ')}</button>)}
            </div>
            <p className="text-xs text-slate-500">Findings are review signals, not proof.</p>
          </div>
        )}
      </Card>
    </div>
  );
}
