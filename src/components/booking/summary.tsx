"use client";
import { Plane } from "lucide-react";
import { AirlineLogo } from "@/components/flights/airline-logo";
import { Skeleton } from "@/components/ui/skeleton";
import { durationLabel, fmtDate, fmtTime, money } from "@/lib/utils/format";
import { fareTotal } from "@/lib/utils/pricing";
import { CABIN_LABEL, type CabinClassType } from "@/types/enums";
import type { FareResponse, FlightInstanceResponse } from "@/types/api";

export function FlightMini({ f, cabin }: { f: FlightInstanceResponse; cabin: CabinClassType }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3"><AirlineLogo name={f.airlineName} src={f.airlineLogo} className="size-10" />
        <div><p className="font-bold leading-tight">{f.airlineName}</p><p className="text-xs text-muted-foreground">{f.flightNumber} · {CABIN_LABEL[cabin]}</p></div></div>
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
        <div><p className="text-xl font-extrabold tabular-nums">{fmtTime(f.departureDateTime)}</p><p className="text-sm font-semibold">{f.departureAirport?.iataCode}</p></div>
        <div className="flex flex-col items-center text-xs text-muted-foreground"><span>{f.formattedDuration || durationLabel(f.departureDateTime, f.arrivalDateTime)}</span><div className="flex w-full items-center"><span className="h-px flex-1 bg-border" /><Plane className="mx-1 size-3.5 rotate-90 text-primary" /><span className="h-px flex-1 bg-border" /></div></div>
        <div className="text-right"><p className="text-xl font-extrabold tabular-nums">{fmtTime(f.arrivalDateTime)}</p><p className="text-sm font-semibold">{f.arrivalAirport?.iataCode}</p></div>
      </div>
      <p className="text-xs text-muted-foreground">{fmtDate(f.departureDateTime)} · {f.departureAirport?.city?.name} → {f.arrivalAirport?.city?.name}</p>
    </div>
  );
}

export interface Totals { fare: number; seats: number; ancillaries: number; meals: number; total: number }
export function computeTotals(fare: FareResponse | undefined, pax: number, addon?: { seats: number; ancillaries: number; meals: number }): Totals | null {
  if (!fare || !addon) return null;
  const f = fareTotal(fare, pax);
  return { fare: f, seats: addon.seats, ancillaries: addon.ancillaries, meals: addon.meals, total: f + addon.seats + addon.ancillaries + addon.meals };
}

export function PriceBreakdown({ fare, pax, totals, loading, mealsListed }: { fare?: FareResponse; pax: number; totals: Totals | null; loading?: boolean; mealsListed?: number }) {
  if (!fare) return <p className="text-sm text-muted-foreground">Choose a fare to see pricing.</p>;
  if (loading || !totals) return <div className="space-y-2"><Skeleton className="h-5" /><Skeleton className="h-5" /><Skeleton className="h-8" /></div>;
  const rows: [string, string, number][] = [
    [`Fare (${fare.name})`, `base ${money(fare.baseFare)} + taxes ${money(fare.taxesAndFees ?? 0)} + fees ${money(fare.airlineFees ?? 0)}`, totals.fare],
    ["Seat selection", "premium seat charges", totals.seats], ["Baggage & services", "selected add-ons", totals.ancillaries], ["Meals", "selected meals", totals.meals],
  ];
  return (
    <div className="space-y-3 text-sm">
      <dl className="space-y-2">
        {rows.filter(([, , v], i) => i === 0 || v > 0).map(([l, s, v]) => (
          <div key={l} className="flex items-start justify-between gap-3"><dt><span className="font-medium">{l}</span><span className="block text-xs text-muted-foreground">{s}</span></dt><dd className="font-semibold tabular-nums">{money(v)}</dd></div>
        ))}
      </dl>
      {mealsListed != null && mealsListed > 0 && totals.meals === 0 && (
        <p className="rounded-lg bg-warning/10 px-3 py-2 text-xs text-muted-foreground">Selected meals are priced by the airline at <strong>{money(mealsListed)}</strong>, but the pricing service currently adds {money(0)} to the payable total.</p>
      )}
      <div className="flex items-center justify-between border-t pt-3"><span className="font-bold">Total payable</span><span className="text-2xl font-extrabold text-accent tabular-nums">{money(totals.total)}</span></div>
      <p className="text-xs text-muted-foreground">{pax} {pax === 1 ? "passenger" : "passengers"}. The final amount is calculated by the booking service at checkout.</p>
    </div>
  );
}
