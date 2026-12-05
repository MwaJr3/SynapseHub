export type RunStatus = 'clean' | 'findings' | 'partial' | 'failed' | 'cancelled' | 'unavailable' | 'skipped' | 'running';
export type Run = { id: string; module: string; status: RunStatus; message: string; scope: string; started_at: string; finished_at: string; finding_count: number };
export type Module = { id: string; name: string; description: string; scope_kind: string; available: boolean; enabled: boolean; scope: string; last_run: Run | null; never_run: boolean };
export type Finding = {
  fingerprint: string; tool: string; rule_id: string; severity: string; title: string; location: string; evidence: string;
  remediation: string; status?: string; note?: string; first_seen?: string; last_seen?: string; seen_count?: number; source_ref?: unknown;
};
export type Overview = {
  modules: Module[]; open_findings: number; by_severity: Record<string, number>; note: string;
  warnings: { module: string; status: RunStatus; message: string; run_id: string; at: string }[];
  trend: { id: string; module: string; status: RunStatus; finished_at: string; n: number }[];
  verdict: { state: 'no_data' | 'incomplete' | 'findings' | 'clean'; text: string };
};
export type Config = {
  enabled_modules: string[]; allowed_roots: string[]; excluded_paths: string[]; module_scopes: Record<string, { path: string }>;
  timeout_seconds: number; retention_runs: number; report_dir: string;
};

const BASE = '/api/capstone';
const MUTATE = { 'Content-Type': 'application/json', 'X-Requested-With': 'secops-dash' };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(BASE + path, init);
  if (!res.ok) {
    let detail = res.statusText;
    try { detail = ((await res.json()) as { detail?: string }).detail ?? detail; } catch { /* keep statusText */ }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export const api = {
  overview: () => request<Overview>('/overview'),
  config: () => request<Config>('/config'),
  saveConfig: (patch: Partial<Config>) => request<Config>('/config', { method: 'PUT', headers: MUTATE, body: JSON.stringify(patch) }),
  startRun: (module: string) => request<{ run_id: string }>('/runs', { method: 'POST', headers: MUTATE, body: JSON.stringify({ module }) }),
  cancelRun: (id: string) => request<unknown>(`/runs/${id}/cancel`, { method: 'POST', headers: MUTATE }),
  runs: () => request<Run[]>('/runs'),
  run: (id: string) => request<Run & { findings: Finding[] }>(`/runs/${id}`),
  compare: (a: string, b: string) => request<{ new: Finding[]; resolved: Finding[]; unchanged: Finding[] }>(`/runs/${a}/compare/${b}`),
  findings: (q: URLSearchParams) => request<Finding[]>(`/findings?${q.toString()}`),
  setState: (fp: string, status: string, note: string) =>
    request<unknown>(`/findings/${fp}/state`, { method: 'PUT', headers: MUTATE, body: JSON.stringify({ status, note }) }),
  reportUrl: (id: string, kind: 'json' | 'html') => `${BASE}/runs/${id}/report.${kind}`,
};
