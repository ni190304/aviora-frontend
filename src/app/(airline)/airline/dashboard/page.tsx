"use client";
import * as React from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Layers, Plane, PlaneTakeoff, Ticket, Utensils } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/status-badge";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/states";
import { useAircraft, useAirlineBookings, useAllMyFlights, useAncillaries, useMeals, useMyAirline, useMyInstances } from "@/lib/hooks/use-airline";
import { fmtInstant, humanize } from "@/lib/utils/format";

const COLORS = ["#1558d6", "#0e9f6e", "#ff7a1a", "#d98a00", "#d92d4f", "#7a2cd6"];

function Stat({ icon: Icon, label, value, href, loading }: { icon: typeof Plane; label: string; value?: number; href: string; loading: boolean }) {
  return (
    <Link href={href} className="group rounded-xl border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-lg bg-secondary text-primary"><Icon className="size-5" /></span><ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1" /></div>
      <p className="mt-4 text-3xl font-extrabold tabular-nums">{loading ? <Skeleton className="h-8 w-14" /> : value ?? "—"}</p><p className="text-sm text-muted-foreground">{label}</p>
    </Link>
  );
}

export default function AirlineDashboard() {
  const airline = useMyAirline();
  const aircraft = useAircraft(); const flights = useAllMyFlights(); const inst = useMyInstances({ page: 0, size: 1 });
  const bookings = useAirlineBookings(); const meals = useMeals(); const anc = useAncillaries();

  const bookingsByStatus = React.useMemo(() => { const m = new Map<string, number>(); (bookings.data ?? []).forEach((b) => m.set(b.status, (m.get(b.status) ?? 0) + 1)); return [...m].map(([name, value]) => ({ name: humanize(name), value })); }, [bookings.data]);
  const flightsByStatus = React.useMemo(() => { const m = new Map<string, number>(); (flights.data?.content ?? []).forEach((f) => m.set(f.status, (m.get(f.status) ?? 0) + 1)); return [...m].map(([name, value]) => ({ name: humanize(name), value })); }, [flights.data]);
  const recent = [...(bookings.data ?? [])].sort((a, b) => (b.bookingDate ?? "").localeCompare(a.bookingDate ?? "")).slice(0, 6);

  return (
    <>
      <PageHeader eyebrow="Overview" title={airline.data?.name ?? "Airline dashboard"} description="A live view of your operation, built from the data your services expose."
        actions={airline.data && <StatusBadge status={airline.data.status} />} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Stat icon={Plane} label="Aircraft" value={aircraft.data?.length} href="/airline/aircraft" loading={aircraft.isLoading} />
        <Stat icon={PlaneTakeoff} label="Flights" value={flights.data?.totalElements} href="/airline/flights" loading={flights.isLoading} />
        <Stat icon={Layers} label="Flight instances" value={inst.data?.totalElements} href="/airline/flight-instances" loading={inst.isLoading} />
        <Stat icon={Ticket} label="Bookings" value={bookings.data?.length} href="/airline/bookings" loading={bookings.isLoading} />
        <Stat icon={Utensils} label="Meals" value={meals.data?.length} href="/airline/meals" loading={meals.isLoading} />
        <Stat icon={Briefcase} label="Ancillary services" value={anc.data?.length} href="/airline/ancillaries" loading={anc.isLoading} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Bookings by status</CardTitle></CardHeader><CardContent className="h-64">
          {bookings.isLoading ? <Skeleton className="h-full" /> : bookingsByStatus.length === 0 ? <EmptyState title="No bookings yet" className="h-full border-0" /> : (
            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={bookingsByStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} label={(e) => `${e.name} ${e.value}`}>{bookingsByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>)}
        </CardContent></Card>
        <Card><CardHeader><CardTitle>Flights by status</CardTitle></CardHeader><CardContent className="h-64">
          {flights.isLoading ? <Skeleton className="h-full" /> : flightsByStatus.length === 0 ? <EmptyState title="No flights yet" className="h-full border-0" action={<Button asChild size="sm"><Link href="/airline/flights">Create a flight</Link></Button>} /> : (
            <ResponsiveContainer width="100%" height="100%"><BarChart data={flightsByStatus}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} /><Tooltip /><Bar dataKey="value" fill="#1558d6" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>)}
        </CardContent></Card>
      </div>
      <Card className="mt-6"><CardHeader className="flex-row items-center justify-between"><CardTitle>Recent bookings</CardTitle><Button asChild variant="ghost" size="sm"><Link href="/airline/bookings">View all <ArrowRight /></Link></Button></CardHeader>
        <CardContent>{bookings.isLoading ? <Skeleton className="h-24" /> : recent.length === 0 ? <p className="text-sm text-muted-foreground">Bookings will appear here as travellers book your flights.</p> : (
          <ul className="divide-y">{recent.map((b) => <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><span className="font-mono font-bold">{b.bookingReference}</span><span className="text-muted-foreground">{b.userName ?? b.userEmail}</span><span className="text-xs text-muted-foreground">{fmtInstant(b.bookingDate)}</span><StatusBadge status={b.status} /></li>)}</ul>)}</CardContent></Card>
    </>
  );
}
