"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeftRight, GitCompare, Lock, PlaneTakeoff, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/states";
import { Pagination } from "@/components/tables/data-table";
import { FlightSearchForm } from "@/components/flights/search-form";
import { FlightCard } from "@/components/flights/flight-card";
import { CompareDialog } from "@/components/flights/compare-dialog";
import { useFlightSearch } from "@/lib/hooks/use-flight-search";
import { useAirlineDropdown, useAirports } from "@/lib/hooks/use-locations";
import { normalizeError } from "@/lib/api/errors";
import { useAuthStore } from "@/store/auth-store";
import { fmtDate } from "@/lib/utils/format";
import { CABIN_CLASSES, CABIN_LABEL, type CabinClassType } from "@/types/enums";
import type { FlightSearchParams } from "@/types/api";

const SIZE = 10;
const TIMES = ["any", "morning", "afternoon", "evening", "night"] as const;
const TIME_HINT: Record<string, string> = { morning: "06–12", afternoon: "12–18", evening: "18–21", night: "21–06" };

function parse(sp: URLSearchParams): { params: FlightSearchParams | null; sort: string; order: string; page: number } {
  const from = Number(sp.get("from")), to = Number(sp.get("to")), pax = Number(sp.get("pax") || 1);
  const cabin = sp.get("cabin") as CabinClassType, date = sp.get("date");
  const page = Math.max(0, Number(sp.get("page") || 0));
  const sort = sp.get("sort") || "departure", order = sp.get("order") || "asc";
  if (!from || !to || !date || !CABIN_CLASSES.includes(cabin)) return { params: null, sort, order, page };
  const minP = sp.get("min"), maxP = sp.get("max"), dur = Number(sp.get("dur") || 0);
  const serverSort = ["departure", "arrival", "duration"].includes(sort) ? sort : undefined;
  return {
    sort, order, page,
    params: {
      departureAirportId: from, arrivalAirportId: to, departureDate: date, passengers: pax > 0 ? pax : 1, cabinClass: cabin,
      airlines: sp.get("airlines") ? sp.get("airlines")!.split(",").map(Number).filter(Boolean) : undefined,
      // backend applies the price filter only when BOTH bounds are present
      ...(minP || maxP ? { minPrice: Number(minP || 0), maxPrice: Number(maxP || 10_000_000) } : {}),
      departureTimeRange: sp.get("dep") || undefined, arrivalTimeRange: sp.get("arr") || undefined,
      maxDuration: dur ? dur * 60 : undefined, sortBy: serverSort, sortOrder: serverSort ? order : undefined, page, size: SIZE,
    },
  };
}

function Results() {
  const router = useRouter(), path = usePathname(), sp = useSearchParams();
  const { token } = useAuthStore();
  const { params, sort, order, page } = React.useMemo(() => parse(new URLSearchParams(sp.toString())), [sp]);
  const q = useFlightSearch(params);
  const airports = useAirports(); const airlines = useAirlineDropdown();
  const [compare, setCompare] = React.useState<number[]>([]);
  const [cmpOpen, setCmpOpen] = React.useState(false);
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  const set = (patch: Record<string, string | null>, resetPage = true) => {
    const n = new URLSearchParams(sp.toString());
    for (const [k, v] of Object.entries(patch)) (v === null || v === "" ? n.delete(k) : n.set(k, v));
    if (resetPage) n.delete("page");
    router.replace(`${path}?${n}`, { scroll: false });
  };
  const apt = (id?: number) => airports.data?.find((a) => a.id === id);
  const from = apt(params?.departureAirportId), to = apt(params?.arrivalAirportId);

  const rows = React.useMemo(() => {
    const c = q.data?.content ?? [];
    if (sort !== "price") return c;
    return [...c].sort((a, b) => ((a.fare?.totalPrice ?? Infinity) - (b.fare?.totalPrice ?? Infinity)) * (order === "desc" ? -1 : 1));
  }, [q.data, sort, order]);
  const compared = rows.filter((f) => compare.includes(f.id));
  const activeAirlines = params?.airlines ?? [];
  const toggleAirline = (id: number) => set({ airlines: (activeAirlines.includes(id) ? activeAirlines.filter((x) => x !== id) : [...activeAirlines, id]).join(",") || null });
  const filterCount = [params?.airlines?.length, params?.minPrice != null, params?.departureTimeRange, params?.arrivalTimeRange, params?.maxDuration].filter(Boolean).length;
  const err = q.error ? normalizeError(q.error) : null;

  if (!params) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState icon={PlaneTakeoff} title="Start a flight search" description="Choose where you're flying from and to, and when." action={<Button asChild><Link href="/#search">Go to search</Link></Button>} />
      </div>
    );
  }

  const Filters = (
    <div className="space-y-6">
      <fieldset className="space-y-2"><legend className="mb-1 text-sm font-bold">Departure time</legend>
        <div className="flex flex-wrap gap-1.5">{TIMES.map((t) => <button key={t} onClick={() => set({ dep: t === "any" ? null : t })} aria-pressed={(params.departureTimeRange ?? "any") === t}
          className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize transition ${(params.departureTimeRange ?? "any") === t ? "border-primary bg-primary text-white" : "hover:bg-muted"}`}>{t}{TIME_HINT[t] && <span className="ml-1 opacity-70">{TIME_HINT[t]}</span>}</button>)}</div></fieldset>
      <fieldset className="space-y-2"><legend className="mb-1 text-sm font-bold">Arrival time</legend>
        <div className="flex flex-wrap gap-1.5">{TIMES.map((t) => <button key={t} onClick={() => set({ arr: t === "any" ? null : t })} aria-pressed={(params.arrivalTimeRange ?? "any") === t}
          className={`rounded-full border px-3 py-1 text-xs font-semibold capitalize transition ${(params.arrivalTimeRange ?? "any") === t ? "border-primary bg-primary text-white" : "hover:bg-muted"}`}>{t}</button>)}</div></fieldset>
      <div className="space-y-2"><p className="text-sm font-bold">Price range (₹)</p>
        <div className="grid grid-cols-2 gap-2"><Input inputMode="numeric" placeholder="Min" defaultValue={sp.get("min") ?? ""} aria-label="Minimum price" onBlur={(e) => set({ min: e.target.value.replace(/\D/g, "") || null })} />
          <Input inputMode="numeric" placeholder="Max" defaultValue={sp.get("max") ?? ""} aria-label="Maximum price" onBlur={(e) => set({ max: e.target.value.replace(/\D/g, "") || null })} /></div></div>
      <div className="space-y-2"><p className="text-sm font-bold">Max duration (hours)</p>
        <Input inputMode="numeric" placeholder="Any" defaultValue={sp.get("dur") ?? ""} aria-label="Maximum duration in hours" onBlur={(e) => set({ dur: e.target.value.replace(/\D/g, "") || null })} /></div>
      <div className="space-y-2"><p className="text-sm font-bold">Airlines</p>
        {airlines.isLoading ? <Skeleton className="h-16" /> : (airlines.data ?? []).length === 0 ? <p className="text-xs text-muted-foreground">No airlines available.</p> :
          <ul className="space-y-2">{airlines.data!.map((a) => <li key={a.id}><label className="flex cursor-pointer items-center gap-2.5 text-sm"><Checkbox checked={activeAirlines.includes(a.id)} onCheckedChange={() => toggleAirline(a.id)} />{a.name}<span className="text-xs text-muted-foreground">{a.iataCode}</span></label></li>)}</ul>}</div>
      {filterCount > 0 && <Button variant="outline" size="sm" className="w-full" onClick={() => set({ dep: null, arr: null, min: null, max: null, dur: null, airlines: null })}><X /> Clear filters</Button>}
    </div>
  );

  return (
    <>
      <div className="hero-sky pb-28 pt-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-widest text-sky">Flight search</p>
          <h1 className="mt-1 flex flex-wrap items-center gap-x-3 text-2xl font-extrabold sm:text-3xl">
            {from?.city?.name ?? from?.iataCode ?? "Origin"} <ArrowLeftRight className="size-5 text-sky" /> {to?.city?.name ?? to?.iataCode ?? "Destination"}
          </h1>
          <p className="mt-1 text-sm text-white/75">{fmtDate(params.departureDate)} · {params.passengers} {params.passengers === 1 ? "passenger" : "passengers"} · {CABIN_LABEL[params.cabinClass]}</p>
        </div>
      </div>
      <div className="relative z-10 mx-auto -mt-20 max-w-7xl px-4 sm:px-6">
        <FlightSearchForm compact initial={{ from: String(params.departureAirportId), to: String(params.arrivalAirportId), date: params.departureDate, pax: params.passengers, cabin: params.cabinClass }} />
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_1fr]">
        <aside className="hidden self-start rounded-2xl border bg-card p-5 shadow-soft lg:block"><p className="mb-4 flex items-center gap-2 font-bold"><SlidersHorizontal className="size-4" /> Filters</p>{Filters}</aside>
        <section aria-live="polite" className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">{q.isLoading ? "Searching…" : q.data ? <><strong className="text-foreground">{q.data.totalElements}</strong> {q.data.totalElements === 1 ? "flight" : "flights"} found</> : ""}</p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setFiltersOpen(true)}><SlidersHorizontal />Filters{filterCount > 0 && <Badge className="ml-1">{filterCount}</Badge>}</Button>
              <div className="w-48"><NativeSelect aria-label="Sort results" value={`${sort}:${order}`} onChange={(e) => { const [s, o] = e.target.value.split(":"); set({ sort: s, order: o }); }}>
                <option value="departure:asc">Earliest departure</option><option value="departure:desc">Latest departure</option><option value="arrival:asc">Earliest arrival</option>
                <option value="duration:asc">Shortest duration</option><option value="price:asc">Price: low to high*</option><option value="price:desc">Price: high to low*</option></NativeSelect></div>
            </div>
          </div>
          {sort === "price" && <p className="text-xs text-muted-foreground">* Price sorting applies to the flights on this page (the backend can sort by time or duration).</p>}

          {q.isLoading ? <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}</div>
          : err?.status === 401 && !token ? (
            <EmptyState icon={Lock} title="Sign in to see available flights" description="Flight search is available to signed-in travellers." action={<div className="flex gap-2"><Button asChild variant="accent"><Link href={`/login?redirect=${encodeURIComponent(`${path}?${sp}`)}`}>Sign in</Link></Button><Button asChild variant="outline"><Link href="/register">Create account</Link></Button></div>} />
          ) : q.isError ? <ErrorState error={q.error} onRetry={() => q.refetch()} title="We couldn't load flights" />
          : rows.length === 0 ? <EmptyState icon={PlaneTakeoff} title="No flights found" description="Try a different date or cabin, or loosen your filters. Only flights with fares configured for this cabin are shown." action={filterCount > 0 ? <Button variant="outline" onClick={() => set({ dep: null, arr: null, min: null, max: null, dur: null, airlines: null })}>Clear filters</Button> : undefined} />
          : <>
              {rows.map((f) => <FlightCard key={f.id} flight={f} cabin={params.cabinClass} pax={params.passengers} compared={compare.includes(f.id)} compareDisabled={compare.length >= 3}
                  onToggleCompare={() => setCompare((c) => (c.includes(f.id) ? c.filter((x) => x !== f.id) : [...c, f.id]))} />)}
              <div className="overflow-hidden rounded-xl border bg-card"><Pagination page={page} size={SIZE} totalElements={q.data!.totalElements} totalPages={q.data!.totalPages} onPage={(p) => set({ page: String(p) }, false)} /></div>
            </>}
        </section>
      </div>

      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4">
          <div className="glass flex items-center gap-3 rounded-full border px-4 py-2.5 shadow-lift">
            <GitCompare className="size-4 text-primary" /><span className="text-sm font-semibold">{compare.length} selected</span>
            <Button size="sm" disabled={compared.length < 2} onClick={() => setCmpOpen(true)}>Compare</Button>
            <Button size="sm" variant="ghost" onClick={() => setCompare([])}>Clear</Button>
          </div>
        </div>
      )}
      <CompareDialog open={cmpOpen} onOpenChange={setCmpOpen} flights={compared} cabin={params.cabinClass} pax={params.passengers} />
      <Dialog open={filtersOpen} onOpenChange={setFiltersOpen}><DialogContent size="sm"><DialogHeader><DialogTitle>Filters</DialogTitle></DialogHeader><DialogBody>{Filters}</DialogBody></DialogContent></Dialog>
    </>
  );
}
export default function FlightsPage() { return <React.Suspense><Results /></React.Suspense>; }
