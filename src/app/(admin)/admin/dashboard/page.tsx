"use client";
import * as React from "react";
import Link from "next/link";
import { ArrowRight, Building2, Globe2, MapPin, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState } from "@/components/common/states";
import { useAdminAirlines, useAllUsers } from "@/lib/hooks/use-admin";
import { useAirports, useCities } from "@/lib/hooks/use-locations";
import { humanize } from "@/lib/utils/format";

const COLORS = ["#0e9f6e", "#d98a00", "#d92d4f", "#1558d6"];
function Stat({ icon: Icon, label, value, href, loading }: { icon: typeof Users; label: string; value?: number; href: string; loading: boolean }) {
  return (
    <Link href={href} className="group rounded-xl border bg-card p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-lg bg-secondary text-primary"><Icon className="size-5" /></span><ArrowRight className="size-4 text-muted-foreground transition group-hover:translate-x-1" /></div>
      <div className="mt-4 text-3xl font-extrabold tabular-nums">{loading ? <Skeleton className="h-8 w-14" /> : value ?? "—"}</div><p className="text-sm text-muted-foreground">{label}</p>
    </Link>
  );
}
export default function AdminDashboard() {
  const airlines = useAdminAirlines({ page: 0, size: 100 }); const cities = useCities({ page: 0, size: 1 }); const airports = useAirports(); const users = useAllUsers();
  const byStatus = React.useMemo(() => { const m = new Map<string, number>(); (airlines.data?.content ?? []).forEach((a) => m.set(a.status, (m.get(a.status) ?? 0) + 1)); return [...m].map(([name, value]) => ({ name: humanize(name), value })); }, [airlines.data]);
  const byRole = React.useMemo(() => { const m = new Map<string, number>(); (users.data ?? []).forEach((u) => m.set(u.role, (m.get(u.role) ?? 0) + 1)); return [...m].map(([name, value]) => ({ name: humanize(name.replace("ROLE_", "")), value })); }, [users.data]);
  return (
    <>
      <PageHeader eyebrow="Administration" title="System overview" description="Platform-wide figures from the live services." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Building2} label="Airlines" value={airlines.data?.totalElements} href="/admin/airlines" loading={airlines.isLoading} />
        <Stat icon={Users} label="Registered users" value={users.data?.length} href="/admin/users" loading={users.isLoading} />
        <Stat icon={Globe2} label="Cities" value={cities.data?.totalElements} href="/admin/cities" loading={cities.isLoading} />
        <Stat icon={MapPin} label="Airports" value={airports.data?.length} href="/admin/airports" loading={airports.isLoading} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>Airlines by status</CardTitle></CardHeader><CardContent className="h-64">
          {airlines.isLoading ? <Skeleton className="h-full" /> : byStatus.length === 0 ? <EmptyState title="No airlines registered" className="h-full border-0" /> : (
            <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={byStatus} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3} label={(e) => `${e.name} ${e.value}`}>{byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>)}</CardContent></Card>
        <Card><CardHeader><CardTitle>Users by role</CardTitle></CardHeader><CardContent className="h-64">
          {users.isLoading ? <Skeleton className="h-full" /> : byRole.length === 0 ? <EmptyState title="No users" className="h-full border-0" /> : (
            <ResponsiveContainer width="100%" height="100%"><BarChart data={byRole}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} tick={{ fontSize: 12 }} /><Tooltip /><Bar dataKey="value" fill="#1558d6" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>)}</CardContent></Card>
      </div>
    </>
  );
}
