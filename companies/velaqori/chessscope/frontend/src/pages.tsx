import { EnginePanel } from './EnginePanel';
import { GameViewer } from './board/GameViewer';
import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, type Analysis, type GameRow, type User , Mistake, TrainingPlan, openingsApi, type GameOpening } from './api';
import { classificationTone, formatEval, materialLabel } from './utils';
import { NumberTicker } from './components/ui/number-ticker';
import { TextureButton } from './components/ui/texture-button';
import { motion, useReducedMotion } from 'motion/react';
import { downloadText, toCsv } from './export';
import { Badge, Card, ConfirmButton, EmptyState, ErrorBanner, Loading, StatCard } from './ui';

function LichessCard({ onDone }: { onDone: () => void }) {
  const [user, setUser] = useState('');
  const [n, setN] = useState(10);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <Card title="Import from Lichess">
      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setMsg('');
          try {
            const r = await api.importLichess(user.trim(), n);
            setMsg(`Imported ${r.added} game(s); ${r.skipped_duplicates} duplicate(s) skipped.`);
            onDone();
          } catch (err) {
            setMsg(err instanceof ApiError ? err.message : 'Import failed.');
          } finally {
            setBusy(false);
          }
        }}
      >
        <label className="text-xs text-slate-400">Lichess username
          <input className="input mt-1" value={user} onChange={(e) => setUser(e.target.value)} maxLength={30} />
        </label>
        <label className="text-xs text-slate-400">Games (max 20)
          <input className="input mt-1 w-24" type="number" min={1} max={20} value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>
        <TextureButton variant="primary" type="submit" disabled={busy || user.trim().length < 2}>{busy ? 'Importing...' : 'Import public games'}</TextureButton>
      </form>
      <p className="mt-2 text-xs text-slate-400">Only the username is sent to lichess.org, once, when you press the button. No token or password is requested or stored.</p>
      <p role="status" className="mt-1 text-sm text-slate-200">{msg}</p>
    </Card>
  );
}

export function GamesPage() {
  const [games, setGames] = useState<GameRow[] | null>(null);
  const [pgn, setPgn] = useState('');
  const [error, setError] = useState('');
  const [openId, setOpenId] = useState<number | null>(null);
  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [openPgn, setOpenPgn] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '');
  useEffect(() => {
    const url = new URL(window.location.href);
    if (q) url.searchParams.set('q', q);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  }, [q]);
  const shown = (games ?? []).filter((g) => `${g.white} ${g.black} ${g.result}`.toLowerCase().includes(q.trim().toLowerCase()));

  const reload = useCallback(() => {
    api
      .games()
      .then(setGames)
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'Loading failed.'));
  }, []);
  useEffect(() => reload(), [reload]);

  const openAnalysis = async (id: number) => {
    setError('');
    setAnalysis(null);
    setOpenId(id);
    setBusy(true);
    try {
      const detail = await api.game(id);
      setOpenPgn(detail.pgn_text);
      if (detail.analysis) {
        setAnalysis(detail.analysis);
      } else {
        setAnalysis(await api.analyze(id));
        reload();
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Analysis failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Games & analysis</h1>
      {error ? <ErrorBanner message={error} /> : null}
      <Card title="Import a PGN game">
        <form
          className="space-y-3"
          onSubmit={async (e) => {
            e.preventDefault();
            setError('');
            try {
              await api.importPgn(pgn);
              setPgn('');
              reload();
            } catch (err) {
              setError(err instanceof ApiError ? err.message : 'Import failed.');
            }
          }}
        >
          <textarea
            className="input h-40 font-mono text-xs"
            aria-label="PGN notation"
            placeholder={'[White "..."]\n[Black "..."]\n\n1. e4 e5 2. Nf3 ...'}
            value={pgn}
            onChange={(e) => setPgn(e.target.value)}
          />
          <TextureButton variant="primary" type="submit" disabled={!pgn.trim()} aria-describedby="import-game-hint">
            Import game
          </TextureButton>
          <p id="import-game-hint" className="text-xs text-slate-400">
            Paste a PGN to enable import. Analysis is local and nothing is uploaded.
          </p>
        </form>
      </Card>
      <LichessCard onDone={reload} />
      {!games ? (
        <Loading />
      ) : games.length === 0 ? (
        <EmptyState title="No games yet" hint="Import a PGN above to get started." />
      ) : (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <input className="input max-w-xs" aria-label="Filter games" placeholder="Filter by player or result" value={q} onChange={(e) => setQ(e.target.value)} />
            <span className="text-xs text-slate-400">{shown.length} of {games.length} games</span>
          </div>
          {shown.length === 0 ? <EmptyState title="No games match" hint="Clear the filter to see every imported game." /> : null}
          {shown.map((g) => (
            <div key={g.id} className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-medium">
                    {g.white} vs {g.black} · {g.result}
                  </div>
                  <div className="text-xs text-slate-400">
                    {g.analysed ? 'analysed' : 'not analysed yet'}
                    {g.created_at ? ` · imported ${new Date(g.created_at).toLocaleString()}` : ''}
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="btn-ghost" onClick={() => void openAnalysis(g.id)}>
                    {openId === g.id ? 'Hide analysis' : 'Analyse'}
                  </button>
                  <a className="btn-ghost" href={`/api/games/${g.id}/report.json`}>
                    Report
                  </a>
                  <ConfirmButton
                    label="Delete"
                    confirmMessage={`Delete game ${g.white} vs ${g.black}?`}
                    onConfirm={async () => {
                      await api.deleteGame(g.id);
                      setOpenId(null);
                      setAnalysis(null);
                      reload();
                    }}
                  />
                </div>
              </div>
              {openId === g.id ? (
                <div className="mt-4 space-y-3 border-t border-slate-800 pt-3">
                  {busy && !analysis ? <Loading /> : null}
                  {analysis ? <AnalysisView analysis={analysis} pgn={openPgn} gameId={g.id} /> : null}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function OpeningLink({ gameId }: { gameId: number }) {
  const [info, setInfo] = useState<GameOpening | null>(null);
  useEffect(() => {
    openingsApi.gameOpening(gameId).then(setInfo).catch(() => setInfo(null));
  }, [gameId]);
  if (!info) return null;
  if (!info.match) return <p className="text-xs text-slate-400">{info.note}</p>;
  const m = info.match;
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
      <strong className="text-slate-200">Opening:</strong> {m.opening.eco} {m.opening.name} (known line through ply {m.matched_plies}
      {m.left_book_at_ply ? `, you left it at ply ${m.left_book_at_ply}` : ''}).{' '}
      {info.linked_mistakes.length
        ? `Linked mistakes: ${info.linked_mistakes.map((x) => `${x.san} (${x.classification})`).join(', ')}.`
        : 'No engine-classified mistakes recorded near the end of the known line.'}{' '}
      <a className="text-sky-300 underline" href="#/openings">Drill this opening</a>
    </div>
  );
}

function AnalysisView({ analysis, pgn, gameId }: { analysis: Analysis; pgn: string; gameId: number }) {
  return (
    <div className="space-y-3">
      <OpeningLink gameId={gameId} />
      {pgn ? <GameViewer key={pgn} initialText={pgn} analysis={analysis} allowImport={false} /> : null}
      <div className="rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs text-slate-300">
        <strong className="text-slate-200">Engine status:</strong> {analysis.engine.message}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Plies" value={analysis.stats.plies} />
        <StatCard label="Captures" value={analysis.stats.captures} />
        <StatCard label="Checks" value={analysis.stats.checks} />
        <StatCard label="Material" value={materialLabel(analysis.stats.final_material_balance)} />
      </div>
      {Object.keys(analysis.flags_summary).length > 0 ? (
        <div className="rounded-lg border border-amber-800 bg-amber-950/50 px-3 py-2 text-xs text-amber-200">
          Heuristic flags: {Object.entries(analysis.flags_summary).map(([k, v]) => `${k} ×${v}`).join(' · ')} — these
          mark suspicious patterns for review; they are NOT proof that a move is a mistake.
        </div>
      ) : (
        <div className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-400">
          No heuristic flags triggered. Absence of flags is not proof that the game is mistake-free.
        </div>
      )}
      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="min-w-full">
          <thead className="bg-slate-900">
            <tr>
              <th scope="col" className="th">#</th>
              <th scope="col" className="th">Move</th>
              <th scope="col" className="th">Side</th>
              <th scope="col" className="th">Material after</th>
              <th scope="col" className="th">Eval</th>
              <th scope="col" className="th">Class</th>
              <th scope="col" className="th">Flags</th>
            </tr>
          </thead>
          <tbody>
            {analysis.moves.map((m) => (
              <tr key={m.ply} className="border-t border-slate-800">
                <td className="td">{m.ply}</td>
                <td className="td font-mono">
                  {m.san}
                  {m.is_mate ? ' #' : m.is_check ? ' +' : ''}
                </td>
                <td className="td">{m.side}</td>
                <td className="td">{materialLabel(m.material_after)}</td>
                <td className="td font-mono">{formatEval(m.engine_eval_cp)}</td>
                <td className="td">
                  {m.classification ? <Badge tone={classificationTone(m.classification)}>{m.classification}</Badge> : '—'}
                </td>
                <td className="td max-w-md text-xs text-amber-300">{m.flags.join('; ') || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn-ghost"
          onClick={() =>
            downloadText('moves.csv', toCsv(analysis.moves.map((m) => ({ ...m, flags: m.flags.join('; ') })) as unknown as Array<Record<string, unknown>>, ['ply', 'san', 'side', 'material_after', 'engine_eval_cp', 'classification', 'flags']))
          }
        >
          Download moves (CSV)
        </button>
        <span className="text-xs text-slate-400">Your analysis is yours: export it any time.</span>
      </div>
      <p className="text-xs text-slate-400">{analysis.disclaimer}</p>
    </div>
  );
}

export function InsightsPage() {
  const reduceMotion = useReducedMotion();
  const [data, setData] = useState<import('./api').Insights | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    api
      .insights()
      .then(setData)
      .catch((e: unknown) => setError(e instanceof ApiError ? e.message : 'Loading failed.'));
  }, []);
  if (error) return <ErrorBanner message={error} />;
  if (!data) return <Loading />;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Insights</h1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <motion.div
          key="Games"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : 0 }}
        >
          <StatCard label="Games" value={<NumberTicker value={data.games} />} />
        </motion.div>
        <motion.div
          key="White wins"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : 0.04 }}
        >
          <StatCard label="White wins" value={<NumberTicker value={data.results.white_wins} />} />
        </motion.div>
        <motion.div
          key="Black wins"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : 0.08 }}
        >
          <StatCard label="Black wins" value={<NumberTicker value={data.results.black_wins} />} />
        </motion.div>
        <motion.div
          key="Draws"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : 0.12 }}
        >
          <StatCard label="Draws" value={<NumberTicker value={data.results.draws} />} />
        </motion.div>
      </div>
      <Card title="Openings (from PGN labels)">
        {data.openings.length === 0 ? (
          <EmptyState title="No games" hint="Import games to see opening statistics." />
        ) : (
          <ul className="space-y-1">
            {data.openings.map(([name, count]) => (
              <li key={name} className="flex justify-between rounded-lg border border-slate-800 px-3 py-1.5 text-sm">
                <span>{name}</span>
                <span className="text-slate-400">×{count}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Engine status">
        <p className="text-sm text-slate-300">
          {data.engine_available
            ? 'A local UCI engine is available for this deployment.'
            : 'No local UCI engine is available — heuristic analysis only. Evaluations are not invented.'}
        </p>
        <p className="mt-2 text-xs text-slate-400">{data.disclaimer}</p>
      </Card>
    </div>
  );
}

export function SettingsPage({ user }: { user: User }) {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Settings</h1>
      <Card title="Account">
        <p className="text-sm text-slate-300">
          {user.display_name} · <span className="text-slate-400">{user.email}</span>
        </p>
      </Card>
      <Card title="Engine">
        <EnginePanel />
      </Card>
      <Card title="Analysis honesty rules">
        <ul className="list-inside list-disc space-y-1 text-sm text-slate-300">
          <li>Heuristic flags mark suspicious patterns for review — NOT proof that a move is a mistake.</li>
          <li>Engine evaluations are shown only when a server UCI engine or the in-browser WASM engine actually runs, and are labelled with their source; otherwise the app says so and invents nothing.</li>
          <li>Analysis runs on the PGN you import; the app does not claim to know what happened outside the moves supplied.</li>
          <li>Demo games are simulated.</li>
        </ul>
      </Card>
    </div>
  );
}


export function TrainingPage() {
  const [plan, setPlan] = useState<TrainingPlan | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.trainingPlan(), api.trainingMistakes()])
      .then(([p, m]) => {
        setPlan(p);
        setMistakes(m.mistakes);
      })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading />;
  const progress = (plan?.progress ?? {}) as Record<string, unknown>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold text-slate-100">Training &amp; improvement</h1>
        <p className="text-sm text-slate-400">
          Every inaccuracy, mistake and blunder recorded from your engine-analysed games, with concrete
          suggestions for where to improve.
        </p>
      </div>
      {error ? <ErrorBanner message={error} /> : null}
      {plan ? (
        <>
          <div className="card">
            <h2 className="mb-2 font-medium text-emerald-300">Where to focus next</h2>
            {plan.focusAreas.length === 0 ? (
              <p className="text-sm text-slate-400">
                No recorded mistakes yet — analyse a game with the engine to build your improvement plan.
              </p>
            ) : (
              <div className="space-y-3">
                {plan.focusAreas.map((f) => (
                  <div key={f.category} className="rounded-lg border border-slate-800 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium text-slate-100">{f.title}</div>
                      <div className="text-xs text-slate-400">
                        {f.count} recorded · {f.phases.join(', ')}
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-slate-400">{f.advice}</p>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-3 text-xs text-slate-400">{plan.note}</p>
          </div>
          <div className="card">
            <h2 className="mb-2 font-medium text-emerald-300">Recorded pattern summary</h2>
            <div className="flex flex-wrap gap-2 text-xs">
              {Object.entries(plan.byClassification).map(([k, v]) => (
                <span key={k} className="rounded bg-slate-800 px-2 py-1 text-slate-300">
                  {k}: {String(v)}
                </span>
              ))}
              {Object.entries(plan.byCategory).map(([k, v]) => (
                <span key={k} className="rounded bg-slate-800 px-2 py-1 text-slate-300">
                  {k}: {String(v)}
                </span>
              ))}
            </div>
            {typeof progress.direction === 'string' ? (
              <p className="mt-2 text-xs text-slate-400">
                Blunders in earlier vs later analysed games: {String(progress.early_blunders)} →{' '}
                {String(progress.recent_blunders)} ({progress.direction}). {String(progress.note ?? '')}
              </p>
            ) : (
              <p className="mt-2 text-xs text-slate-400">{String(progress.note ?? '')}</p>
            )}
          </div>
        </>
      ) : null}
      <div className="card">
        <h2 className="mb-2 font-medium text-emerald-300">Mistake journal</h2>
        {mistakes.length === 0 ? (
          <p className="text-sm text-slate-400">Nothing recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs text-slate-400">
                  <th scope="col" className="py-2 pr-3">Game</th>
                  <th scope="col" className="pr-3">Ply</th>
                  <th scope="col" className="pr-3">Move</th>
                  <th scope="col" className="pr-3">Classification</th>
                  <th scope="col" className="pr-3">Eval drop</th>
                  <th scope="col" className="pr-3">Phase</th>
                  <th scope="col" className="pr-3">Theme</th>
                </tr>
              </thead>
              <tbody>
                {mistakes.map((m) => (
                  <tr key={m.id} className="border-b border-slate-800/60 text-slate-300">
                    <td className="py-2 pr-3 text-xs text-slate-400 max-w-xs truncate" title={m.pgnText}>
                      #{m.gameId}
                    </td>
                    <td className="pr-3">{m.ply}</td>
                    <td className="pr-3 font-medium">{m.san}</td>
                    <td className="pr-3">{m.classification}</td>
                    <td className="pr-3">{m.evalDropCp} cp</td>
                    <td className="pr-3">{m.phase}</td>
                    <td className="pr-3">{m.category}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export function BoardPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Board</h1>
      <Card>
        <GameViewer />
      </Card>
    </div>
  );
}
