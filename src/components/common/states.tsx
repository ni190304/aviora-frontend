import * as React from "react";
import { AlertTriangle, Inbox, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";
import { normalizeError } from "@/lib/api/errors";

export function EmptyState({ icon: Icon = Inbox, title, description, action, className }: {
  icon?: React.ComponentType<{ className?: string }>; title: string; description?: string; action?: React.ReactNode; className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-card/60 px-6 py-14 text-center", className)}>
      <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary"><Icon className="size-6" /></span>
      <div className="space-y-1"><p className="font-semibold">{title}</p>{description && <p className="mx-auto max-w-md text-sm text-muted-foreground">{description}</p>}</div>
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry, title = "Something went wrong", className, compact }: {
  error?: unknown; onRetry?: () => void; title?: string; className?: string; compact?: boolean;
}) {
  const msg = error ? normalizeError(error).message : "Please try again.";
  return (
    <div role="alert" className={cn("flex flex-col items-center gap-3 rounded-xl border border-destructive/25 bg-destructive/5 px-6 text-center", compact ? "py-6" : "py-12", className)}>
      <span className="grid size-11 place-items-center rounded-full bg-destructive/10 text-destructive"><AlertTriangle className="size-5" /></span>
      <div className="space-y-1"><p className="font-semibold">{title}</p><p className="mx-auto max-w-md text-sm text-muted-foreground">{msg}</p></div>
      {onRetry && <Button variant="outline" size="sm" onClick={onRetry}><RefreshCw /> Try again</Button>}
    </div>
  );
}

export const TableSkeleton = ({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) => (
  <div className="space-y-2 p-4" aria-busy="true" aria-label="Loading">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
        {Array.from({ length: cols }).map((_, j) => <Skeleton key={j} className="h-9" />)}
      </div>
    ))}
  </div>
);
export const CardsSkeleton = ({ n = 3, h = "h-40" }: { n?: number; h?: string }) => (
  <div className="space-y-4" aria-busy="true">{Array.from({ length: n }).map((_, i) => <Skeleton key={i} className={cn("w-full rounded-xl", h)} />)}</div>
);

export function Notice({ tone = "info", title, children, className }: { tone?: "info" | "warning" | "danger" | "success"; title?: string; children: React.ReactNode; className?: string }) {
  const t = { info: "border-info/30 bg-info/8 text-foreground", warning: "border-warning/40 bg-warning/10", danger: "border-destructive/30 bg-destructive/6", success: "border-success/30 bg-success/8" }[tone];
  return (
    <div role="note" className={cn("rounded-lg border px-4 py-3 text-sm", t, className)}>
      {title && <p className="mb-0.5 font-semibold">{title}</p>}
      <div className="text-muted-foreground [&_a]:text-primary [&_a]:underline">{children}</div>
    </div>
  );
}
