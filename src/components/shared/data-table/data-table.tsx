import type { ReactNode } from "react";

import { cn } from "@/lib/utils";


export interface DataTableColumn<T> {
    
    id: string;
    header: ReactNode;  
    width: number;
    grow?: boolean;
    cell: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
    columns: DataTableColumn<T>[];
    rows: T[];
    rowKey: (row: T) => string;
    rowHeight?: number | ((row: T) => number);
    headerHeight?: number;
    headerClassName?: string;
    columnGap?: number;
    headerBodyGap?: number;
    rowClassName?: string | ((row: T) => string);
    className?: string;
    loading?: boolean;
    emptyMessage?: string;
    errorMessage?: string;
}

const HEADER_HEIGHT = 52;
const COLUMN_GAP = 24;
const ROW_PADDING_X = 16;
const HEADER_BODY_GAP = 14;


export function DataTable<T>({
    columns,
    rows,
    rowKey,
    rowHeight = 60,
    headerHeight = HEADER_HEIGHT,
    headerClassName,
    columnGap: columnGapProp = COLUMN_GAP,
    headerBodyGap = HEADER_BODY_GAP,
    rowClassName,
    className,
    loading = false,
    emptyMessage,
    errorMessage,
}: DataTableProps<T>) {
    const gridTemplateColumns = columns
        .map((column) => (column.grow ? `minmax(${column.width}px, 1fr)` : `${column.width}px`))
        .join(" ");
    const columnGap = `${columnGapProp}px`;
    const minWidth =
        columns.reduce((total, column) => total + column.width, 0) +
        (columns.length - 1) * columnGapProp +
        2 * ROW_PADDING_X;

    const resolvedRowClassName =
        typeof rowClassName === "function"
            ? undefined
            : rowClassName;

    const getRowClassName = (row: T): string | undefined =>
        typeof rowClassName === "function" ? rowClassName(row) : rowClassName;

    const getRowHeight = (row: T): number =>
        typeof rowHeight === "function" ? rowHeight(row) : rowHeight;

    const skeletonRowHeight = typeof rowHeight === "function" ? 60 : rowHeight;

    const showRows = !loading && !errorMessage && rows.length > 0;
    const showTable = loading || showRows;

    if (errorMessage) {
        return (
            <div className={cn("overflow-x-auto", className)}>
                <div
                    role="status"
                    className="flex min-h-30 items-center justify-center rounded-[10px] bg-[#f7f9fe] px-4 text-14 leading-5 text-error-500"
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
                    className="flex min-h-30 items-center justify-center rounded-[10px] bg-[#f7f9fe] px-4 text-14 leading-5 text-gray-400"
                >
                    {emptyMessage}
                </div>
            </div>
        );
    }

    return (
        <div className={cn("overflow-x-auto", className)}>
            <div role="table" className="flex flex-col" style={{ minWidth, gap: `${headerBodyGap}px` }}>
                {/* Header row */}
                <div
                    role="row"
                    className={cn(
                        "grid shrink-0 items-center rounded-[10px] bg-[#f7f9fe] px-4",
                        headerClassName,
                    )}
                    style={{ gridTemplateColumns, columnGap, height: headerHeight }}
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
                                  className={cn(
                                      "grid shrink-0 items-center rounded-[10px] bg-[#f7f9fe] px-4",
                                      resolvedRowClassName,
                                  )}
                                  style={{ gridTemplateColumns, columnGap, height: skeletonRowHeight }}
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
                                  className={cn(
                                      "grid shrink-0 items-center rounded-[10px] bg-[#f7f9fe] px-4",
                                      getRowClassName(row),
                                  )}
                                  style={{ gridTemplateColumns, columnGap, height: getRowHeight(row) }}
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
