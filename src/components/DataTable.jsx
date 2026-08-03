import { ChevronDown, ChevronUp, ChevronsUpDown } from 'lucide-react'

export default function DataTable({
  columns,
  rows,
  keyField = 'id',
  loading,
  emptyState,
  sortBy,
  sortDir,
  onSort,
  pageSize = 10,
}) {
  if (loading) {
    return (
      <div className="divide-y divide-slate-100">
        {Array.from({ length: Math.min(pageSize, 8) }).map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="flex items-center gap-6 px-4 py-4"
          >
            {Array.from({ length: Math.min(columns.length, 8) }).map((_, colIndex) => (
              <div
                key={colIndex}
                className={`h-3 animate-pulse rounded bg-slate-100 ${
                  colIndex === 0 ? 'w-24' : colIndex % 3 === 0 ? 'w-14' : 'w-20'
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    )
  }

  if (rows.length === 0) {
    return <div>{emptyState}</div>
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 ${
                  col.align === 'right' ? 'text-right' : 'text-left'
                }`}
              >
                {col.sortable ? (
                  <button
                    type="button"
                    onClick={() => onSort?.(col.sortKey || col.key)}
                    className="inline-flex items-center gap-1 transition hover:text-slate-800"
                  >
                    {col.label}
                    {sortBy === (col.sortKey || col.key) ? (
                      sortDir === 'asc' ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )
                    ) : (
                      <ChevronsUpDown className="h-3.5 w-3.5 opacity-40" />
                    )}
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row[keyField]} className="group transition-colors hover:bg-slate-50/80">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`whitespace-nowrap px-4 py-3.5 align-middle ${
                    col.align === 'right' ? 'text-right' : 'text-left'
                  }`}
                >
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
