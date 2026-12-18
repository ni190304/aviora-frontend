"use client";
import * as React from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, Plane, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState, ErrorState, Notice } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { PageHeader } from "@/components/common/page-header";
import { useCancelBooking, useMyBookings, type EnrichedBooking } from "@/lib/hooks/use-my-bookings";
import { useRetryPayment } from "@/lib/hooks/use-booking-flow";
import { useAuthStore } from "@/store/auth-store";
import { fmtDate, fmtInstant, fmtTime, money } from "@/lib/utils/format";
import { pendingCheckout } from "@/store/booking-store";
import { toast } from "sonner";

type Tab = "upcoming" | "past" | "pending" | "cancelled";
const tabOf = (r: EnrichedBooking): Tab =>
  r.booking.status === "CANCELLED" ? "cancelled" : r.booking.status === "PENDING" ? "pending" : r.upcoming === false || r.booking.status === "COMPLETED" ? "past" : "upcoming";

function Row({ r, onCancel, onPay, paying }: { r: EnrichedBooking; onCancel: () => void; onPay: () => void; paying: boolean }) {
  const { booking: b, instance: i, payment } = r;
  const canCancel = (b.status === "PENDING" || b.status === "CONFIRMED") && r.upcoming !== false;
  const canPay = b.status === "PENDING" && payment?.amount != null && payment.status !== "SUCCESS";
  return (
    <Card className="overflow-hidden">
      <div className="grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-sm font-bold tracking-wider">{b.bookingReference}</span><StatusBadge status={b.status} />{payment && <StatusBadge status={payment.status} label={`Payment ${payment.status.toLowerCase()}`} />}</div>
          {r.instanceLoading ? <Skeleton className="h-12" /> : i ? (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <div className="flex items-center gap-3"><div><p className="text-xl font-extrabold tabular-nums">{fmtTime(i.departureDateTime)}</p><p className="text-sm font-semibold">{i.departureAirport?.iataCode}</p></div><Plane className="size-4 text-primary" /><div><p className="text-xl font-extrabold tabular-nums">{fmtTime(i.arrivalDateTime)}</p><p className="text-sm font-semibold">{i.arrivalAirport?.iataCode}</p></div></div>
              <div className="text-sm"><p className="font-semibold">{i.airlineName} · {i.flightNumber}</p><p className="text-xs text-muted-foreground">{fmtDate(i.departureDateTime)}</p></div>
            </div>
          ) : <p className="text-sm text-muted-foreground">Flight details unavailable · booked {fmtInstant(b.bookingDate)}</p>}
          <p className="text-xs text-muted-foreground">{b.totalPassengers ?? b.passengers?.length ?? 0} passenger(s){payment?.amount != null && <> · {money(payment.amount)}</>}</p>
        </div>
        <div className="flex flex-wrap gap-2 md:flex-col md:items-stretch">
          <Button asChild variant="outline" size="sm"><Link href={`/bookings/${b.id}`}>Details <ArrowRight /></Link></Button>
          {canPay && <Button size="sm" variant="accent" onClick={onPay} loading={paying}><CreditCard /> Complete payment</Button>}
          {canCancel && <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={onCancel}>Cancel booking</Button>}
        </div>
      </div>
    </Card>
  );
}

export default function MyBookingsPage() {
  const q = useMyBookings();
  const cancel = useCancelBooking();
  const retry = useRetryPayment();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = React.useState<Tab>("upcoming");
  const [target, setTarget] = React.useState<EnrichedBooking | null>(null);
  const [payingId, setPayingId] = React.useState<number | null>(null);
  const counts = q.rows.reduce<Record<Tab, number>>((a, r) => { a[tabOf(r)]++; return a; }, { upcoming: 0, past: 0, pending: 0, cancelled: 0 });
  const shown = q.rows.filter((r) => tabOf(r) === tab);

  const pay = (r: EnrichedBooking) => {
    if (!user?.id || r.payment?.amount == null) return;
    setPayingId(r.booking.id);
    retry.mutate({ userId: user.id, bookingId: r.booking.id, gateway: "RAZORPAY", amount: r.payment.amount, description: `Booking ${r.booking.bookingReference}` }, {
      onSuccess: (res) => {
        if (res.success === false || !res.checkoutUrl) { toast.error("Couldn't restart payment", { description: res.message }); setPayingId(null); return; }
        pendingCheckout.set({ paymentId: res.paymentId, transactionId: res.transactionId, amount: res.amount, createdAt: Date.now(), checkoutUrl: res.checkoutUrl });
        window.location.assign(res.checkoutUrl);
      },
      onError: () => setPayingId(null),
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <PageHeader eyebrow="Your trips" title="My bookings" description="Upcoming and past journeys, with ticket and payment status." actions={<Button asChild variant="accent"><Link href="/#search">Book a flight</Link></Button>} />
      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList>{(["upcoming", "pending", "past", "cancelled"] as Tab[]).map((t) => <TabsTrigger key={t} value={t} className="capitalize">{t === "pending" ? "Awaiting payment" : t}<span className="rounded-full bg-muted-foreground/15 px-1.5 text-[11px]">{counts[t]}</span></TabsTrigger>)}</TabsList>
      </Tabs>
      <div className="mt-5 space-y-4">
        {q.isLoading ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-36 rounded-xl" />)
          : q.isError ? <ErrorState error={q.error} onRetry={() => q.refetch()} title="We couldn't load your bookings" />
          : shown.length === 0 ? <EmptyState icon={Ticket} title={q.rows.length === 0 ? "No bookings yet" : `No ${tab === "pending" ? "bookings awaiting payment" : tab + " bookings"}`} description={q.rows.length === 0 ? "When you book a flight it will show up here." : undefined} action={q.rows.length === 0 ? <Button asChild><Link href="/#search">Search flights</Link></Button> : undefined} />
          : <>
              {tab === "pending" && <Notice tone="warning" title="Unpaid bookings">These bookings are reserved but not confirmed until payment succeeds.</Notice>}
              {shown.map((r) => <Row key={r.booking.id} r={r} onCancel={() => setTarget(r)} onPay={() => pay(r)} paying={payingId === r.booking.id} />)}
            </>}
      </div>
      <ConfirmDialog open={!!target} onOpenChange={(o) => !o && setTarget(null)} destructive title="Cancel this booking?" confirmLabel="Yes, cancel booking" loading={cancel.isPending}
        description={<>Booking <strong>{target?.booking.bookingReference}</strong> will be cancelled. Refunds, if any, are processed by the airline according to the fare rules.</>}
        onConfirm={() => { if (target) cancel.mutate(target.booking.id, { onSuccess: () => setTarget(null) }); }} />
    </div>
  );
}
