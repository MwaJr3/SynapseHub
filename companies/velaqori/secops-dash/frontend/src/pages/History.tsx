import { useEffect, useState } from 'react';
import { api, type Finding, type Run } from '../api';
import { Card, Empty, ErrorBanner, StatusBadge, fmt } from '../ui';

export function HistoryPage() {
  const [runs, setRuns] = useState<Run[] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [diff, setDiff] = useState<{ new: Finding[]; resolved: Finding[]; unchanged: Finding[] } | null>(null);
  const [error, setError] = useState('');
  useEffect(() => { api.runs().then(setRuns).catch((e: Error) => setError(e.message)); }, []);

  function toggle(id: string) {
    setDiff(null);
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p.slice(-1), id]));
  }
  async function compare() {
    const [a, b] = picked;
    if (!a || !b) return;
    try { setDiff(await api.compare(a, b)); } catch (e) { setError((e as Error).message); }
  }

  if (!runs) return error ? <ErrorBanner message={error} /> : <p className="text-slate-400">Loading…</p>;
  if (runs.length === 0) return <Empty title="No runs yet" hint="Run a check from the Overview to start building history." />;
  const ordered = [...picked].sort((x, y) => runs.findIndex((r) => r.id === y) - runs.findIndex((r) => r.id === x)); // oldest first
  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error} />}
      <Card title="Runs — select two to compare (older run first)">
        <table className="w-full text-left text-sm">
          <thead><tr className="text-xs text-slate-400"><th scope="col" className="p-1">Pick</th><th scope="col">Module</th><th scope="col">Status</th><th scope="col">Findings</th><th scope="col">Finished</th><th scope="col">Report</th></tr></thead>
          <tbody>
            {runs.map((r) => (
              <tr key={r.id} className="border-t border-slate-800">
                <td className="p-1"><input type="checkbox" aria-label={`Select run ${r.id}`} checked={picked.includes(r.id)} onChange={() => toggle(r.id)} /></td>
                <td>{r.module}</td><td><StatusBadge status={r.status} /></td><td>{r.finding_count}</td><td className="text-xs">{fmt(r.finished_at)}</td>
                <td className="space-x-2 text-xs"><a className="text-sky-400 underline" href={api.reportUrl(r.id, 'html')} target="_blank" rel="noreferrer">HTML</a><a className="text-sky-400 underline" href={api.reportUrl(r.id, 'json')} target="_blank" rel="noreferrer">JSON</a></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="btn-primary mt-3" disabled={picked.length !== 2} onClick={() => { setPicked(ordered); void compare(); }}>Compare selected</button>
      </Card>
      {diff && (
        <Card title="Comparison">
          <div className="grid gap-3 md:grid-cols-3 text-sm">
            {([['New', diff.new], ['Resolved', diff.resolved], ['Unchanged', diff.unchanged]] as const).map(([label, list]) => (
              <div key={label}><p className="font-medium">{label} ({list.length})</p><ul className="mt-1 space-y-1 text-xs text-slate-300">{list.map((f) => <li key={f.fingerprint}>{f.title} — {f.location}</li>)}</ul></div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
