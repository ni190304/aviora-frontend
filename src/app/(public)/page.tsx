"use client";
import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, CalendarCheck, Globe2, Headset, Plane, Search, ShieldCheck, Sparkles, Armchair } from "lucide-react";
import { FlightSearchForm } from "@/components/flights/search-form";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAirports } from "@/lib/hooks/use-locations";
import { useAuthStore, roleHome } from "@/store/auth-store";
import { site } from "@/config/site";
import type { AirportResponse } from "@/types/api";

function HeroArt() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="cloud left-[-6%] top-[18%] h-40 w-96 animate-drift opacity-70" />
      <div className="cloud left-[10%] top-[55%] h-48 w-[28rem] animate-drift opacity-50 [animation-delay:-20s]" />
      <div className="cloud left-[40%] top-[8%] h-32 w-80 animate-drift opacity-60 [animation-delay:-40s]" />
      <svg className="absolute -right-10 top-10 hidden w-[52rem] max-w-none opacity-80 lg:block" viewBox="0 0 800 400" fill="none">
        <path d="M20 340 C 220 60, 520 40, 780 150" stroke="url(#g)" strokeWidth="2" strokeDasharray="4 8" strokeLinecap="round" />
        <circle cx="20" cy="340" r="6" fill="#6fb4ff" /><circle cx="780" cy="150" r="6" fill="#ff7a1a" />
        <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#6fb4ff" /><stop offset="1" stopColor="#ff7a1a" /></linearGradient></defs>
      </svg>
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}

function Destinations() {
  const { token, hydrated } = useAuthStore();
  const airports = useAirports();
  const sp = useSearchParams();
  const cities = React.useMemo(() => {
    const m = new Map<number, { airport: AirportResponse; count: number }>();
    for (const a of airports.data ?? []) {
      const id = a.city?.id ?? -a.id;
      const cur = m.get(id);
      if (cur) cur.count++; else m.set(id, { airport: a, count: 1 });
    }
    return [...m.values()].slice(0, 6);
  }, [airports.data]);
  void sp;
  if (!hydrated) return null;
  return (
    <section id="destinations" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-widest text-primary">Where to next</p><h2 className="mt-1 text-3xl font-bold tracking-tight">Popular destinations</h2></div>
      </div>
      {airports.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}</div>
      ) : cities.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card/60 p-10 text-center text-sm text-muted-foreground">
          {!token ? <>Destinations are shown once you <Link href="/login" className="font-semibold text-primary underline">sign in</Link>.</> : "No destinations have been added yet."}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cities.map(({ airport, count }, i) => (
            <Link key={airport.id} href={`/?to=${airport.id}#search`} className={`dest-art-${i % 6} group relative flex h-44 flex-col justify-end overflow-hidden rounded-2xl p-5 text-white shadow-soft transition hover:-translate-y-1 hover:shadow-lift`}>
              <Plane className="absolute right-4 top-4 size-16 -rotate-45 opacity-25 transition group-hover:translate-x-2 group-hover:-translate-y-2" />
              <span className="text-xs font-bold uppercase tracking-widest text-white/80">{airport.city?.countryName ?? "Destination"}</span>
              <span className="text-2xl font-extrabold">{airport.city?.name ?? airport.name}</span>
              <span className="text-sm text-white/85">{airport.iataCode} · {count} {count === 1 ? "airport" : "airports"}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

const features = [
  { icon: Search, title: "Search that's honest", body: "Live availability and fares straight from airline systems — filter by time, duration, airline and price." },
  { icon: Armchair, title: "Pick your exact seat", body: "An interactive cabin map built from each aircraft's real seat layout, with premium seat prices shown up front." },
  { icon: ShieldCheck, title: "Secure checkout", body: "Payments are processed by Razorpay's hosted checkout. We never see or store your card details." },
  { icon: CalendarCheck, title: "Manage every trip", body: "See upcoming and past journeys, tickets and payment status in one place." },
];

function Home() {
  const sp = useSearchParams();
  const { user, hydrated } = useAuthStore();
  const to = sp.get("to") ?? undefined;
  return (
    <>
      <section className="hero-sky relative isolate overflow-hidden pb-28 pt-28 text-white sm:pt-36">
        <HeroArt />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur"><Sparkles className="size-3.5 text-accent" /> Real-time fares · Real seat maps</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">Your next journey,<br /><span className="bg-gradient-to-r from-sky to-white bg-clip-text text-transparent">booked beautifully.</span></h1>
            <p className="mt-5 max-w-xl text-base text-white/80 sm:text-lg">Search flights, compare fares, choose your seat and pay securely — all in a few clicks on {site.name}.</p>
            {hydrated && user && user.role !== "ROLE_USER" && (
              <Button asChild variant="glass" className="mt-6"><Link href={roleHome(user.role)}>Go to your dashboard</Link></Button>
            )}
          </div>
        </div>
      </section>

      <div id="search" className="relative z-10 mx-auto -mt-20 max-w-7xl scroll-mt-24 px-4 sm:px-6">
        <FlightSearchForm initial={{ to }} />
      </div>

      <Destinations />

      <section className="bg-card py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">Why {site.name}</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight">Everything you need, nothing you don&apos;t</h2>
            <p className="mt-3 text-muted-foreground">An enterprise-grade reservation platform with a consumer-grade experience.</p>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <div key={f.title} className="rounded-2xl border bg-background p-6 transition hover:-translate-y-0.5 hover:shadow-soft">
                <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary"><f.icon className="size-5" /></span>
                <h3 className="mt-4 font-bold">{f.title}</h3><p className="mt-1.5 text-sm text-muted-foreground">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-navy p-8 text-white sm:p-12">
          <div className="cloud -right-10 -top-10 h-64 w-80 opacity-40" />
          <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-sky"><Globe2 className="size-4" /> For airlines</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">Run your airline on one platform</h2>
              <p className="mt-3 max-w-xl text-white/70">Manage aircraft, flights, schedules, cabins, fares, meals and add-ons, and watch bookings arrive — from a single operator dashboard.</p>
              <div className="mt-6 flex flex-wrap gap-3"><Button asChild variant="accent" size="lg"><Link href="/register?role=airline">Register your airline</Link></Button><Button asChild variant="glass" size="lg"><Link href="/login">Operator sign in</Link></Button></div>
            </div>
            <ul className="space-y-3 text-sm text-white/80">
              {[[BadgeCheck, "Aircraft, flights & flight instances"], [Armchair, "Cabin classes and seat maps"], [Headset, "Fares, baggage & fare rules"]].map(([I, t]) => {
                const Icon = I as typeof BadgeCheck; return <li key={t as string} className="flex items-center gap-3 rounded-xl bg-white/8 px-4 py-3"><Icon className="size-5 text-sky" />{t as string}</li>;
              })}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
export default function Page() { return <React.Suspense><Home /></React.Suspense>; }
