"use client";
import * as React from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/common/states";
import { BookingDetails } from "@/components/booking/booking-details";
import { useBookingDetail } from "@/lib/hooks/use-booking-flow-detail";
import { useVerifyPayment } from "@/lib/hooks/use-booking-flow";
import { pendingCheckout } from "@/store/booking-store";
import { useQueryClient } from "@tanstack/react-query";

/**
 * Razorpay redirects here (…/booking-success/{bookingId}?razorpay_payment_id=…&razorpay_payment_link_status=…).
 * We NEVER trust the redirect itself: success is shown only after the backend verified the payment with Razorpay.
 */
function Inner() {
  const { bookingId } = useParams<{ bookingId: string }>();
  const id = Number(bookingId);
  const sp = useSearchParams();
  const paymentId = sp.get("razorpay_payment_id");
  const qc = useQueryClient();
  const verify = useVerifyPayment();
  const [attempts, setAttempts] = React.useState(0);
  const [verifyDone, setVerifyDone] = React.useState(!paymentId);
  const started = React.useRef(false);

  const runVerify = React.useCallback(() => {
    if (!paymentId) return;
    verify.mutate(paymentId, {
      onSuccess: () => { sessionStorage.setItem(`verified:${paymentId}`, "1"); setVerifyDone(true); pendingCheckout.clear(); },
      onError: () => setVerifyDone(true),
    });
  }, [paymentId, verify]);

  React.useEffect(() => {
    if (started.current || !paymentId) return;
    started.current = true;
    if (sessionStorage.getItem(`verified:${paymentId}`)) { setVerifyDone(true); return; } // already verified in this session (page refresh)
    runVerify();
  }, [paymentId, runVerify]);

  const settled = (b?: string, p?: string) => b === "CONFIRMED" || b === "CANCELLED" || p === "SUCCESS" || p === "FAILED";
  const [poll, setPoll] = React.useState<number | false>(2500);
  const { booking, instance, payment } = useBookingDetail(Number.isFinite(id) ? id : undefined, { refetchInterval: verifyDone ? poll : false });
  const b = booking.data, p = payment.data;
  const isSettled = settled(b?.status, p?.status);
  React.useEffect(() => { if (!verifyDone) return; if (isSettled) setPoll(false); }, [isSettled, verifyDone]);
  React.useEffect(() => { if (!verifyDone || isSettled) return; const t = setInterval(() => setAttempts((a) => a + 1), 2500); return () => clearInterval(t); }, [verifyDone, isSettled]);
  React.useEffect(() => { if (attempts >= 10) setPoll(false); }, [attempts]);
  React.useEffect(() => { if (isSettled) qc.invalidateQueries({ queryKey: ["bookings"] }); }, [isSettled, qc]);

  const outcome: "success" | "failed" | "pending" | "verifying" =
    !verifyDone ? "verifying" : b?.status === "CONFIRMED" || p?.status === "SUCCESS" ? "success" : b?.status === "CANCELLED" || p?.status === "FAILED" ? "failed" : "pending";
  const verifyFailed = verify.isError;

  if (booking.isLoading && !b) return <div className="mx-auto max-w-3xl space-y-4 px-4 py-12"><Skeleton className="h-40" /><Skeleton className="h-64" /></div>;
  if (booking.isError && !b) return <div className="mx-auto max-w-3xl px-4 py-12"><ErrorState error={booking.error} onRetry={() => booking.refetch()} title="We couldn't load your booking" /></div>;

  const hero = {
    verifying: { Icon: Clock, tone: "bg-info/12 text-info", title: "Confirming your payment…", sub: "Please don't close this page." },
    success: { Icon: CheckCircle2, tone: "bg-success/12 text-success", title: "Booking confirmed!", sub: "Your payment was received. Have a wonderful trip." },
    failed: { Icon: XCircle, tone: "bg-destructive/10 text-destructive", title: "Payment unsuccessful", sub: "Your payment didn't go through and the booking was not confirmed." },
    pending: { Icon: Clock, tone: "bg-warning/15 text-warning", title: "Payment pending", sub: verifyFailed ? "We couldn't confirm your payment automatically. If money was deducted it will be reconciled — check again shortly." : "We're still waiting for confirmation from the payment provider." },
  }[outcome];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div className="rounded-2xl border bg-card p-6 text-center shadow-soft sm:p-8" aria-live="polite">
        <span className={`mx-auto grid size-16 place-items-center rounded-full ${hero.tone}`}><hero.Icon className="size-8" /></span>
        <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">{hero.title}</h1><p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">{hero.sub}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {(outcome === "pending" || verifyFailed) && <Button variant="outline" onClick={() => { if (verifyFailed) { verify.reset(); setVerifyDone(false); runVerify(); } booking.refetch(); payment.refetch(); setAttempts(0); setPoll(2500); }}><RefreshCw /> Check again</Button>}
          <Button asChild><Link href="/bookings">My bookings</Link></Button>
          {outcome === "failed" && <Button asChild variant="accent"><Link href="/#search">Search again</Link></Button>}
        </div>
      </div>
      {b && <BookingDetails booking={b} instance={instance.data} instanceLoading={instance.isLoading} payment={p} />}
    </div>
  );
}
export default function BookingSuccessPage() { return <React.Suspense><Inner /></React.Suspense>; }
