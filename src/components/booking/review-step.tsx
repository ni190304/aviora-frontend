"use client";
import Link from "next/link";
import { Lock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Notice } from "@/components/common/states";
import { PriceBreakdown, type Totals } from "./summary";
import { humanize, fmtDate } from "@/lib/utils/format";
import type { PassengerForm } from "@/lib/validations/booking";
import type { FareResponse, FlightCabinAncillaryResponse, FlightMealResponse } from "@/types/api";

export function ReviewStep({ passengers, seatLabel, seatByPax, fare, meals, ancillaries, contact, totals, totalsLoading, totalsError, mealsListed, submitting, error, onBack, onPay, pax }: {
  passengers: PassengerForm[]; seatByPax: Record<number, number>; seatLabel: Record<number, string>; fare?: FareResponse; meals: FlightMealResponse[]; ancillaries: FlightCabinAncillaryResponse[];
  contact: { email: string; phone: string }; totals: Totals | null; totalsLoading: boolean; totalsError?: boolean; mealsListed: number; submitting: boolean; error?: string | null; onBack: () => void; onPay: () => void; pax: number;
}) {
  return (
    <div className="space-y-5">
      <div><h2 className="text-lg font-bold">Review & pay</h2><p className="text-sm text-muted-foreground">Check everything carefully. You&apos;ll be taken to Razorpay&apos;s secure page to pay.</p></div>
      <Card><CardHeader className="pb-2"><CardTitle>Passengers & seats</CardTitle></CardHeader><CardContent>
        <ul className="divide-y">{passengers.map((p, i) => (
          <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
            <span><span className="font-semibold">{p.firstName} {p.lastName}</span><span className="block text-xs text-muted-foreground">{humanize(p.gender)} · born {fmtDate(p.dateOfBirth, "d MMM yyyy")}</span></span>
            <span className="rounded-lg bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">Seat {seatLabel[seatByPax[i]] ?? "—"}</span></li>))}</ul>
        <p className="mt-2 border-t pt-3 text-xs text-muted-foreground">Contact: {contact.email} · {contact.phone}</p></CardContent></Card>
      {(meals.length > 0 || ancillaries.length > 0) && (
        <Card><CardHeader className="pb-2"><CardTitle>Add-ons</CardTitle></CardHeader><CardContent><ul className="space-y-1.5 text-sm">
          {meals.map((m) => <li key={`m${m.id}`}>🍽 {m.meal.name}</li>)}{ancillaries.map((a) => <li key={`a${a.id}`}>🧳 {a.ancillary.name}</li>)}</ul></CardContent></Card>)}
      <Card><CardHeader className="pb-2"><CardTitle>Price</CardTitle></CardHeader><CardContent>
        <PriceBreakdown fare={fare} pax={pax} totals={totals} loading={totalsLoading} mealsListed={mealsListed} />
        {totalsError && <p className="mt-2 text-xs text-destructive">We couldn&apos;t verify add-on prices. Please go back and retry.</p>}</CardContent></Card>
      {error && <Notice tone="danger" title="We couldn't start your payment">{error} {" "}<Link href="/bookings" className="font-semibold">Check My bookings</Link></Notice>}
      <div className="flex flex-col gap-3 rounded-xl border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 shrink-0 text-success" />Payments are handled by Razorpay. We never see your card details.</p>
        <div className="flex gap-2"><Button variant="outline" size="lg" onClick={onBack} disabled={submitting}>Back</Button>
          <Button variant="accent" size="lg" onClick={onPay} loading={submitting} disabled={!totals || totalsError}>{submitting ? "Creating booking…" : <><Lock /> Confirm & pay</>}</Button></div>
      </div>
    </div>
  );
}
