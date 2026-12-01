import * as React from 'react';
import { cn } from '../../lib/utils';
import { Card } from './card';

export interface DataTableColumn<T> {
  id: string;
  header: React.ReactNode;
  headerClassName?: string;
  cellClassName?: string;
  cell: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowKey: (row: T) => string;
  loading?: boolean;
  emptyState?: React.ReactNode;
  mobileRender?: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  columns,
  data,
  getRowKey,
  loading = false,
  emptyState,
  mobileRender,
}: DataTableProps<T>) {
  if (loading && data.length === 0) {
    return (
      <Card className="divide-y divide-slate-100 overflow-hidden">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between gap-4 p-4">
            <div className="space-y-2">
              <div className="h-4 w-52 animate-pulse rounded bg-slate-200 sm:w-72" />
              <div className="h-3 w-36 animate-pulse rounded bg-slate-100 sm:w-48" />
            </div>
            <div className="h-7 w-24 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <>
        {emptyState ?? (
          <Card className="flex flex-col items-center justify-center border-dashed px-6 py-14 text-center">
            <p className="text-base font-semibold text-slate-900">No records found</p>
          </Card>
        )}
      </>
    );
  }

  return (
    <>
      {mobileRender && (
        <div className="space-y-3 md:hidden">
          {data.map((row) => (
            <React.Fragment key={getRowKey(row)}>{mobileRender(row)}</React.Fragment>
          ))}
        </div>
      )}

      <Card className={cn('overflow-hidden', mobileRender && 'hidden md:block')}>
        <div className="overflow-x-auto">
          <table className="w-full table-fixed divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.id}
                    scope="col"
                    className={cn('px-4 py-3', col.headerClassName)}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {data.map((row) => (
                <tr
                  key={getRowKey(row)}
                  className="transition-colors hover:bg-slate-50/70"
                >
                  {columns.map((col) => (
                    <td
                      key={col.id}
                      className={cn('px-4 py-3.5 align-middle', col.cellClassName)}
                    >
                      {col.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
