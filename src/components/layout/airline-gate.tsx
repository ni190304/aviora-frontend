"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Clock, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState, Notice } from "@/components/common/states";
import { useMyAirline } from "@/lib/hooks/use-airline";
import { normalizeError } from "@/lib/api/errors";

/** Ensures the operator has an airline profile before showing management screens. */
export function AirlineGate({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const q = useMyAirline();
  if (path.startsWith("/airline/profile")) return <>{children}</>;
  if (q.isLoading) return <div className="space-y-4"><Skeleton className="h-10 w-72" /><Skeleton className="h-64" /></div>;
  if (q.isError) {
    const e = normalizeError(q.error);
    // The backend reports "no airline for this owner" as HTTP 500 (or 404).
    if (e.status === 500 || e.status === 404) {
      return (
        <div className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center shadow-soft">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary text-primary"><Building2 className="size-7" /></span>
          <h2 className="mt-4 text-xl font-bold">Set up your airline</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">We couldn&apos;t find an airline profile for your account. Create one to start managing aircraft, flights and fares.</p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row"><Button asChild variant="accent" size="lg"><Link href="/airline/profile">Create airline profile</Link></Button><Button variant="outline" size="lg" onClick={() => q.refetch()}>Retry</Button></div>
        </div>
      );
    }
    return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
  }
  const a = q.data!;
  return (
    <>
      {a.status === "INACTIVE" && <Notice tone="warning" className="mb-5" title="Awaiting approval"><span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" /></span> Your airline is inactive. A system administrator must approve it before it appears to travellers.</Notice>}
      {a.status === "BANNED" && <Notice tone="danger" className="mb-5" title="Airline banned"><span className="inline-flex items-center gap-1.5"><ShieldAlert className="size-3.5" /></span> This airline has been banned by an administrator. Contact support for details.</Notice>}
      {children}
    </>
  );
}
