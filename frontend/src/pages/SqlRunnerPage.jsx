import { motion } from 'framer-motion';
import { AlertTriangle, History, Play, TerminalSquare } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import DataTable from '../components/ui/DataTable.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import SectionShell from '../components/ui/SectionShell.jsx';
import SqlPanel from '../components/ui/SqlPanel.jsx';
import { apiRequest } from '../lib/api.js';
import { exampleQueries } from '../lib/constants.js';

const STORAGE_KEY = 'claimlens-sql-history';

function SqlRunnerPage() {
  const [query, setQuery] = useState(exampleQueries[0].query);
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);
  const [activeQuery, setActiveQuery] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [activePanel, setActivePanel] = useState('editor');

  useEffect(() => {
    const storedHistory = window.localStorage.getItem(STORAGE_KEY);
    if (storedHistory) {
      setHistory(JSON.parse(storedHistory));
    }
  }, []);

  const saveHistory = (nextHistory) => {
    setHistory(nextHistory);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextHistory));
  };

  const tableColumns = useMemo(() => {
    if (!result || result.mode !== 'select' || result.rows.length === 0) {
      return [];
    }

    return Object.keys(result.rows[0]).map((key) => ({
      key,
      label: key,
    }));
  }, [result]);

  const executeQuery = async (statement) => {
    setIsRunning(true);
    setErrorMessage('');

    try {
      const response = await apiRequest('/sql/execute', {
        method: 'POST',
        data: { query: statement },
      });

      setResult(response.data);
      setActiveQuery(response.sql);
      setActivePanel('result');
      const nextHistory = [{ query: statement, executedAt: new Date().toISOString() }, ...history].slice(0, 8);
      saveHistory(nextHistory);
      toast.success(response.message);
    } catch (error) {
      setResult(null);
      setActiveQuery([]);
      setErrorMessage(error.message);
      setActivePanel('result');
      toast.error(error.message);
    } finally {
      setIsRunning(false);
    }
  };

  const hasSelectRows = result?.mode === 'select';
  const editorHeightClass =
    activePanel === 'editor' ? 'min-h-[360px]' : result ? 'min-h-[240px]' : 'min-h-[300px]';
  const resultHeight = activePanel === 'result' || hasSelectRows ? 560 : 360;

  return (
    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="page-stack">
      <PageHeader
        eyebrow="SQL Runner"
        title="Query Console"
        description="Write one statement at a time, see the response immediately, and open the exact SQL trace only when you need it."
      />

      <section className="space-y-6">
        <motion.div layout onMouseEnter={() => setActivePanel('editor')}>
          <SectionShell
            eyebrow="Editor"
            title="Run a single Oracle statement"
            description="Use this page for SELECT, INSERT, UPDATE, or DELETE. The backend quietly blocks anything destructive or multi-step."
          >
            <div className="rounded-[14px] bg-white/56 p-5">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-white/85 text-slate-700">
                  <TerminalSquare className="h-4 w-4" />
                </div>
                <div>
                  <p className="section-kicker">One statement at a time</p>
                  <p className="mt-1 text-sm text-slate-600">Paste a query, run it, and let the workspace shift toward the active side.</p>
                </div>
              </div>

              <textarea
                className={`w-full rounded-[1.25rem] border border-slate-800 bg-[#101319] px-5 py-5 font-mono text-[1.02rem] font-semibold leading-8 text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition duration-150 ease-in-out focus:border-sky-400 focus:ring-4 focus:ring-sky-100 ${editorHeightClass}`}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="button" className="button-primary" onClick={() => executeQuery(query)} disabled={isRunning}>
                  <Play className="mr-2 h-4 w-4" />
                  {isRunning ? 'Running...' : 'Run query'}
                </button>
                <button
                  type="button"
                  className="button-secondary"
                  onClick={() => {
                    setQuery(exampleQueries[0].query);
                    setErrorMessage('');
                    setActivePanel('editor');
                  }}
                >
                  Reset
                </button>
              </div>

              <div className="mt-6 grid gap-3 md:grid-cols-3">
                {exampleQueries.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    className="rounded-[1.15rem] border border-slate-200 bg-slate-50/80 p-4 text-left transition hover:border-slate-300 hover:bg-white"
                    onClick={() => {
                      setQuery(item.query);
                      setActivePanel('editor');
                    }}
                  >
                    <p className="font-semibold text-slate-900">{item.label}</p>
                    <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-500">Load sample</p>
                  </button>
                ))}
              </div>
            </div>
          </SectionShell>
        </motion.div>

        <motion.div layout onMouseEnter={() => setActivePanel('result')}>
          <SectionShell eyebrow="Result" title="Output" surface="secondary">
            {!result ? (
              <div className="rounded-[12px] bg-white/68 px-5 py-16 text-center text-sm text-slate-500">
                Run a query to see rows or save feedback here.
              </div>
            ) : result.mode === 'select' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <span className="meta-chip">{`${result.rows.length} row${result.rows.length === 1 ? '' : 's'}`}</span>
                  <span className="meta-chip">{`${tableColumns.length} column${tableColumns.length === 1 ? '' : 's'}`}</span>
                </div>
                <DataTable
                  columns={tableColumns}
                  rows={result.rows}
                  emptyMessage="Query ran successfully but returned no rows."
                  layout="auto"
                  stickyHeader
                  variant="structured"
                  maxHeight={resultHeight}
                />
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                <div className="rounded-[12px] bg-white/70 p-4">
                  <p className="section-kicker">Affected rows</p>
                  <p className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-slate-900">{result.affectedRows}</p>
                </div>
                <div className="rounded-[12px] bg-white/70 p-4">
                  <p className="section-kicker">Last row id</p>
                  <p className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-slate-900">{result.insertId ?? '--'}</p>
                </div>
                <div className="rounded-[12px] bg-white/70 p-4">
                  <p className="section-kicker">Warnings</p>
                  <p className="mt-3 font-display text-3xl font-semibold tracking-[-0.04em] text-slate-900">{result.warningStatus}</p>
                </div>
              </div>
            )}
          </SectionShell>
        </motion.div>

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.92fr)]">
          <SectionShell eyebrow="History" title="Recent queries" surface="secondary">
            <div className="mb-4 flex items-center gap-2 text-slate-600">
              <History className="h-4 w-4" />
              <p className="text-sm">Load a recent query back into the editor at any time.</p>
            </div>
            <div className="space-y-2">
              {history.length === 0 ? (
                <p className="text-sm text-slate-500">No queries executed yet.</p>
              ) : (
                history.map((item, index) => (
                  <button
                    key={`${item.executedAt}-${index}`}
                    type="button"
                    className="w-full rounded-[1rem] border border-slate-200 bg-slate-50/80 px-3 py-3 text-left font-mono text-xs leading-6 text-slate-700 transition hover:border-slate-300 hover:bg-white"
                    onClick={() => {
                      setQuery(item.query);
                      setActivePanel('editor');
                    }}
                  >
                    {item.query}
                  </button>
                ))
              )}
            </div>
          </SectionShell>

          <div className="space-y-6">
            {errorMessage ? (
              <SectionShell eyebrow="Execution error" title="Query rejected" surface="secondary">
                <div className="flex items-start gap-3 rounded-[1.25rem] border border-rose-200 bg-rose-50 p-4">
                  <AlertTriangle className="mt-0.5 h-5 w-5 text-brand-coral" />
                  <p className="text-sm leading-6 text-rose-700">{errorMessage}</p>
                </div>
              </SectionShell>
            ) : null}

            <SqlPanel
              title="Runner SQL"
              queries={activeQuery}
              emptyLabel="Run a query to open the SQL trace."
              description="Open the backend-tracked SQL when you want to show exactly what ran."
              collapsible={false}
            />
          </div>
        </section>
      </section>
    </motion.div>
  );
}

export default SqlRunnerPage;
