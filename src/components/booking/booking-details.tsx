"use client";
import { CalendarClock, Mail, Phone, Ticket, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/status-badge";
import { FlightMini } from "./summary";
import { Skeleton } from "@/components/ui/skeleton";
import { fmtInstant, humanize, money } from "@/lib/utils/format";
import type { BookingResponse, FlightInstanceResponse, PaymentDTO } from "@/types/api";
import type { CabinClassType } from "@/types/enums";

export function BookingDetails({ booking: b, instance, instanceLoading, payment, cabin }: {
  booking: BookingResponse; instance?: FlightInstanceResponse; instanceLoading?: boolean; payment?: PaymentDTO | null; cabin?: CabinClassType;
}) {
  const payStatus = payment?.status ?? b.paymentStatus;
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Booking reference</p><p className="font-mono text-2xl font-extrabold tracking-wider">{b.bookingReference}</p></div>
          <div className="flex gap-2"><StatusBadge status={b.status} />{payStatus && <StatusBadge status={payStatus} label={`Payment ${humanize(payStatus)}`} />}</div>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-1 text-sm text-muted-foreground">
            <p className="flex items-center gap-2"><CalendarClock className="size-4" />Booked {fmtInstant(b.bookingDate)}</p>
            {b.contactInfo?.email && <p className="flex items-center gap-2"><Mail className="size-4" />{b.contactInfo.email}</p>}
            {b.contactInfo?.phone && <p className="flex items-center gap-2"><Phone className="size-4" />{b.contactInfo.phone}</p>}
            {payment?.amount != null && <p className="pt-2 text-foreground">Amount paid / due <strong className="text-lg tabular-nums">{money(payment.amount)}</strong></p>}
          </div>
          <div>{instanceLoading ? <Skeleton className="h-24" /> : instance ? <FlightMini f={instance} cabin={cabin ?? instance.fare?.cabinClass ?? "ECONOMY"} /> : <p className="text-sm text-muted-foreground">Flight details are unavailable right now.</p>}</div>
        </CardContent>
      </Card>
      <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2"><Users className="size-4" /> Passengers</CardTitle></CardHeader>
        <CardContent>{b.passengers?.length ? <ul className="divide-y">{b.passengers.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"><span className="font-semibold">{p.fullName ?? `${p.firstName} ${p.lastName}`}</span><span className="text-xs text-muted-foreground">{[p.email, p.phone].filter(Boolean).join(" · ")}</span></li>))}</ul> : <p className="text-sm text-muted-foreground">No passenger details returned.</p>}</CardContent></Card>
      <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2"><Ticket className="size-4" /> Tickets</CardTitle></CardHeader>
        <CardContent>{b.tickets?.length ? <ul className="grid gap-2 sm:grid-cols-2">{b.tickets.map((t) => (
          <li key={t.id} className="rounded-xl border border-dashed bg-secondary/40 p-3 text-sm"><p className="font-mono font-bold">{t.ticketNumber}</p><p className="text-xs text-muted-foreground">{[t.passengerFirstName, t.passengerLastName].filter(Boolean).join(" ")}</p><div className="mt-1.5"><StatusBadge status={t.status} /></div></li>))}</ul>
          : <p className="text-sm text-muted-foreground">Tickets are issued once payment is confirmed.</p>}</CardContent></Card>
    </div>
  );
}
