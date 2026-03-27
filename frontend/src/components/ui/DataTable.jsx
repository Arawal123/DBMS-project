function DataTable({
  columns,
  rows,
  emptyMessage = 'No data found.',
  onRowClick,
  layout = 'fixed',
  stickyHeader = false,
  maxHeight,
  variant = 'default',
}) {
  const isStructured = variant === 'structured';

  return (
    <div
      className={`overflow-hidden rounded-[16px] ${
        isStructured ? 'border border-slate-200/80 bg-white/88' : 'bg-white/62'
      }`}
    >
      <div className="overflow-auto" style={maxHeight ? { maxHeight } : undefined}>
        <table className={`min-w-full ${layout === 'auto' ? 'table-auto' : 'table-fixed'} border-separate border-spacing-0`}>
          <thead className={isStructured ? 'bg-[#f7f8fb]' : 'bg-white/40'}>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={`px-4 py-3 text-left text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-slate-500 ${
                    stickyHeader ? 'sticky top-0 z-10 backdrop-blur-sm' : ''
                  } ${isStructured ? 'border-b border-slate-200/80 bg-[#f7f8fb]/95' : ''}`}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)} className="px-4 py-16 text-center text-sm text-slate-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row.id || row.claimId || row.submitterId || row.evidenceId || row.roundId || index}
                  className={`transition duration-150 ease-in-out ${
                    isStructured ? 'hover:bg-slate-50/90' : 'hover:bg-white/70'
                  } ${onRowClick ? 'cursor-pointer' : ''}`}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={`break-words px-4 py-4 align-top text-sm leading-7 text-slate-700 ${
                        isStructured ? 'max-w-[20rem] border-t border-slate-100/90' : ''
                      }`}
                    >
                      {column.render ? column.render(row[column.key], row) : row[column.key] ?? '--'}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
