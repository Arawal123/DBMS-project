const styles = {
  Submitted: 'border-slate-200 bg-slate-100 text-slate-700',
  'Under Review': 'border-sky-200 bg-sky-50 text-sky-700',
  'Needs Evidence': 'border-amber-200 bg-amber-50 text-amber-700',
  Verified: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  Rejected: 'border-rose-200 bg-rose-50 text-rose-700',
  Open: 'border-sky-200 bg-sky-50 text-sky-700',
  Closed: 'border-slate-200 bg-slate-100 text-slate-700',
  True: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  False: 'border-rose-200 bg-rose-50 text-rose-700',
  Misleading: 'border-amber-200 bg-amber-50 text-amber-700',
  Unverifiable: 'border-slate-200 bg-slate-100 text-slate-700',
  'Partly True': 'border-sky-200 bg-sky-50 text-sky-700',
};

function StatusBadge({ value }) {
  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-[0.72rem] font-semibold tracking-[0.08em] ${
        styles[value] || 'border-slate-200 bg-slate-100 text-slate-700'
      }`}
    >
      {value}
    </span>
  );
}

export default StatusBadge;
