"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, Lock, Minus, Plane, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/input";
import { Combobox, type ComboOption } from "@/components/forms/combobox";
import { DatePicker } from "@/components/forms/date-picker";
import { Field } from "@/components/forms/field";
import { useAirports } from "@/lib/hooks/use-locations";
import { useAuthStore } from "@/store/auth-store";
import { CABIN_CLASSES, CABIN_LABEL, type CabinClassType } from "@/types/enums";
import { todayISO } from "@/lib/utils/format";
import { normalizeError } from "@/lib/api/errors";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";
import type { AirportResponse } from "@/types/api";

export const airportOption = (a: AirportResponse): ComboOption => ({
  value: a.id, label: `${a.city?.name ?? a.name} (${a.iataCode})`, sub: a.name, keywords: `${a.iataCode} ${a.city?.countryName ?? ""} ${a.name}`,
});

export interface SearchValues { from?: string; to?: string; date?: string; pax?: number; cabin?: CabinClassType }

export function FlightSearchForm({ initial, className }: { initial?: SearchValues; compact?: boolean; className?: string }) {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const hydrated = useAuthStore((s) => s.hydrated);
  const airports = useAirports();
  const [from, setFrom] = React.useState(initial?.from ?? "");
  const [to, setTo] = React.useState(initial?.to ?? "");
  const [date, setDate] = React.useState(initial?.date ?? "");
  const [pax, setPax] = React.useState(initial?.pax ?? 1);
  const [cabin, setCabin] = React.useState<CabinClassType>(initial?.cabin ?? "ECONOMY");
  const [err, setErr] = React.useState<string | null>(null);
  React.useEffect(() => { if (initial?.to) setTo(initial.to); }, [initial?.to]);

  const options = React.useMemo(() => (airports.data ?? []).map(airportOption), [airports.data]);
  const needsLogin = !token && hydrated && airports.isError && normalizeError(airports.error).status === 401;
  const failed = airports.isError && !needsLogin;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) return setErr("Choose both an origin and a destination airport.");
    if (from === to) return setErr("Origin and destination must be different.");
    if (!date) return setErr("Choose a departure date.");
    if (date < todayISO()) return setErr("Departure date can't be in the past.");
    setErr(null);
    router.push(`/flights?${new URLSearchParams({ from, to, date, pax: String(pax), cabin })}`);
  };

  if (needsLogin) {
    return (
      <div className={cn("rounded-2xl border bg-card p-6 text-center shadow-lift sm:p-8", className)}>
        <span className="mx-auto mb-3 grid size-12 place-items-center rounded-full bg-secondary text-primary"><Lock className="size-5" /></span>
        <h3 className="text-lg font-bold">Sign in to search flights</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">Flight search and airport data are available to signed-in travellers. It only takes a minute to create an account.</p>
        <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
          <Button asChild variant="accent" size="lg"><Link href="/register">Create free account</Link></Button>
          <Button asChild variant="outline" size="lg"><Link href="/login?redirect=/">Sign in</Link></Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={cn("rounded-2xl border bg-card p-4 shadow-lift sm:p-5", className)} aria-label="Flight search">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <Field label="From" htmlFor="from" className="lg:col-span-4">
          {airports.isLoading ? <Skeleton className="h-10" /> : <Combobox id="from" options={options} value={from} onChange={(v) => setFrom(String(v ?? ""))} placeholder="Origin airport" searchPlaceholder="City, airport or code" disabled={failed} />}
        </Field>
        <div className="flex items-end justify-center sm:col-span-2 lg:col-span-1">
          <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label="Swap origin and destination" onClick={() => { setFrom(to); setTo(from); }}><ArrowLeftRight className="rotate-90 lg:rotate-0" /></Button>
        </div>
        <Field label="To" htmlFor="to" className="lg:col-span-4">
          {airports.isLoading ? <Skeleton className="h-10" /> : <Combobox id="to" options={options} value={to} onChange={(v) => setTo(String(v ?? ""))} placeholder="Destination airport" searchPlaceholder="City, airport or code" disabled={failed} />}
        </Field>
        <Field label="Departure" htmlFor="date" className="lg:col-span-3"><DatePicker id="date" min={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        <Field label="Passengers" htmlFor="pax" className="lg:col-span-4">
          <div className="flex h-10 items-center justify-between rounded-lg border border-input bg-card px-1">
            <Button type="button" variant="ghost" size="icon" className="size-8" disabled={pax <= 1} onClick={() => setPax((p) => Math.max(1, p - 1))} aria-label="Fewer passengers"><Minus /></Button>
            <span id="pax" className="text-sm font-semibold" aria-live="polite">{pax} {pax === 1 ? "adult" : "passengers"}</span>
            <Button type="button" variant="ghost" size="icon" className="size-8" disabled={pax >= 9} onClick={() => setPax((p) => Math.min(9, p + 1))} aria-label="More passengers"><Plus /></Button>
          </div>
        </Field>
        <Field label="Cabin" htmlFor="cabin" className="lg:col-span-4">
          <NativeSelect id="cabin" value={cabin} onChange={(e) => setCabin(e.target.value as CabinClassType)}>
            {CABIN_CLASSES.map((c) => <option key={c} value={c}>{CABIN_LABEL[c]}</option>)}
          </NativeSelect>
        </Field>
        <div className="flex items-end sm:col-span-2 lg:col-span-4"><Button type="submit" variant="accent" size="lg" className="w-full"><Search /> Search flights</Button></div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5"><Plane className="size-3.5 -rotate-45" /> One-way flights</span>
        {err && <span role="alert" className="font-semibold text-destructive">{err}</span>}
        {failed && <span role="alert" className="font-semibold text-destructive">{normalizeError(airports.error).message}</span>}
      </div>
    </form>
  );
}
