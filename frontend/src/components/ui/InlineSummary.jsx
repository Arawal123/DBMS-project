function InlineSummary({ title, items = [], emptyLabel = 'No context selected yet.' }) {
  const visibleItems = items.filter((item) => item && item.value);

  return (
    <div className="rounded-[14px] bg-white/58 p-5">
      <p className="section-kicker">{title}</p>
      {visibleItems.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">{emptyLabel}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {visibleItems.map((item) => (
            <div
              key={item.label}
              className="flex items-start justify-between gap-4 pb-3 last:pb-0"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500">
                {item.label}
              </span>
              <span className="max-w-[65%] break-words text-right text-sm text-slate-700">{item.value}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default InlineSummary;
