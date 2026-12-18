"use client";
import Link from "next/link";
import { ArrowRight, Check, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { AirlineLogo } from "./airline-logo";
import { StatusBadge } from "@/components/common/status-badge";
import { durationLabel, fmtDate, fmtTime, money } from "@/lib/utils/format";
import { CABIN_LABEL, type CabinClassType } from "@/types/enums";
import type { FlightInstanceResponse } from "@/types/api";
import { cn } from "@/lib/utils/cn";

export function bookHref(f: FlightInstanceResponse, cabin: CabinClassType, pax: number) {
  return `/booking/new?${new URLSearchParams({ instance: String(f.id), cabin, pax: String(pax) })}`;
}

export function FlightCard({ flight: f, cabin, pax, compared, onToggleCompare, compareDisabled }: {
  flight: FlightInstanceResponse; cabin: CabinClassType; pax: number; compared: boolean; onToggleCompare: () => void; compareDisabled: boolean;
}) {
  const dur = f.formattedDuration || durationLabel(f.departureDateTime, f.arrivalDateTime);
  const fare = f.fare;
  return (
    <article className={cn("overflow-hidden rounded-2xl border bg-card shadow-soft transition hover:shadow-lift", compared && "ring-2 ring-primary/40")}>
      <div className="grid gap-5 p-5 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <AirlineLogo name={f.airlineName} src={f.airlineLogo} />
            <div className="min-w-0"><p className="truncate font-bold leading-tight">{f.airlineName}</p><p className="text-xs text-muted-foreground">{f.flightNumber}{f.aircraftModal ? ` · ${f.aircraftModal}` : ""}</p></div>
            <div className="ml-auto flex items-center gap-2"><Badge variant="outline">{CABIN_LABEL[cabin]}</Badge>{f.status !== "SCHEDULED" && <StatusBadge status={f.status} />}</div>
          </div>
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 sm:gap-6">
            <div><p className="text-2xl font-extrabold tabular-nums sm:text-3xl">{fmtTime(f.departureDateTime)}</p><p className="text-sm font-semibold">{f.departureAirport?.iataCode}</p><p className="hidden text-xs text-muted-foreground sm:block">{f.departureAirport?.city?.name}</p></div>
            <div className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground/80">{dur}</span>
              <div className="relative flex w-full items-center"><span className="h-px flex-1 bg-border" /><Plane className="mx-1 size-4 rotate-90 text-primary" /><span className="h-px flex-1 bg-border" /></div>
              <span>Non-stop</span>
            </div>
            <div className="text-right"><p className="text-2xl font-extrabold tabular-nums sm:text-3xl">{fmtTime(f.arrivalDateTime)}</p><p className="text-sm font-semibold">{f.arrivalAirport?.iataCode}</p><p className="hidden text-xs text-muted-foreground sm:block">{f.arrivalAirport?.city?.name}</p></div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>{fmtDate(f.departureDateTime)}</span>
            {f.availableSeats != null && <span className={cn(f.availableSeats <= 10 && "font-semibold text-warning")}>{f.availableSeats} seats available</span>}
            {fare?.name && <span className="inline-flex items-center gap-1"><Check className="size-3.5 text-success" />{fare.name}{fare.fareLabel ? ` · ${fare.fareLabel}` : ""}</span>}
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 border-t pt-4 md:flex-col md:items-end md:justify-center md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div className="md:text-right">
            <p className="text-xs text-muted-foreground">from</p>
            <p className="text-2xl font-extrabold text-accent tabular-nums">{money(fare?.totalPrice)}</p>
            <p className="text-xs text-muted-foreground">per traveller</p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Button asChild variant="default"><Link href={bookHref(f, cabin, pax)}>Select <ArrowRight /></Link></Button>
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted-foreground">
              <Checkbox checked={compared} onCheckedChange={onToggleCompare} disabled={!compared && compareDisabled} aria-label={`Compare ${f.flightNumber}`} /> Compare
            </label>
          </div>
        </div>
      </div>
    </article>
  );
}
