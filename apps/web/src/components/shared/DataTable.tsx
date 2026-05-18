import { type ReactNode } from "react";

interface Column<T> {
  key: string;
  header: string;
  width?: string;
  align?: "left" | "center" | "right";
  render: (row: T) => ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  emptyMessage?: string;
  onRowClick?: (row: T) => void;
  rowKey: (row: T) => string;
}

/**
 * Generic data table component with consistent styling.
 * Supports custom column renderers, row click, and empty state.
 */
export default function DataTable<T>({
  columns,
  data,
  emptyMessage = "No data available",
  onRowClick,
  rowKey,
}: DataTableProps<T>) {
  return (
    <div className="bg-bg-surface border border-bg-elevated rounded-card overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-bg-elevated">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-5 py-3 text-xs font-bold text-text-muted uppercase tracking-wider ${
                  col.align === "center"
                    ? "text-center"
                    : col.align === "right"
                    ? "text-right"
                    : "text-left"
                }`}
                style={col.width ? { width: col.width } : undefined}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-bg-elevated">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-12 text-center text-text-muted text-sm"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row) => (
              <tr
                key={rowKey(row)}
                className={`transition-colors ${
                  onRowClick
                    ? "cursor-pointer hover:bg-bg-elevated/30"
                    : ""
                }`}
                onClick={() => onRowClick?.(row)}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-5 py-3 ${
                      col.align === "center"
                        ? "text-center"
                        : col.align === "right"
                        ? "text-right"
                        : "text-left"
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
