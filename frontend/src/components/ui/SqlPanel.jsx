import { Copy, DatabaseZap } from 'lucide-react';
import { highlightSql, normalizeQueries } from '../../lib/sql.js';
import RevealPanel from './RevealPanel.jsx';

function SqlPanel({
  title = 'SQL Query Used',
  queries,
  emptyLabel = 'Run an action to inspect SQL.',
  eyebrow = 'Visible SQL',
  description,
  collapsible = true,
  defaultOpen = false,
  badge,
}) {
  const items = normalizeQueries(queries);

  const copyQuery = async (statement) => {
    try {
      await navigator.clipboard.writeText(statement);
    } catch (error) {
      console.error(error);
    }
  };

  const content = items.length === 0 ? (
    <div className="rounded-[12px] bg-[#15181d] px-5 py-10 text-sm text-slate-400">
      {emptyLabel}
    </div>
  ) : (
    <div className="space-y-4">
      {items.map((item, index) => (
        <div key={`${item.title}-${index}`} className="sql-shell min-w-0">
          <div className="flex items-center justify-between gap-4 border-b border-slate-700/70 px-4 py-4">
            <div>
              <p className="text-sm font-semibold text-slate-50">{item.title || `SQL Statement ${index + 1}`}</p>
              {item.explanation ? <p className="mt-1 text-sm leading-6 text-slate-400">{item.explanation}</p> : null}
            </div>
            <button type="button" onClick={() => copyQuery(item.statement)} className="rounded-[10px] bg-slate-900/70 px-3 py-2 text-xs font-semibold text-slate-200 transition duration-150 ease-in-out hover:bg-slate-800">
              <Copy className="mr-2 h-3.5 w-3.5" />
              Copy
            </button>
          </div>
          <div className="p-4">
            <pre className="sql-block" dangerouslySetInnerHTML={{ __html: highlightSql(item.statement) }} />
            {item.params?.length ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {item.params.map((param, paramIndex) => (
                  <span key={`${item.title}-param-${paramIndex}`} className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 font-mono text-xs font-medium text-emerald-200">
                    {`$${paramIndex + 1}: ${String(param)}`}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );

  if (collapsible) {
    return (
      <RevealPanel
        eyebrow={eyebrow}
        title={title}
        description={
          description ||
          (items.length ? `${items.length} statement(s) captured for the latest action.` : emptyLabel)
        }
        icon={DatabaseZap}
        defaultOpen={defaultOpen}
        badge={badge}
      >
        {content}
      </RevealPanel>
    );
  }

  return (
    <div className="panel-secondary">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-white/85 text-slate-700">
          <DatabaseZap className="h-4 w-4" />
        </div>
        <div>
          <p className="section-kicker">{eyebrow}</p>
          <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.03em] text-slate-900">{title}</h3>
          {description ? <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>
      </div>
      {content}
    </div>
  );
}

export default SqlPanel;
