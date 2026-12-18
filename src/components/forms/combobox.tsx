"use client";
import * as React from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { fieldBase } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

export interface ComboOption { value: string | number; label: string; sub?: string; keywords?: string }

/** Searchable single-select. Options can be local, or pass `onSearch` for server-side filtering. */
export function Combobox({ options, value, onChange, placeholder = "Select…", searchPlaceholder = "Search…", disabled, invalid, id, onSearch, loading, emptyText = "No results", className }: {
  options: ComboOption[]; value?: string | number | null; onChange: (v: string | number | null) => void; placeholder?: string; searchPlaceholder?: string;
  disabled?: boolean; invalid?: boolean; id?: string; onSearch?: (q: string) => void; loading?: boolean; emptyText?: string; className?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const selected = options.find((o) => String(o.value) === String(value ?? ""));
  const filtered = React.useMemo(() => {
    if (onSearch) return options;
    const s = q.trim().toLowerCase();
    return s ? options.filter((o) => `${o.label} ${o.sub ?? ""} ${o.keywords ?? ""}`.toLowerCase().includes(s)) : options;
  }, [options, q, onSearch]);
  return (
    <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setQ(""); }}>
      <PopoverTrigger asChild>
        <button type="button" id={id} disabled={disabled} aria-invalid={invalid} aria-haspopup="listbox" aria-expanded={open}
          className={cn(fieldBase, "flex h-10 items-center justify-between gap-2 text-left", !selected && "text-muted-foreground/80", className)}>
          <span className="truncate">{selected ? <>{selected.label}{selected.sub && <span className="ml-1.5 text-muted-foreground">{selected.sub}</span>}</> : placeholder}</span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] min-w-64 p-0">
        <div className="flex items-center gap-2 border-b px-3">
          <Search className="size-4 text-muted-foreground" />
          <input autoFocus value={q} onChange={(e) => { setQ(e.target.value); onSearch?.(e.target.value); }} placeholder={searchPlaceholder}
            className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/70" aria-label="Search options" />
        </div>
        <ul role="listbox" className="max-h-64 overflow-y-auto p-1.5">
          {loading && <li className="px-3 py-3 text-sm text-muted-foreground">Searching…</li>}
          {!loading && filtered.length === 0 && <li className="px-3 py-3 text-sm text-muted-foreground">{emptyText}</li>}
          {filtered.map((o) => {
            const sel = String(o.value) === String(value ?? "");
            return (
              <li key={o.value} role="option" aria-selected={sel}>
                <button type="button" onClick={() => { onChange(o.value); setOpen(false); }}
                  className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-muted">
                  <span className="min-w-0"><span className="block truncate font-medium">{o.label}</span>{o.sub && <span className="block truncate text-xs text-muted-foreground">{o.sub}</span>}</span>
                  {sel && <Check className="size-4 shrink-0 text-primary" />}
                </button>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
