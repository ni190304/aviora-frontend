"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState, Notice } from "@/components/common/states";
import { Stepper } from "@/components/booking/stepper";
import { FareStep } from "@/components/booking/fare-step";
import { PassengersStep } from "@/components/booking/passengers-step";
import { SeatStep } from "@/components/booking/seat-step";
import { AddonsStep } from "@/components/booking/addons-step";
import { ReviewStep } from "@/components/booking/review-step";
import { FlightMini, PriceBreakdown, computeTotals } from "@/components/booking/summary";
import { useAddonPricing, useCabinAncillaries, useCabinClassByName, useCreateBooking, useFares, useFlightInstance, useFlightMealsFor, useSeatCabin } from "@/lib/hooks/use-booking-flow";
import { useBookingStore, pendingCheckout } from "@/store/booking-store";
import { useAuthStore } from "@/store/auth-store";
import { CABIN_CLASSES, type CabinClassType } from "@/types/enums";
import { errorMessage } from "@/lib/api/errors";
import type { BookingRequest } from "@/types/api";
import type { PassengersFormValues } from "@/lib/validations/booking";

const STEPS = ["Fare", "Passengers", "Seats", "Add-ons", "Review & pay"];

function Wizard() {
  const router = useRouter();
  const sp = useSearchParams();
  const instanceId = Number(sp.get("instance")), pax = Math.min(9, Math.max(1, Number(sp.get("pax") || 1)));
  const cabinParam = sp.get("cabin") as CabinClassType;
  const valid = !!instanceId && CABIN_CLASSES.includes(cabinParam);

  const draft = useBookingStore();
  const user = useAuthStore((s) => s.user);
  const [mounted, setMounted] = React.useState(false);
  const [payError, setPayError] = React.useState<string | null>(null);
  const submitting = React.useRef(false);
  React.useEffect(() => { setMounted(true); }, []);
  React.useEffect(() => { if (valid) draft.start(instanceId, cabinParam, pax); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [valid, instanceId, cabinParam, pax]);

  const instance = useFlightInstance(valid ? instanceId : undefined);
  const f = instance.data;
  const cabinClass = useCabinClassByName(f?.aircraftId, cabinParam);
  const fares = useFares(f?.flightId, cabinClass.data?.id);
  const seatCabin = useSeatCabin(valid ? instanceId : undefined, cabinClass.data?.id);
  const mealsQ = useFlightMealsFor(f?.flightId);
  const ancQ = useCabinAncillaries(f?.flightId, cabinClass.data?.id);
  const fare = fares.data?.find((x) => x.id === draft.fareId);

  const seatIds = Object.values(draft.seatByPax);
  const chosenMeals = (mealsQ.data ?? []).filter((m) => draft.mealIds.includes(m.id));
  const chosenAnc = (ancQ.data ?? []).filter((a) => draft.ancillaryIds.includes(a.id));
  const addon = useAddonPricing(seatIds, draft.ancillaryIds, draft.mealIds);
  const totals = computeTotals(fare, pax, addon.data);
  const mealsListed = chosenMeals.reduce((t, m) => t + (m.price ?? 0), 0);
  const create = useCreateBooking();

  const step = Math.min(draft.step, STEPS.length - 1);
  const go = (s: number) => { draft.patch({ step: s }); window.scrollTo({ top: 0, behavior: "smooth" }); };

  if (!valid) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState title="No flight selected" description="Search for a flight and choose one to start booking." action={<Button asChild><Link href="/#search">Search flights</Link></Button>} /></div>;
  if (!mounted || instance.isLoading || cabinClass.isLoading) return <div className="mx-auto max-w-6xl space-y-4 px-4 py-10"><Skeleton className="h-12" /><Skeleton className="h-96" /></div>;
  if (instance.isError) return <div className="mx-auto max-w-3xl px-4 py-16"><ErrorState error={instance.error} onRetry={() => instance.refetch()} title="We couldn't load this flight" /></div>;
  if (!f) return null;
  if (!cabinClass.data) return <div className="mx-auto max-w-3xl px-4 py-16"><EmptyState icon={AlertTriangle} title="Cabin not available" description="This flight's aircraft doesn't have the selected cabin configured." action={<Button asChild variant="outline"><Link href="/#search">Back to search</Link></Button>} /></div>;
  const bookable = f.status === "SCHEDULED" && f.isActive !== false;

  const prefill = (): PassengersFormValues["passengers"] => {
    if (draft.passengers.length) return draft.passengers;
    const [first, ...rest] = (user?.fullName ?? "").split(" ");
    return [{ firstName: first ?? "", lastName: rest.join(" "), email: user?.email ?? "", phone: /^\+[0-9]{5,17}$/.test(user?.phone ?? "") ? user!.phone! : "", dateOfBirth: "", gender: "MALE", nationality: "" }];
  };

  const pay = async () => {
    if (submitting.current || !fare || !totals) return;
    submitting.current = true; setPayError(null);
    const body: BookingRequest = {
      flightId: f.flightId, flightInstanceId: f.id, cabinClass: cabinParam, fareId: fare.id,
      passengers: draft.passengers.map((p, i) => ({ firstName: p.firstName, lastName: p.lastName, email: p.email, phone: p.phone, dateOfBirth: p.dateOfBirth, gender: p.gender, nationality: p.nationality || undefined, seatInstanceId: draft.seatByPax[i]! })),
      contactInfo: { email: draft.contactEmail, phone: draft.contactPhone },
      ancillaryIds: draft.ancillaryIds, mealIds: draft.mealIds, seatNumbers: seatIds.map((id) => draft.seatLabel[id]).filter(Boolean),
    };
    try {
      const res = await create.mutateAsync(body);
      if (res.success === false || !res.checkoutUrl) { setPayError(res.message || "The payment provider didn't return a checkout link."); submitting.current = false; return; }
      pendingCheckout.set({ paymentId: res.paymentId, transactionId: res.transactionId, amount: res.amount, instanceId: f.id, createdAt: Date.now(), checkoutUrl: res.checkoutUrl });
      draft.reset(); // the booking now exists; never re-submit this draft
      window.location.assign(res.checkoutUrl);
    } catch (e) { setPayError(errorMessage(e)); submitting.current = false; }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6"><Stepper steps={STEPS} current={step} onJump={go} /></div>
      {!bookable && <Notice tone="warning" className="mb-5" title="This flight can't be booked right now">Its status is {f.status.toLowerCase()}. <Link href="/#search" className="font-semibold">Search other flights</Link>.</Notice>}
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div className="min-w-0">
          {step === 0 && <FareStep fares={fares.data} loading={fares.isLoading} selectedId={draft.fareId} onSelect={(id) => draft.patch({ fareId: id })} onNext={() => go(1)} />}
          {step === 1 && <PassengersStep count={pax} passengers={prefill()} contactEmail={draft.contactEmail || user?.email || ""} contactPhone={draft.contactPhone} onBack={() => go(0)}
            onSubmit={(v) => { draft.patch({ passengers: v.passengers, contactEmail: v.contactEmail, contactPhone: v.contactPhone, seatByPax: {}, seatLabel: {} }); go(2); }} />}
          {step === 2 && <SeatStep cabin={seatCabin.data} loading={seatCabin.isLoading} error={seatCabin.error} refetching={seatCabin.isFetching} onRetry={() => seatCabin.refetch()} passengers={draft.passengers}
            seatByPax={draft.seatByPax} seatLabel={draft.seatLabel} onChange={(a, b) => draft.patch({ seatByPax: a, seatLabel: b })} onBack={() => go(1)} onNext={() => go(3)} />}
          {step === 3 && <AddonsStep meals={mealsQ.data} mealsLoading={mealsQ.isLoading} mealsError={mealsQ.error} ancillaries={ancQ.data} ancLoading={ancQ.isLoading} ancError={ancQ.error}
            mealIds={draft.mealIds} ancillaryIds={draft.ancillaryIds} onMeals={(ids) => draft.patch({ mealIds: ids })} onAncillaries={(ids) => draft.patch({ ancillaryIds: ids })} onBack={() => go(2)} onNext={() => go(4)} />}
          {step === 4 && <ReviewStep passengers={draft.passengers} seatByPax={draft.seatByPax} seatLabel={draft.seatLabel} fare={fare} meals={chosenMeals} ancillaries={chosenAnc} contact={{ email: draft.contactEmail, phone: draft.contactPhone }}
            totals={totals} totalsLoading={addon.isLoading} totalsError={addon.isError} mealsListed={mealsListed} submitting={create.isPending} error={payError} onBack={() => go(3)} onPay={bookable ? pay : () => setPayError("This flight can't be booked right now.")} pax={pax} />}
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card><CardContent className="space-y-5 p-5"><FlightMini f={f} cabin={cabinParam} /><div className="border-t pt-4"><PriceBreakdown fare={fare} pax={pax} totals={totals} loading={!!fare && addon.isLoading} mealsListed={mealsListed} /></div></CardContent></Card>
        </aside>
      </div>
    </div>
  );
}
export default function NewBookingPage() { return <React.Suspense><Wizard /></React.Suspense>; }
