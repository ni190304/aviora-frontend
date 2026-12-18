"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { durationLabel, fmtTime, money } from "@/lib/utils/format";
import { bookHref } from "./flight-card";
import type { FlightInstanceResponse } from "@/types/api";
import type { CabinClassType } from "@/types/enums";

export function CompareDialog({ open, onOpenChange, flights, cabin, pax }: { open: boolean; onOpenChange: (o: boolean) => void; flights: FlightInstanceResponse[]; cabin: CabinClassType; pax: number }) {
  const cheapest = Math.min(...flights.map((f) => f.fare?.totalPrice ?? Infinity));
  const rows: [string, (f: FlightInstanceResponse) => React.ReactNode][] = [
    ["Airline", (f) => f.airlineName], ["Flight", (f) => f.flightNumber], ["Departs", (f) => `${fmtTime(f.departureDateTime)} ${f.departureAirport?.iataCode}`],
    ["Arrives", (f) => `${fmtTime(f.arrivalDateTime)} ${f.arrivalAirport?.iataCode}`], ["Duration", (f) => f.formattedDuration || durationLabel(f.departureDateTime, f.arrivalDateTime)],
    ["Aircraft", (f) => f.aircraftModal ?? "—"], ["Fare", (f) => f.fare?.name ?? "—"], ["Seats left", (f) => f.availableSeats ?? "—"],
    ["Price", (f) => <span className={`text-base font-extrabold ${(f.fare?.totalPrice ?? Infinity) === cheapest ? "text-success" : ""}`}>{money(f.fare?.totalPrice)}{(f.fare?.totalPrice ?? Infinity) === cheapest && flights.length > 1 && <span className="ml-1.5 text-xs font-semibold">lowest</span>}</span>],
  ];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="xl">
        <DialogHeader><DialogTitle>Compare flights</DialogTitle><DialogDescription>Side-by-side view of the options you selected.</DialogDescription></DialogHeader>
        <DialogBody>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-sm">
              <tbody className="divide-y">
                {rows.map(([label, fn]) => (
                  <tr key={label}><th scope="row" className="w-28 py-3 pr-3 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</th>
                    {flights.map((f) => <td key={f.id} className="py-3 pr-3 font-medium">{fn(f)}</td>)}</tr>
                ))}
                <tr><th /> {flights.map((f) => <td key={f.id} className="py-4 pr-3"><Button asChild size="sm"><Link href={bookHref(f, cabin, pax)}>Select</Link></Button></td>)}</tr>
              </tbody>
            </table>
          </div>
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
