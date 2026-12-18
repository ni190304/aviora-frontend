"use client";
import * as React from "react";
import { ChevronLeft, ChevronRight, Inbox, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/common/states";
import { cn } from "@/lib/utils/cn";

export interface Column<T> {
  key: string; header: React.ReactNode; cell: (row: T) => React.ReactNode; className?: string; hideOnMobile?: boolean; align?: "right";
}
export interface Paging { page: number; size: number; totalElements: number; totalPages: number; onPage: (p: number) => void }

export function Pagination({ page, totalPages, totalElements, size, onPage }: Paging) {
  if (totalElements <= 0) return null;
  const from = page * size + 1, to = Math.min((page + 1) * size, totalElements);
  return (
    <div className="flex items-center justify-between gap-3 border-t px-4 py-3 text-sm">
      <span className="text-muted-foreground">{from}–{to} of {totalElements}</span>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="icon" disabled={page <= 0} onClick={() => onPage(page - 1)} aria-label="Previous page"><ChevronLeft /></Button>
        <span className="min-w-16 text-center font-medium">{page + 1} / {Math.max(totalPages, 1)}</span>
        <Button variant="outline" size="icon" disabled={page + 1 >= totalPages} onClick={() => onPage(page + 1)} aria-label="Next page"><ChevronRight /></Button>
      </div>
    </div>
  );
}

/** Generic table: loading skeleton, error + retry, empty state, optional client-side search and server paging. */
export function DataTable<T>({ columns, rows, rowKey, loading, error, onRetry, paging, searchable, searchPlaceholder = "Search…", searchText, empty, toolbar, onRowClick }: {
  columns: Column<T>[]; rows?: T[]; rowKey: (r: T) => string | number; loading?: boolean; error?: unknown; onRetry?: () => void; paging?: Paging;
  searchable?: boolean; searchPlaceholder?: string; searchText?: (r: T) => string; empty?: { title: string; description?: string; action?: React.ReactNode };
  toolbar?: React.ReactNode; onRowClick?: (r: T) => void;
}) {
  const [q, setQ] = React.useState("");
  const data = React.useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!searchable || !s || !rows) return rows ?? [];
    return rows.filter((r) => (searchText ? searchText(r) : JSON.stringify(r)).toLowerCase().includes(s));
  }, [rows, q, searchable, searchText]);

  return (
    <Card className="overflow-hidden">
      {(searchable || toolbar) && (
        <div className="flex flex-col gap-2 border-b p-3 sm:flex-row sm:items-center sm:justify-between">
          {searchable ? (
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} className="pl-9" aria-label="Search table" />
            </div>
          ) : <span />}
          {toolbar && <div className="flex flex-wrap items-center gap-2">{toolbar}</div>}
        </div>
      )}
      {loading ? <TableSkeleton cols={Math.min(columns.length, 6)} /> : error ? (
        <div className="p-4"><ErrorState error={error} onRetry={onRetry} compact /></div>
      ) : data.length === 0 ? (
        <div className="p-4"><EmptyState icon={Inbox} title={q ? "No matches" : empty?.title ?? "Nothing here yet"} description={q ? "Try a different search term." : empty?.description} action={q ? undefined : empty?.action} className="border-0 bg-transparent py-10" /></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/60 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {columns.map((c) => <th key={c.key} scope="col" className={cn("px-4 py-3", c.hideOnMobile && "hidden md:table-cell", c.align === "right" && "text-right", c.className)}>{c.header}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.map((r) => (
                <tr key={rowKey(r)} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cn("transition-colors hover:bg-muted/40", onRowClick && "cursor-pointer")}>
                  {columns.map((c) => <td key={c.key} className={cn("px-4 py-3 align-middle", c.hideOnMobile && "hidden md:table-cell", c.align === "right" && "text-right", c.className)}>{c.cell(r)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {paging && !loading && !error && <Pagination {...paging} />}
    </Card>
  );
}
