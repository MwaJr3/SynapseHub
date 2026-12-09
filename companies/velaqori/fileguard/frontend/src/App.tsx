import { useCallback, useEffect, useState } from 'react';
import { api, type User } from './api';
import { BorderBeam } from './components/ui/border-beam';
import { TextureButton } from './components/ui/texture-button';
import { ErrorBanner, Field, Loading } from './ui';
import {
  BaselinesPage,
  FilesPage,
  FindingsPage,
  OverviewPage,
  ReportsPage,
  ScansPage,
  SettingsPage,
  WorkspacesPage,
} from './pages';

type Route = 'overview' | 'workspaces' | 'files' | 'baselines' | 'scans' | 'findings' | 'reports' | 'settings';

const NAV: { id: Route; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'workspaces', label: 'Workspaces' },
  { id: 'files', label: 'Registered Files' },
  { id: 'baselines', label: 'Baselines' },
  { id: 'scans', label: 'Scan History' },
  { id: 'findings', label: 'Integrity Findings' },
  { id: 'reports', label: 'Reports' },
  { id: 'settings', label: 'Settings' },
];

function useHashRoute(): [Route, (route: Route) => void] {
  const read = (): Route => {
    const hash = window.location.hash.replace('#/', '') as Route;
    return NAV.some((n) => n.id === hash) ? hash : 'overview';
  };
  const [route, setRoute] = useState<Route>(read);
  useEffect(() => {
    const onHash = () => setRoute(read());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const navigate = useCallback((next: Route) => {
    window.location.hash = `#/${next}`;
    setRoute(next);
  }, []);
  return [route, navigate];
}

function AuthScreen({ onSignedIn }: { onSignedIn: (user: User) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const user =
        mode === 'login' ? await api.login(email, password) : await api.register(email, password, displayName);
      onSignedIn(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form onSubmit={submit} className="card relative w-full max-w-sm space-y-4 overflow-hidden">
        <BorderBeam size={150} duration={9} />
        <div>
          <h1 className="text-xl font-semibold text-emerald-300">FileGuard</h1>
          <p className="mt-1 text-sm text-slate-400">File Integrity Monitoring — sign in to your workspace.</p>
        </div>
        {error ? <ErrorBanner message={error} /> : null}
        <Field label="Email">
          <input className="input" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password (min 8 characters)">
          <input
            className="input"
            type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {mode === 'register' ? (
          <Field label="Display name">
            <input className="input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </Field>
        ) : null}
        <TextureButton variant="primary" type="submit" className="w-full" disabled={busy}>
          {busy ? 'Working…' : mode === 'login' ? 'Sign in' : 'Create account'}
        </TextureButton>
        <button
          type="button"
          className="btn-ghost w-full justify-center"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
        >
          {mode === 'login' ? 'Need an account? Register' : 'Have an account? Sign in'}
        </button>
      </form>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);
  const [route, navigate] = useHashRoute();

  useEffect(() => {
    api
      .me()
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loading />
      </div>
    );
  }
  if (!user) return <AuthScreen onSignedIn={setUser} />;

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="border-b border-slate-800 bg-slate-900/60 p-4 md:w-56 md:border-b-0 md:border-r">
        <div className="mb-4 px-2">
          <div className="text-lg font-semibold text-emerald-300">FileGuard</div>
          <div className="text-xs text-slate-400">Integrity Monitoring</div>
        </div>
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {NAV.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              aria-current={route === item.id ? 'page' : undefined}
              className={`rounded-lg px-3 py-2 text-left text-sm whitespace-nowrap ${
                route === item.id ? 'bg-emerald-950 text-emerald-200' : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <div className="mt-6 border-t border-slate-800 pt-4 text-xs text-slate-400">
          <div className="truncate px-2">{user.display_name}</div>
          <button
            className="btn-ghost mt-2 w-full justify-center"
            onClick={async () => {
              await api.logout();
              setUser(null);
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 space-y-4 p-4 md:p-6">
        {route === 'overview' ? <OverviewPage /> : null}
        {route === 'workspaces' ? <WorkspacesPage /> : null}
        {route === 'files' ? <FilesPage /> : null}
        {route === 'baselines' ? <BaselinesPage /> : null}
        {route === 'scans' ? <ScansPage /> : null}
        {route === 'findings' ? <FindingsPage /> : null}
        {route === 'reports' ? <ReportsPage /> : null}
        {route === 'settings' ? <SettingsPage user={user} /> : null}
      </main>
    </div>
  );
}
