"use client";
import * as React from "react";
import { useQueries } from "@tanstack/react-query";
import { Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { Notice } from "@/components/common/states";
import { BookingDetails } from "@/components/booking/booking-details";
import { useAirlineBookings } from "@/lib/hooks/use-airline";
import { flightInstancesApi } from "@/lib/api/flights.api";
import { qk } from "@/lib/hooks/keys";
import { BOOKING_STATUSES, type BookingStatus } from "@/types/enums";
import { fmtDateTime, fmtInstant, humanize } from "@/lib/utils/format";
import type { BookingResponse, FlightInstanceResponse } from "@/types/api";

export default function AirlineBookingsPage() {
  const [search, setSearch] = React.useState(""); const [term, setTerm] = React.useState(""); const [status, setStatus] = React.useState<"" | BookingStatus>("");
  React.useEffect(() => { const t = setTimeout(() => setTerm(search.trim()), 300); return () => clearTimeout(t); }, [search]);
  const q = useAirlineBookings({ search: term || undefined, status: status || undefined });
  const [sel, setSel] = React.useState<BookingResponse | null>(null);
  const ids = [...new Set((q.data ?? []).map((b) => b.flightId).filter((x): x is number => !!x))];
  const inst = useQueries({ queries: ids.map((id) => ({ queryKey: qk.instance(id), queryFn: () => flightInstancesApi.byId(id), staleTime: 5 * 60_000, retry: false })) });
  const map = new Map<number, FlightInstanceResponse | undefined>(); ids.forEach((id, i) => map.set(id, inst[i]?.data));
  const cols: Column<BookingResponse>[] = [
    { key: "r", header: "Reference", cell: (b) => <span className="font-mono font-bold">{b.bookingReference}</span> },
    { key: "c", header: "Customer", cell: (b) => <div><p className="font-semibold">{b.userName ?? "—"}</p><p className="text-xs text-muted-foreground">{b.userEmail}</p></div>, hideOnMobile: true },
    { key: "f", header: "Flight", cell: (b) => { const i = b.flightId ? map.get(b.flightId) : undefined; return i ? <div><p className="font-semibold">{i.flightNumber}</p><p className="text-xs text-muted-foreground">{fmtDateTime(i.departureDateTime)}</p></div> : <span className="text-muted-foreground">#{b.flightId ?? "—"}</span>; } },
    { key: "p", header: "Pax", cell: (b) => b.totalPassengers ?? b.passengers?.length ?? "—", hideOnMobile: true },
    { key: "d", header: "Booked", cell: (b) => <span className="text-xs">{fmtInstant(b.bookingDate)}</span>, hideOnMobile: true },
    { key: "s", header: "Status", cell: (b) => <StatusBadge status={b.status} /> },
    { key: "x", header: "", align: "right", cell: (b) => <Button variant="ghost" size="icon" aria-label={`View ${b.bookingReference}`} onClick={() => setSel(b)}><Eye /></Button> },
  ];
  return (
    <>
      <PageHeader eyebrow="Sales" title="Bookings" description="Reservations made on your flights." />
      <Notice tone="info" className="mb-4">The bookings service returns limited detail (no fares or payment totals). Flight information is looked up separately.</Notice>
      <DataTable columns={cols} rows={q.data} rowKey={(b) => b.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()}
        toolbar={<><div className="relative w-56"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search reference or customer" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search bookings" /></div>
          <div className="w-44"><NativeSelect aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value as BookingStatus | "")}><option value="">All statuses</option>{BOOKING_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</NativeSelect></div></>}
        empty={{ title: "No bookings found", description: "Bookings appear here as travellers book your flights." }} />
      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}><DialogContent size="lg"><DialogHeader><DialogTitle>Booking {sel?.bookingReference}</DialogTitle></DialogHeader>
        <DialogBody>{sel && <BookingDetails booking={sel} instance={sel.flightId ? map.get(sel.flightId) : undefined} />}</DialogBody></DialogContent></Dialog>
    </>
  );
}
