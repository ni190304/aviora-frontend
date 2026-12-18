"use client";
import * as React from "react";
import { Check, Luggage, ShieldCheck, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/states";
import { Badge } from "@/components/ui/badge";
import { money } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { FlightCabinAncillaryResponse, FlightMealResponse } from "@/types/api";

function Row({ checked, disabled, onChange, icon: Icon, title, sub, right, id }: { checked: boolean; disabled?: boolean; onChange: () => void; icon: typeof Utensils; title: string; sub?: string | null; right: React.ReactNode; id: string }) {
  return (
    <label htmlFor={id} className={cn("flex cursor-pointer items-center gap-3 rounded-xl border bg-card p-3.5 transition", checked ? "border-primary bg-primary/5" : "hover:border-primary/40", disabled && "cursor-default opacity-90")}>
      {!disabled && <Checkbox id={id} checked={checked} onCheckedChange={onChange} />}
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-secondary text-primary"><Icon className="size-5" /></span>
      <span className="min-w-0 flex-1"><span className="block font-semibold leading-tight">{title}</span>{sub && <span className="block truncate text-xs text-muted-foreground">{sub}</span>}</span>
      <span className="shrink-0 text-right text-sm font-bold">{right}</span>
    </label>
  );
}

export function AddonsStep({ meals, mealsLoading, mealsError, ancillaries, ancLoading, ancError, mealIds, ancillaryIds, onMeals, onAncillaries, onBack, onNext }: {
  meals?: FlightMealResponse[]; mealsLoading: boolean; mealsError?: unknown; ancillaries?: FlightCabinAncillaryResponse[]; ancLoading: boolean; ancError?: unknown;
  mealIds: number[]; ancillaryIds: number[]; onMeals: (ids: number[]) => void; onAncillaries: (ids: number[]) => void; onBack: () => void; onNext: () => void;
}) {
  const flip = (list: number[], id: number) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const m = (meals ?? []).filter((x) => x.available !== false);
  const a = (ancillaries ?? []).filter((x) => x.available !== false);
  const baggage = a.filter((x) => x.ancillary.type === "BAGGAGE"), protect = a.filter((x) => x.ancillary.type === "TRAVEL_PROTECTION");
  const loading = mealsLoading || ancLoading;
  return (
    <div className="space-y-6">
      <div><h2 className="text-lg font-bold">Add-ons</h2><p className="text-sm text-muted-foreground">Optional extras offered by the airline for this flight. You can skip this step.</p></div>
      {loading ? <Skeleton className="h-48 rounded-xl" /> : (
        <>
          <section className="space-y-2"><h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground"><Utensils className="size-4" /> Meals</h3>
            {mealsError ? <ErrorState compact error={mealsError} title="Couldn't load meals" /> : m.length === 0 ? <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No meals are offered for this flight.</p> :
              m.map((x) => <Row key={x.id} id={`meal-${x.id}`} icon={Utensils} checked={mealIds.includes(x.id)} onChange={() => onMeals(flip(mealIds, x.id))} title={x.meal.name}
                sub={[x.meal.mealType, x.meal.dietaryRestriction, x.meal.requiresAdvanceBooking && `Book ${x.meal.advanceBookingHours ?? ""}h ahead`].filter(Boolean).join(" · ")} right={x.price ? money(x.price) : "Free"} />)}</section>
          <section className="space-y-2"><h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground"><Luggage className="size-4" /> Baggage & services</h3>
            {ancError ? <ErrorState compact error={ancError} title="Couldn't load services" /> : baggage.length === 0 ? <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No baggage add-ons are offered.</p> :
              baggage.map((x) => <Row key={x.id} id={`anc-${x.id}`} icon={Luggage} disabled={x.includedInFare} checked={x.includedInFare || ancillaryIds.includes(x.id)} onChange={() => onAncillaries(flip(ancillaryIds, x.id))}
                title={x.ancillary.name} sub={x.ancillary.description ?? x.ancillary.subType} right={x.includedInFare ? <Badge variant="success"><Check className="size-3" />Included</Badge> : money(x.price)} />)}</section>
          <section className="space-y-2"><h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-muted-foreground"><ShieldCheck className="size-4" /> Travel protection</h3>
            {protect.length === 0 ? <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">No insurance is offered for this flight.</p> :
              protect.map((x) => <div key={x.id} className="space-y-1.5"><Row id={`anc-${x.id}`} icon={ShieldCheck} disabled={x.includedInFare} checked={x.includedInFare || ancillaryIds.includes(x.id)} onChange={() => onAncillaries(flip(ancillaryIds, x.id))}
                title={x.ancillary.name} sub={x.ancillary.metadata?.protectionSummary ?? x.ancillary.description} right={x.includedInFare ? <Badge variant="success"><Check className="size-3" />Included</Badge> : money(x.price)} />
                {!!x.ancillary.coverages?.length && <ul className="ml-14 flex flex-wrap gap-1.5">{x.ancillary.coverages.filter((c) => c.active !== false).map((c) => <li key={c.id} className="rounded-md bg-muted px-2 py-0.5 text-xs">{c.name} · {money(c.coverageAmount)}</li>)}</ul>}</div>)}</section>
          {m.length === 0 && baggage.length === 0 && protect.length === 0 && !mealsError && !ancError && <EmptyState title="No add-ons for this flight" description="You can continue straight to review." />}
        </>
      )}
      <div className="flex justify-between"><Button variant="outline" size="lg" onClick={onBack}>Back</Button><Button size="lg" onClick={onNext}>Review booking</Button></div>
    </div>
  );
}
