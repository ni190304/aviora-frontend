"use client";
import * as React from "react";
import { Check, ChevronDown, Luggage } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/common/states";
import { useBaggagePolicy, useFareRules } from "@/lib/hooks/use-booking-flow";
import { fareUnit } from "@/lib/utils/pricing";
import { money } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { FareResponse } from "@/types/api";

const PERKS: [keyof FareResponse, string][] = [
  ["advanceSeatSelection", "Advance seat selection"], ["preferredSeatChoice", "Preferred seats"], ["extraSeatSpace", "Extra seat space"], ["guaranteedSeatTogether", "Seats together"],
  ["priorityCheckin", "Priority check-in"], ["priorityBoarding", "Priority boarding"], ["fastTrackSecurity", "Fast-track security"],
  ["complimentaryMeals", "Complimentary meals"], ["premiumMealChoice", "Premium meal choice"], ["complimentaryBeverages", "Beverages included"],
  ["inFlightInternet", "In-flight internet"], ["inFlightEntertainment", "Entertainment"],
  ["freeDateChange", "Free date change"], ["partialRefund", "Partial refund"], ["fullRefund", "Full refund"], ["loungeAccess", "Lounge access"], ["airportTransfer", "Airport transfer"],
];

function Details({ fareId }: { fareId: number }) {
  const rules = useFareRules(fareId), bag = useBaggagePolicy(fareId);
  if (rules.isLoading || bag.isLoading) return <Skeleton className="h-16" />;
  const r = rules.data, b = bag.data;
  if (!r && !b) return <p className="text-xs text-muted-foreground">No additional baggage or fare-rule details were published for this fare.</p>;
  return (
    <div className="grid gap-4 text-sm sm:grid-cols-2">
      {b && <div className="space-y-1"><p className="flex items-center gap-1.5 font-bold"><Luggage className="size-4" /> {b.name}</p>
        <ul className="space-y-0.5 text-muted-foreground">
          {b.cabinBaggagePieces != null && <li>Cabin: {b.cabinBaggagePieces} pc · up to {b.cabinBaggageMaxWeight ?? "—"} kg</li>}
          {b.checkInBaggagePieces != null && <li>Check-in: {b.checkInBaggagePieces} pc · up to {b.checkInBaggageMaxWeight ?? "—"} kg</li>}
          {b.freeCheckedBagsAllowance != null && <li>Free checked bags: {b.freeCheckedBagsAllowance}</li>}
          {b.description && <li>{b.description}</li>}
        </ul></div>}
      {r && <div className="space-y-1"><p className="font-bold">{r.ruleName}</p>
        <ul className="space-y-0.5 text-muted-foreground">
          <li>{r.isRefundable ? `Refundable${r.cancellationFee != null ? ` · cancellation fee ${money(r.cancellationFee)}` : ""}` : "Non-refundable"}</li>
          <li>{r.isChangeable ? `Changeable${r.changeFee != null ? ` · change fee ${money(r.changeFee)}` : ""}` : "Not changeable"}</li>
          {r.refundDeadlineDays != null && <li>Refund request deadline: {r.refundDeadlineDays} days before departure</li>}
        </ul></div>}
    </div>
  );
}

export function FareStep({ fares, loading, selectedId, onSelect, onNext }: { fares?: FareResponse[]; loading: boolean; selectedId?: number; onSelect: (id: number) => void; onNext: () => void }) {
  const [open, setOpen] = React.useState<number | null>(null);
  if (loading) return <div className="space-y-3">{[0, 1].map((i) => <Skeleton key={i} className="h-36 rounded-xl" />)}</div>;
  if (!fares?.length) return <EmptyState title="No fares published" description="The airline hasn't published a fare for this cabin on this flight yet." />;
  const sorted = [...fares].sort((a, b) => fareUnit(a) - fareUnit(b));
  return (
    <div className="space-y-4">
      <div><h2 className="text-lg font-bold">Choose your fare</h2><p className="text-sm text-muted-foreground">Compare what&apos;s included, then pick the fare that suits you.</p></div>
      <div className="space-y-3" role="radiogroup" aria-label="Fare options">
        {sorted.map((f) => {
          const sel = f.id === selectedId; const perks = PERKS.filter(([k]) => f[k] === true);
          return (
            <div key={f.id} className={cn("rounded-xl border bg-card transition", sel ? "border-primary ring-2 ring-primary/20" : "hover:border-primary/40")}>
              <button type="button" role="radio" aria-checked={sel} onClick={() => onSelect(f.id)} className="flex w-full items-start justify-between gap-4 p-4 text-left">
                <div className="space-y-2">
                  <div className="flex items-center gap-2"><span className={cn("grid size-5 place-items-center rounded-full border-2", sel ? "border-primary bg-primary text-white" : "border-input")}>{sel && <Check className="size-3" strokeWidth={4} />}</span>
                    <span className="font-bold">{f.name}</span>{f.fareLabel && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs font-semibold text-secondary-foreground">{f.fareLabel}</span>}</div>
                  <div className="flex flex-wrap gap-1.5">{perks.length ? perks.slice(0, 7).map(([k, l]) => <span key={k} className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-xs font-medium"><Check className="size-3 text-success" />{l}</span>) : <span className="text-xs text-muted-foreground">Basic fare</span>}{perks.length > 7 && <span className="text-xs text-muted-foreground">+{perks.length - 7} more</span>}</div>
                </div>
                <div className="shrink-0 text-right"><p className="text-xl font-extrabold text-accent tabular-nums">{money(fareUnit(f))}</p><p className="text-xs text-muted-foreground">fare + taxes</p></div>
              </button>
              <div className="border-t px-4 py-2">
                <button type="button" onClick={() => setOpen(open === f.id ? null : f.id)} className="flex items-center gap-1 text-xs font-semibold text-primary" aria-expanded={open === f.id}>Baggage & fare rules <ChevronDown className={cn("size-3.5 transition", open === f.id && "rotate-180")} /></button>
                {open === f.id && <div className="pb-2 pt-3"><Details fareId={f.id} /></div>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex justify-end"><Button size="lg" disabled={!selectedId} onClick={onNext}>Continue to passengers</Button></div>
    </div>
  );
}
