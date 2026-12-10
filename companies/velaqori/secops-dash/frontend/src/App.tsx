import { DirectionAwareTabs } from './components/ui/direction-aware-tabs';
import { OverviewPage } from './pages/Overview';
import { FindingsPage } from './pages/Findings';
import { HistoryPage } from './pages/History';
import { SettingsPage } from './pages/Settings';

export function App() {
  return (
    <div className="mx-auto max-w-6xl p-4">
      <header className="mb-4"><h1 className="text-xl font-semibold">SecOps Dash</h1><p className="text-sm text-slate-400">Security automation dashboard — checks run only when you start them; a failed check is never shown as clean.</p></header>
      <main>
        <DirectionAwareTabs tabs={[
          { id: 0, label: 'Overview', content: <OverviewPage /> },
          { id: 1, label: 'Findings', content: <FindingsPage /> },
          { id: 2, label: 'History', content: <HistoryPage /> },
          { id: 3, label: 'Settings', content: <SettingsPage /> },
        ]} />
      </main>
    </div>
  );
}
