"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Armchair, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Field, FormGrid } from "@/components/forms/field";
import { DatePicker } from "@/components/forms/date-picker";
import { AirportPicker, FlightPicker } from "@/components/forms/pickers";
import { FormDialog } from "@/components/forms/form-dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { Notice } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { InstanceCabinsDialog } from "@/components/seats/instance-cabins-dialog";
import { instanceSchema, type InstanceForm } from "@/lib/validations/airline";
import { useAircraft, useAllMyFlights, useInstanceMutations, useMyInstances, useSchedules } from "@/lib/hooks/use-airline";
import { FLIGHT_STATUSES } from "@/types/enums";
import { fmtDateTime, fromDateTimeLocal, humanize, toDateTimeLocal } from "@/lib/utils/format";
import { num } from "@/lib/utils/misc";
import type { FlightInstanceRequest, FlightInstanceResponse } from "@/types/api";

const blank: InstanceForm = { flightId: "", scheduleId: "", totalSeats: "", departureAirportId: "", arrivalAirportId: "", departureDateTime: "", arrivalDateTime: "", status: "SCHEDULED", minAdvanceBookingDays: "", maxAdvanceBookingDays: "", isActive: true };

function InstanceDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: FlightInstanceResponse | null }) {
  const { create, update } = useInstanceMutations();
  const flights = useAllMyFlights(); const schedules = useSchedules(); const aircraft = useAircraft();
  const { register, control, handleSubmit, reset, watch, setValue, setError, formState: { errors } } = useForm<InstanceForm>({ resolver: zodResolver(instanceSchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? { flightId: String(editing.flightId), scheduleId: "", totalSeats: String(editing.totalSeats ?? ""), departureAirportId: String(editing.departureAirport?.id ?? ""), arrivalAirportId: String(editing.arrivalAirport?.id ?? ""),
    departureDateTime: toDateTimeLocal(editing.departureDateTime), arrivalDateTime: toDateTimeLocal(editing.arrivalDateTime), status: editing.status, minAdvanceBookingDays: editing.minAdvanceBookingDays != null ? String(editing.minAdvanceBookingDays) : "", maxAdvanceBookingDays: editing.maxAdvanceBookingDays != null ? String(editing.maxAdvanceBookingDays) : "", isActive: editing.isActive ?? true } : blank); }, [open, editing, reset]);
  const flightId = watch("flightId");
  // convenience: when a flight is chosen, pre-fill its airports and the aircraft's seat total
  React.useEffect(() => {
    if (editing || !flightId) return;
    const f = flights.data?.content.find((x) => String(x.id) === flightId); if (!f) return;
    setValue("departureAirportId", String(f.departureAirport?.id ?? "")); setValue("arrivalAirportId", String(f.arrivalAirport?.id ?? ""));
    const ac = aircraft.data?.find((a) => a.id === f.aircraft?.id); if (ac) setValue("totalSeats", String(ac.seatingCapacity));
    setValue("scheduleId", "");
  }, [flightId, editing, flights.data, aircraft.data, setValue]);
  const flightSchedules = (schedules.data ?? []).filter((s) => String(s.flightId) === flightId);

  const submit = handleSubmit((v) => {
    if (!editing && !v.scheduleId) return setError("scheduleId", { message: "Choose a schedule" });
    const body: FlightInstanceRequest = { flightId: Number(v.flightId), scheduleId: v.scheduleId ? Number(v.scheduleId) : undefined, departureAirportId: Number(v.departureAirportId), arrivalAirportId: Number(v.arrivalAirportId),
      departureDateTime: fromDateTimeLocal(v.departureDateTime), arrivalDateTime: fromDateTimeLocal(v.arrivalDateTime), totalSeats: Number(v.totalSeats), status: v.status, minAdvanceBookingDays: num(v.minAdvanceBookingDays), maxAdvanceBookingDays: num(v.maxAdvanceBookingDays), isActive: v.isActive };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit flight instance" : "Create flight instance"} size="lg" onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Create instance"}>
      {!editing && <Notice tone="info">Most instances are generated automatically from a schedule. Create one manually only for one-off departures — it must belong to an existing schedule.</Notice>}
      <FormGrid>
        <Controller control={control} name="flightId" render={({ field }) => <Field label="Flight" htmlFor="fi" error={errors.flightId?.message} required><FlightPicker id="fi" value={field.value} onChange={field.onChange} invalid={!!errors.flightId} disabled={!!editing} /></Field>} />
        <Field label="Schedule" htmlFor="sc" error={errors.scheduleId?.message} required={!editing}>
          <NativeSelect id="sc" disabled={!!editing} aria-invalid={!!errors.scheduleId} {...register("scheduleId")}><option value="">{flightId ? (flightSchedules.length ? "Select schedule" : "No schedules for this flight") : "Choose a flight first"}</option>{flightSchedules.map((s) => <option key={s.id} value={s.id}>#{s.id} · {s.startDate} → {s.endDate}</option>)}</NativeSelect></Field>
        <Controller control={control} name="departureAirportId" render={({ field }) => <Field label="From" htmlFor="da" error={errors.departureAirportId?.message} required><AirportPicker id="da" value={field.value} onChange={field.onChange} invalid={!!errors.departureAirportId} /></Field>} />
        <Controller control={control} name="arrivalAirportId" render={({ field }) => <Field label="To" htmlFor="aa" error={errors.arrivalAirportId?.message} required><AirportPicker id="aa" value={field.value} onChange={field.onChange} invalid={!!errors.arrivalAirportId} /></Field>} />
        <Field label="Departure" htmlFor="dd" error={errors.departureDateTime?.message} required><Input id="dd" type="datetime-local" {...register("departureDateTime")} /></Field>
        <Field label="Arrival" htmlFor="ad" error={errors.arrivalDateTime?.message} required><Input id="ad" type="datetime-local" {...register("arrivalDateTime")} /></Field>
        <Field label="Total seats" htmlFor="ts" error={errors.totalSeats?.message} required><Input id="ts" inputMode="numeric" {...register("totalSeats")} /></Field>
        <Controller control={control} name="status" render={({ field }) => <Field label="Status" htmlFor="is"><NativeSelect id="is" {...field}>{FLIGHT_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</NativeSelect></Field>} />
        <Field label="Min advance booking (days)" htmlFor="mn" error={errors.minAdvanceBookingDays?.message}><Input id="mn" inputMode="numeric" {...register("minAdvanceBookingDays")} /></Field>
        <Field label="Max advance booking (days)" htmlFor="mx" error={errors.maxAdvanceBookingDays?.message}><Input id="mx" inputMode="numeric" {...register("maxAdvanceBookingDays")} /></Field>
      </FormGrid>
      <Controller control={control} name="isActive" render={({ field }) => <div className="flex items-center gap-3"><Switch id="act" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="act">Bookable</Label></div>} />
    </FormDialog>
  );
}

export default function InstancesPage() {
  const [page, setPage] = React.useState(0);
  const [flightId, setFlightId] = React.useState(""); const [onDate, setOnDate] = React.useState("");
  const q = useMyInstances({ page, size: 10, flightId: flightId ? Number(flightId) : undefined, onDate: onDate || undefined });
  const { remove } = useInstanceMutations();
  const [dialog, setDialog] = React.useState<{ open: boolean; editing: FlightInstanceResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<FlightInstanceResponse | null>(null);
  const [cabins, setCabins] = React.useState<FlightInstanceResponse | null>(null);
  const cols: Column<FlightInstanceResponse>[] = [
    { key: "id", header: "#", cell: (i) => <span className="text-muted-foreground">#{i.id}</span>, hideOnMobile: true },
    { key: "f", header: "Flight", cell: (i) => <div><p className="font-bold">{i.flightNumber}</p><p className="text-xs text-muted-foreground">{i.departureAirport?.iataCode} → {i.arrivalAirport?.iataCode}</p></div> },
    { key: "dep", header: "Departure", cell: (i) => <span className="text-xs tabular-nums">{fmtDateTime(i.departureDateTime)}</span> },
    { key: "arr", header: "Arrival", cell: (i) => <span className="text-xs tabular-nums">{fmtDateTime(i.arrivalDateTime)}</span>, hideOnMobile: true },
    { key: "seats", header: "Seats", cell: (i) => <span className="tabular-nums">{i.availableSeats ?? "—"} / {i.totalSeats ?? "—"}</span>, hideOnMobile: true },
    { key: "st", header: "Status", cell: (i) => <StatusBadge status={i.status} /> },
    { key: "act", header: "", align: "right", cell: (i) => (
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="icon" aria-label="View cabins and seats" onClick={() => setCabins(i)}><Armchair /></Button>
        <Button variant="ghost" size="icon" aria-label="Edit instance" onClick={() => setDialog({ open: true, editing: i })}><Pencil /></Button>
        <Button variant="ghost" size="icon" aria-label="Delete instance" className="text-destructive" onClick={() => setDel(i)}><Trash2 /></Button></div>) },
  ];
  return (
    <>
      <PageHeader eyebrow="Operations" title="Flight instances" description="Individual departures travellers can book." actions={<Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Create instance</Button>} />
      <DataTable columns={cols} rows={q.data?.content} rowKey={(i) => i.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()}
        paging={q.data && { page, size: 10, totalElements: q.data.totalElements, totalPages: q.data.totalPages, onPage: setPage }}
        toolbar={<><div className="w-48"><FlightPicker value={flightId} onChange={(v) => { setFlightId(v); setPage(0); }} placeholder="Any flight" /></div><div className="w-44"><DatePicker value={onDate} onChange={(e) => { setOnDate(e.target.value); setPage(0); }} aria-label="Filter by date" /></div>
          {(flightId || onDate) && <Button variant="ghost" size="sm" onClick={() => { setFlightId(""); setOnDate(""); setPage(0); }}><X /> Clear</Button>}</>}
        empty={{ title: "No flight instances", description: "Create a schedule to generate instances automatically, or add one manually." }} />
      <InstanceDialog open={dialog.open} onOpenChange={(o) => setDialog((d) => ({ ...d, open: o }))} editing={dialog.editing} />
      <InstanceCabinsDialog instanceId={cabins?.id ?? null} label={cabins ? `${cabins.flightNumber} · ${fmtDateTime(cabins.departureDateTime)}` : undefined} onClose={() => setCabins(null)} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete flight instance?" confirmLabel="Delete" loading={remove.isPending}
        description="Existing bookings on this departure may be affected." onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </>
  );
}
