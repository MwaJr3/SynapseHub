import { useState } from 'react';
import { DirectionAwareTabs } from './components/ui/direction-aware-tabs';
import { OverviewPage } from './pages/Overview';
import { FindingsPage } from './pages/Findings';
import { HistoryPage } from './pages/History';
import { SettingsPage } from './pages/Settings';

export function App() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="mx-auto max-w-6xl p-4">
      <header className="mb-4"><h1 className="text-xl font-semibold">SecOps Dash</h1><p className="text-sm text-slate-400">Security automation dashboard — checks run only when you start them; a failed check is never shown as clean.</p></header>
      <main>
        <DirectionAwareTabs active={tab} onChange={setTab} tabs={[
          { id: 'overview', label: 'Overview', content: <OverviewPage /> },
          { id: 'findings', label: 'Findings', content: <FindingsPage /> },
          { id: 'history', label: 'History', content: <HistoryPage /> },
          { id: 'settings', label: 'Settings', content: <SettingsPage /> },
        ]} />
      </main>
    </div>
  );
}
