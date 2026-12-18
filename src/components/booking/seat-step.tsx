"use client";
import * as React from "react";
import { Armchair, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState, Notice } from "@/components/common/states";
import { SeatLegend, SeatMap, fromSeatInstances, type GridSeat } from "@/components/seats/seat-map";
import { cn } from "@/lib/utils/cn";
import { money } from "@/lib/utils/format";
import type { FlightInstanceCabinResponse } from "@/types/api";

export function SeatStep({ cabin, loading, error, onRetry, refetching, passengers, seatByPax, seatLabel, onChange, onBack, onNext }: {
  cabin?: FlightInstanceCabinResponse | null; loading: boolean; error?: unknown; onRetry: () => void; refetching: boolean; passengers: { firstName: string; lastName: string }[];
  seatByPax: Record<number, number>; seatLabel: Record<number, string>; onChange: (seatByPax: Record<number, number>, seatLabel: Record<number, string>) => void; onBack: () => void; onNext: () => void;
}) {
  const [active, setActive] = React.useState(() => Math.max(0, passengers.findIndex((_, i) => seatByPax[i] == null)));
  const grid = React.useMemo(() => fromSeatInstances(cabin?.seats ?? []), [cabin]);
  const picked = React.useMemo(() => Object.fromEntries(Object.entries(seatByPax).map(([pi, id]) => [id, String(Number(pi) + 1)])), [seatByPax]);
  const selectedIds = Object.values(seatByPax);
  // drop selections that are no longer available (e.g. someone else took the seat)
  const stale = selectedIds.filter((id) => grid.length && !grid.find((s) => s.id === id && s.selectable));

  const toggle = (s: GridSeat) => {
    const owner = Object.entries(seatByPax).find(([, id]) => id === s.id)?.[0];
    const next = { ...seatByPax }, labels = { ...seatLabel };
    if (owner !== undefined) { delete next[Number(owner)]; delete labels[s.id]; setActive(Number(owner)); }
    else if (s.selectable) {
      const prev = next[active]; if (prev != null) delete labels[prev];
      next[active] = s.id; labels[s.id] = s.label;
      const free = passengers.findIndex((_, i) => next[i] == null); if (free >= 0) setActive(free);
    }
    onChange(next, labels);
  };
  const premium = selectedIds.reduce((t, id) => t + (grid.find((g) => g.id === id)?.price ?? 0), 0);
  const complete = passengers.every((_, i) => seatByPax[i] != null) && stale.length === 0;

  if (loading) return <Skeleton className="h-[28rem] rounded-xl" />;
  if (error) return <ErrorState error={error} onRetry={onRetry} title="We couldn't load the seat map" />;
  if (!cabin || grid.length === 0) {
    return (
      <div className="space-y-4">
        <EmptyState icon={Armchair} title="Seat map isn't ready yet" description="Seats for this flight are generated shortly after the flight is published. Please retry in a moment." action={<Button variant="outline" onClick={onRetry} loading={refetching}><RefreshCw /> Retry</Button>} />
        <div className="flex justify-between"><Button variant="outline" size="lg" onClick={onBack}>Back</Button></div>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <div><h2 className="text-lg font-bold">Choose your seats</h2><p className="text-sm text-muted-foreground">Select a passenger, then tap a seat. Tap a chosen seat again to release it.</p></div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Passengers">
        {passengers.map((p, i) => {
          const id = seatByPax[i];
          return (
            <button key={i} role="tab" aria-selected={active === i} onClick={() => setActive(i)} className={cn("rounded-xl border px-3.5 py-2 text-left text-sm transition", active === i ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:bg-muted")}>
              <span className="block text-xs text-muted-foreground">Passenger {i + 1}</span><span className="block font-semibold">{p.firstName || "Traveller"} {p.lastName}</span>
              <span className={cn("text-xs font-bold", id ? "text-primary" : "text-warning")}>{id ? `Seat ${seatLabel[id] ?? id}` : "No seat"}</span>
            </button>
          );
        })}
      </div>
      {stale.length > 0 && <Notice tone="warning" title="Seat no longer available">One of your seats was taken. Please choose another.</Notice>}
      <div className="rounded-2xl border bg-card p-4 sm:p-6"><SeatMap seats={grid} left={cabin.seatMap?.leftSeatsPerRow} right={cabin.seatMap?.rightSeatsPerRow} selected={picked} onToggle={toggle} /><div className="mt-5"><SeatLegend /></div></div>
      <div className="flex flex-wrap items-center justify-between gap-3"><div className="flex gap-3"><Button variant="outline" size="lg" onClick={onBack}>Back</Button></div>
        <div className="flex items-center gap-4">{premium > 0 && <span className="text-sm text-muted-foreground">Seat charges <strong className="text-foreground">{money(premium)}</strong></span>}<Button size="lg" disabled={!complete} onClick={onNext}>Continue to add-ons</Button></div></div>
    </div>
  );
}
