"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Eye, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FormGrid } from "@/components/forms/field";
import { AircraftPicker, AirportPicker } from "@/components/forms/pickers";
import { FormDialog } from "@/components/forms/form-dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { flightSchema, type FlightForm } from "@/lib/validations/airline";
import { useFlightMutations, useMyFlights } from "@/lib/hooks/use-airline";
import { FLIGHT_STATUSES } from "@/types/enums";
import { humanize } from "@/lib/utils/format";
import type { FlightRequest, FlightResponse } from "@/types/api";

const blank: FlightForm = { flightNumber: "", aircraftId: "", departureAirportId: "", arrivalAirportId: "", status: "SCHEDULED" };
const route = (f: FlightResponse) => <span className="inline-flex items-center gap-1.5 font-semibold">{f.departureAirport?.iataCode ?? "?"}<ArrowRight className="size-3.5 text-muted-foreground" />{f.arrivalAirport?.iataCode ?? "?"}</span>;

function FlightDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: FlightResponse | null }) {
  const { create, update } = useFlightMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<FlightForm>({ resolver: zodResolver(flightSchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? { flightNumber: editing.flightNumber, aircraftId: String(editing.aircraft?.id ?? ""), departureAirportId: String(editing.departureAirport?.id ?? ""), arrivalAirportId: String(editing.arrivalAirport?.id ?? ""), status: editing.status } : blank); }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const body: FlightRequest = { flightNumber: v.flightNumber.trim().toUpperCase(), aircraftId: Number(v.aircraftId), departureAirportId: Number(v.departureAirportId), arrivalAirportId: Number(v.arrivalAirportId), status: v.status };
    if (!editing) return create.mutate(body, { onSuccess: () => onOpenChange(false) });
    update.mutate({ id: editing.id, body }, { onSuccess: (saved) => {
      const bad = [saved.flightNumber !== body.flightNumber && "flight number", saved.aircraft?.id !== body.aircraftId && "aircraft", saved.departureAirport?.id !== body.departureAirportId && "departure airport", saved.arrivalAirport?.id !== body.arrivalAirportId && "arrival airport"].filter(Boolean);
      if (bad.length) toast.warning("The server did not apply your changes", { description: `Not saved: ${bad.join(", ")}. This is a known backend issue (flight updates are not persisted).`, duration: 9000 });
      else toast.success("Flight updated");
      onOpenChange(false);
    } });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? `Edit ${editing.flightNumber}` : "Create flight"} onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Create flight"}>
      <Field label="Flight number" htmlFor="fn" error={errors.flightNumber?.message} hint="e.g. AI101" required><Input id="fn" className="uppercase" aria-invalid={!!errors.flightNumber} {...register("flightNumber")} /></Field>
      <Controller control={control} name="aircraftId" render={({ field }) => <Field label="Aircraft" htmlFor="ac" error={errors.aircraftId?.message} required><AircraftPicker id="ac" value={field.value} onChange={field.onChange} invalid={!!errors.aircraftId} /></Field>} />
      <FormGrid>
        <Controller control={control} name="departureAirportId" render={({ field }) => <Field label="From" htmlFor="dep" error={errors.departureAirportId?.message} required><AirportPicker id="dep" value={field.value} onChange={field.onChange} invalid={!!errors.departureAirportId} /></Field>} />
        <Controller control={control} name="arrivalAirportId" render={({ field }) => <Field label="To" htmlFor="arr" error={errors.arrivalAirportId?.message} required><AirportPicker id="arr" value={field.value} onChange={field.onChange} invalid={!!errors.arrivalAirportId} /></Field>} />
      </FormGrid>
      <Controller control={control} name="status" render={({ field }) => <Field label="Status" htmlFor="fs"><NativeSelect id="fs" {...field}>{FLIGHT_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</NativeSelect></Field>} />
    </FormDialog>
  );
}

export default function FlightsPage() {
  const [page, setPage] = React.useState(0);
  const [dep, setDep] = React.useState(""); const [arr, setArr] = React.useState("");
  const q = useMyFlights({ page, size: 10, departureAirportId: dep ? Number(dep) : undefined, arrivalAirportId: arr ? Number(arr) : undefined });
  const { status, remove } = useFlightMutations();
  const [dialog, setDialog] = React.useState<{ open: boolean; editing: FlightResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<FlightResponse | null>(null);
  const [view, setView] = React.useState<FlightResponse | null>(null);
  const cols: Column<FlightResponse>[] = [
    { key: "no", header: "Flight", cell: (f) => <span className="font-bold">{f.flightNumber}</span> },
    { key: "route", header: "Route", cell: (f) => <div>{route(f)}<p className="text-xs text-muted-foreground">{f.departureAirport?.city?.name} → {f.arrivalAirport?.city?.name}</p></div> },
    { key: "ac", header: "Aircraft", cell: (f) => f.aircraft ? `${f.aircraft.code} · ${f.aircraft.model}` : "—", hideOnMobile: true },
    { key: "st", header: "Status", cell: (f) => <StatusBadge status={f.status} /> },
    { key: "act", header: "", align: "right", cell: (f) => (
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="icon" aria-label={`View ${f.flightNumber}`} onClick={() => setView(f)}><Eye /></Button>
        <Button variant="ghost" size="icon" aria-label={`Edit ${f.flightNumber}`} onClick={() => setDialog({ open: true, editing: f })}><Pencil /></Button>
        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`More actions for ${f.flightNumber}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
          <DropdownMenuContent><DropdownMenuLabel>Change status</DropdownMenuLabel>
            {FLIGHT_STATUSES.filter((s) => s !== f.status).map((s) => <DropdownMenuItem key={s} onSelect={() => status.mutate({ id: f.id, status: s })}>{humanize(s)}</DropdownMenuItem>)}
            <DropdownMenuSeparator /><DropdownMenuItem destructive onSelect={() => setDel(f)}><Trash2 /> Delete flight</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
      </div>) },
  ];
  return (
    <>
      <PageHeader eyebrow="Operations" title="Flights" description="Routes your airline flies. Schedules and instances are created from these." actions={<Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Create flight</Button>} />
      <DataTable columns={cols} rows={q.data?.content} rowKey={(f) => f.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()}
        paging={q.data && { page, size: 10, totalElements: q.data.totalElements, totalPages: q.data.totalPages, onPage: setPage }}
        toolbar={<><div className="w-48"><AirportPicker value={dep} onChange={(v) => { setDep(v); setPage(0); }} placeholder="Any origin" /></div><div className="w-48"><AirportPicker value={arr} onChange={(v) => { setArr(v); setPage(0); }} placeholder="Any destination" /></div>
          {(dep || arr) && <Button variant="ghost" size="sm" onClick={() => { setDep(""); setArr(""); setPage(0); }}><X /> Clear</Button>}</>}
        empty={{ title: "No flights yet", description: "Create a flight to define a route and aircraft.", action: <Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Create flight</Button> }} />
      <FlightDialog open={dialog.open} onOpenChange={(o) => setDialog((d) => ({ ...d, open: o }))} editing={dialog.editing} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete flight?" confirmLabel="Delete" loading={remove.isPending}
        description={<>Delete <strong>{del?.flightNumber}</strong>? Its schedules and instances may be affected.</>} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}><DialogContent><DialogHeader><DialogTitle>{view?.flightNumber}</DialogTitle></DialogHeader>
        <DialogBody>{view && <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">{([["Status", <StatusBadge key="s" status={view.status} />], ["Aircraft", view.aircraft ? `${view.aircraft.code} · ${view.aircraft.model}` : "—"], ["From", `${view.departureAirport?.name ?? "—"} (${view.departureAirport?.iataCode ?? ""})`], ["To", `${view.arrivalAirport?.name ?? "—"} (${view.arrivalAirport?.iataCode ?? ""})`]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>}</DialogBody></DialogContent></Dialog>
    </>
  );
}
