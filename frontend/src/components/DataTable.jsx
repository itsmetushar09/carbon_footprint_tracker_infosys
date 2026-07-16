import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';

export default function DataTable({ columns, rows, searchable = true, pageSize = 6, emptyMessage = 'No data found.' }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) => columns.some((column) => String(row[column.key] ?? '').toLowerCase().includes(term)));
  }, [rows, search, columns]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredRows.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="table-shell">
      {searchable && (
        <div className="table-toolbar">
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              placeholder="Search table"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <span className="table-count">{filteredRows.length} records</span>
        </div>
      )}
      <div className="table-scroll">
        <table className="table premium-table">
          <thead>
            <tr>{columns.map((column) => <th key={column.key}>{column.label}</th>)}</tr>
          </thead>
          <tbody>
            {paginatedRows.length === 0 ? (
              <tr><td colSpan={columns.length} className="empty-cell">{emptyMessage}</td></tr>
            ) : (
              paginatedRows.map((row, rowIndex) => (
                <tr key={row.id ?? row.userId ?? rowIndex}>
                  {columns.map((column) => (
                    <td key={column.key}>{column.render ? column.render(row[column.key], row) : row[column.key]}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="table-pagination">
        <button type="button" className="secondary-btn icon-btn" disabled={safePage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}><ChevronLeft size={16} /></button>
        <span>Page {safePage} of {totalPages}</span>
        <button type="button" className="secondary-btn icon-btn" disabled={safePage >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}><ChevronRight size={16} /></button>
      </div>
    </div>
  );
}
