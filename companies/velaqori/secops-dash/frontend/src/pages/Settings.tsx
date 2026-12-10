import { useEffect, useState } from 'react';
import { TextureButton } from '../components/ui/texture-button';
import { api, type Config } from '../api';
import { Card, ErrorBanner } from '../ui';

const MODULES = ['secretscan', 'loginsense', 'hostwatch', 'headercheck'];
const lines = (v: string) => v.split('\n').map((s) => s.trim()).filter(Boolean);

export function SettingsPage() {
  const [cfg, setCfg] = useState<Config | null>(null);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  useEffect(() => { api.config().then(setCfg).catch((e: Error) => setError(e.message)); }, []);
  if (!cfg) return error ? <ErrorBanner message={error} /> : <p className="text-slate-400">Loading…</p>;

  const toggle = (id: string) => setCfg({ ...cfg, enabled_modules: cfg.enabled_modules.includes(id) ? cfg.enabled_modules.filter((m) => m !== id) : [...cfg.enabled_modules, id] });
  const setScope = (id: string, path: string) => setCfg({ ...cfg, module_scopes: { ...cfg.module_scopes, [id]: { path } } });
  async function save() {
    setError(''); setSaved(false);
    try { setCfg(await api.saveConfig(cfg!)); setSaved(true); } catch (e) { setError((e as Error).message); }
  }
  return (
    <div className="space-y-4">
      {error && <ErrorBanner message={error} />}
      <Card title="Authorised scope">
        <p className="mb-2 text-xs text-slate-400">A module can only read paths under these roots. Nothing is enabled or authorised by default.</p>
        <label className="block text-sm">Allowed roots (one per line)<textarea className="input mt-1 w-full font-mono" rows={3} value={cfg.allowed_roots.join('\n')} onChange={(e) => setCfg({ ...cfg, allowed_roots: lines(e.target.value) })} /></label>
        <label className="mt-3 block text-sm">Excluded paths (one per line)<textarea className="input mt-1 w-full font-mono" rows={2} value={cfg.excluded_paths.join('\n')} onChange={(e) => setCfg({ ...cfg, excluded_paths: lines(e.target.value) })} /></label>
      </Card>
      <Card title="Modules">
        <ul className="space-y-3">
          {MODULES.map((id) => (
            <li key={id} className="grid gap-2 md:grid-cols-[10rem_auto_1fr] md:items-center">
              <span className="font-medium">{id}</span>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cfg.enabled_modules.includes(id)} onChange={() => toggle(id)} />Enabled</label>
              <input className="input font-mono" aria-label={`${id} scope path`} placeholder="Scope path (file or directory)" value={cfg.module_scopes[id]?.path ?? ''} onChange={(e) => setScope(id, e.target.value)} />
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Limits">
        <div className="flex flex-wrap gap-4 text-sm">
          <label>Timeout (s)<input className="input ml-2 w-24" type="number" min={1} value={cfg.timeout_seconds} onChange={(e) => setCfg({ ...cfg, timeout_seconds: Number(e.target.value) })} /></label>
          <label>Keep runs<input className="input ml-2 w-24" type="number" min={1} value={cfg.retention_runs} onChange={(e) => setCfg({ ...cfg, retention_runs: Number(e.target.value) })} /></label>
        </div>
        <p className="mt-2 text-xs text-slate-500">External integrations and scheduling are disabled and not implemented without explicit configuration.</p>
      </Card>
      <TextureButton variant="primary" onClick={() => void save()}>Save configuration</TextureButton>
      {saved && <span role="status" className="ml-3 text-sm text-emerald-300">Saved.</span>}
    </div>
  );
}
