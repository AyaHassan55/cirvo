import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Column definition for the shared `DataTable`. */
export interface DataTableColumn<T> {
    /** Stable column id — also used as the React key. */
    id: string;
    /** Header content (usually translated text). `null` renders an empty header cell. */
    header: ReactNode;
    /** Column width in px (grid template column). */
    width: number;
    /** Renders the cell content for one row. */
    cell: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
    columns: DataTableColumn<T>[];
    rows: T[];
    rowKey: (row: T) => string;
    /** Row height in px (Figma: 60). */
    rowHeight?: number;
    /** Extra class for the horizontal-scroll wrapper. */
    className?: string;
    /** Renders skeleton rows instead of the data. */
    loading?: boolean;
    /** Message shown when there are no rows (and no error). */
    emptyMessage?: string;
    /** Message shown instead of the table when set. */
    errorMessage?: string;
}

const HEADER_HEIGHT = 52;
const COLUMN_GAP = 24;
const ROW_PADDING_X = 16;
const HEADER_BODY_GAP = 14;

/**
 * Generic, presentation-agnostic table: fixed column widths, a rounded header
 * row and rounded body rows that scroll horizontally on narrow screens.
 * No feature-specific logic lives here — cells are supplied by the caller.
 */
export function DataTable<T>({
    columns,
    rows,
    rowKey,
    rowHeight = 60,
    className,
    loading = false,
    emptyMessage,
    errorMessage,
}: DataTableProps<T>) {
    const gridTemplateColumns = columns.map((column) => `${column.width}px`).join(" ");
    const columnGap = `${COLUMN_GAP}px`;
    const minWidth =
        columns.reduce((total, column) => total + column.width, 0) +
        (columns.length - 1) * COLUMN_GAP +
        2 * ROW_PADDING_X;

    const showRows = !loading && !errorMessage && rows.length > 0;
    const showTable = loading || showRows;

    if (errorMessage) {
        return (
            <div className={cn("overflow-x-auto", className)}>
                <div
                    role="status"
                    className="flex min-h-[120px] items-center justify-center rounded-[10px] bg-[#f7f9fe] px-4 text-14 leading-5 text-error-500"
                >
                    {errorMessage}
                </div>
            </div>
        );
    }

    if (!showTable) {
        return (
            <div className={cn("overflow-x-auto", className)}>
                <div
                    role="status"
                    className="flex min-h-[120px] items-center justify-center rounded-[10px] bg-[#f7f9fe] px-4 text-14 leading-5 text-gray-400"
                >
                    {emptyMessage}
                </div>
            </div>
        );
    }

    return (
        <div className={cn("overflow-x-auto", className)}>
            <div role="table" className="flex flex-col" style={{ minWidth, gap: `${HEADER_BODY_GAP}px` }}>
                {/* Header row */}
                <div
                    role="row"
                    className="grid shrink-0 items-center rounded-[10px] bg-[#f7f9fe] px-4"
                    style={{ gridTemplateColumns, columnGap, height: HEADER_HEIGHT }}
                >
                    {columns.map((column) => (
                        <div
                            key={column.id}
                            role="columnheader"
                            className="min-w-0 whitespace-pre-line text-12 leading-4 text-gray-400"
                        >
                            {column.header}
                        </div>
                    ))}
                </div>

                {/* Body */}
                <div role="rowgroup" className="flex flex-col">
                    {loading
                        ? Array.from({ length: 4 }, (_, index) => (
                              <div
                                  key={`skeleton-${index}`}
                                  role="row"
                                  className="grid shrink-0 items-center rounded-[10px] bg-[#f7f9fe] px-4"
                                  style={{ gridTemplateColumns, columnGap, height: rowHeight }}
                              >
                                  {columns.map((column) => (
                                      <div key={column.id} role="cell" className="min-w-0" aria-hidden>
                                          <div className="motion-guard h-4 animate-pulse rounded-[4px] bg-dashboard-border" />
                                      </div>
                                  ))}
                              </div>
                          ))
                        : rows.map((row) => (
                              <div
                                  key={rowKey(row)}
                                  role="row"
                                  className="grid shrink-0 items-center rounded-[10px] bg-[#f7f9fe] px-4"
                                  style={{ gridTemplateColumns, columnGap, height: rowHeight }}
                              >
                                  {columns.map((column) => (
                                      <div key={column.id} role="cell" className="min-w-0">
                                          {column.cell(row)}
                                      </div>
                                  ))}
                              </div>
                          ))}
                </div>
            </div>
        </div>
    );
}
