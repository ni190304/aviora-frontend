"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, Pencil, Plane, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Field, FormGrid, SectionTitle } from "@/components/forms/field";
import { DatePicker } from "@/components/forms/date-picker";
import { AirportPicker } from "@/components/forms/pickers";
import { FormDialog } from "@/components/forms/form-dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Notice } from "@/components/common/states";
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { aircraftSchema, type AircraftForm } from "@/lib/validations/airline";
import { useAircraft, useAircraftMutations } from "@/lib/hooks/use-airline";
import { AIRCRAFT_STATUSES } from "@/types/enums";
import { fmtDate, humanize } from "@/lib/utils/format";
import { num, unappliedKeys } from "@/lib/utils/misc";
import type { AircraftRequest, AircraftResponse } from "@/types/api";

const blank: AircraftForm = { code: "", model: "", manufacturer: "", seatingCapacity: "", economySeats: "", premiumEconomySeats: "", businessSeats: "", firstClassSeats: "", rangeKm: "", cruisingSpeedKmh: "", maxAltitudeFt: "", yearOfManufacture: "", registrationDate: "", nextMaintenanceDate: "", status: "ACTIVE", isAvailable: true, currentAirportId: "" };
const toForm = (a: AircraftResponse): AircraftForm => ({
  code: a.code, model: a.model, manufacturer: a.manufacturer, seatingCapacity: String(a.seatingCapacity ?? ""), economySeats: String(a.economySeats ?? ""), premiumEconomySeats: String(a.premiumEconomySeats ?? ""),
  businessSeats: String(a.businessSeats ?? ""), firstClassSeats: String(a.firstClassSeats ?? ""), rangeKm: a.rangeKm ? String(a.rangeKm) : "", cruisingSpeedKmh: a.cruisingSpeedKmh ? String(a.cruisingSpeedKmh) : "",
  maxAltitudeFt: a.maxAltitudeFt ? String(a.maxAltitudeFt) : "", yearOfManufacture: a.yearOfManufacture ? String(a.yearOfManufacture) : "", registrationDate: a.registrationDate ?? "", nextMaintenanceDate: a.nextMaintenanceDate ?? "",
  status: a.status, isAvailable: a.isAvailable ?? true, currentAirportId: a.currentAirportId ? String(a.currentAirportId) : "",
});
const toBody = (v: AircraftForm): AircraftRequest => ({
  code: v.code.trim(), model: v.model.trim(), manufacturer: v.manufacturer.trim(), seatingCapacity: Number(v.seatingCapacity),
  economySeats: num(v.economySeats), premiumEconomySeats: num(v.premiumEconomySeats), businessSeats: num(v.businessSeats), firstClassSeats: num(v.firstClassSeats),
  rangeKm: num(v.rangeKm), cruisingSpeedKmh: num(v.cruisingSpeedKmh), maxAltitudeFt: num(v.maxAltitudeFt), yearOfManufacture: num(v.yearOfManufacture),
  registrationDate: v.registrationDate || undefined, nextMaintenanceDate: v.nextMaintenanceDate || undefined, status: v.status, isAvailable: v.isAvailable, currentAirportId: v.currentAirportId ? Number(v.currentAirportId) : undefined,
});

function AircraftDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: AircraftResponse | null }) {
  const { create, update } = useAircraftMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<AircraftForm>({ resolver: zodResolver(aircraftSchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? toForm(editing) : blank); }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const body = toBody(v);
    if (!editing) return create.mutate(body, { onSuccess: () => onOpenChange(false) });
    update.mutate({ id: editing.id, body }, { onSuccess: (saved) => {
      const bad = unappliedKeys(body as unknown as Record<string, unknown>, saved, ["model", "manufacturer", "seatingCapacity", "economySeats", "premiumEconomySeats", "businessSeats", "firstClassSeats", "status"]);
      if (bad.length) toast.warning("The server did not apply your changes", { description: `Still showing the old value for: ${bad.join(", ")}. This is a known backend issue (aircraft updates are ignored).`, duration: 9000 });
      else toast.success("Aircraft updated");
      onOpenChange(false);
    } });
  });
  const e = errors;
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit aircraft" : "Add aircraft"} size="lg" onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Add aircraft"}>
      <FormGrid>
        <Field label="Aircraft code" htmlFor="code" error={e.code?.message} required><Input id="code" placeholder="VT-ABC" {...register("code")} /></Field>
        <Field label="Model" htmlFor="model" error={e.model?.message} required><Input id="model" placeholder="A320neo" {...register("model")} /></Field>
        <Field label="Manufacturer" htmlFor="mf" error={e.manufacturer?.message} required><Input id="mf" placeholder="Airbus" {...register("manufacturer")} /></Field>
        <Field label="Total seating capacity" htmlFor="cap" error={e.seatingCapacity?.message} required><Input id="cap" inputMode="numeric" {...register("seatingCapacity")} /></Field>
      </FormGrid>
      <SectionTitle>Seats per cabin</SectionTitle>
      <Notice tone="info">The platform currently requires at least 1 seat in <strong>every</strong> cabin (economy, premium economy, business and first), and the total can&apos;t exceed the seating capacity.</Notice>
      <FormGrid className="sm:grid-cols-4">
        <Field label="Economy" htmlFor="eco" error={e.economySeats?.message} required><Input id="eco" inputMode="numeric" {...register("economySeats")} /></Field>
        <Field label="Premium eco." htmlFor="pe" error={e.premiumEconomySeats?.message} required><Input id="pe" inputMode="numeric" {...register("premiumEconomySeats")} /></Field>
        <Field label="Business" htmlFor="bz" error={e.businessSeats?.message} required><Input id="bz" inputMode="numeric" {...register("businessSeats")} /></Field>
        <Field label="First" htmlFor="fc" error={e.firstClassSeats?.message} required><Input id="fc" inputMode="numeric" {...register("firstClassSeats")} /></Field>
      </FormGrid>
      <SectionTitle>Operations</SectionTitle>
      <FormGrid>
        <Controller control={control} name="status" render={({ field }) => <Field label="Status" htmlFor="st"><NativeSelect id="st" {...field}>{AIRCRAFT_STATUSES.map((s) => <option key={s} value={s}>{humanize(s)}</option>)}</NativeSelect></Field>} />
        <Controller control={control} name="currentAirportId" render={({ field }) => <Field label="Current airport" htmlFor="ca"><AirportPicker id="ca" value={field.value} onChange={field.onChange} placeholder="Optional" /></Field>} />
        <Field label="Range (km)" htmlFor="rk" error={e.rangeKm?.message}><Input id="rk" inputMode="numeric" {...register("rangeKm")} /></Field>
        <Field label="Cruising speed (km/h)" htmlFor="cs" error={e.cruisingSpeedKmh?.message}><Input id="cs" inputMode="numeric" {...register("cruisingSpeedKmh")} /></Field>
        <Field label="Max altitude (ft)" htmlFor="ma" error={e.maxAltitudeFt?.message}><Input id="ma" inputMode="numeric" {...register("maxAltitudeFt")} /></Field>
        <Field label="Year of manufacture" htmlFor="yom" error={e.yearOfManufacture?.message}><Input id="yom" inputMode="numeric" {...register("yearOfManufacture")} /></Field>
        <Field label="Registration date" htmlFor="rd"><DatePicker id="rd" {...register("registrationDate")} /></Field>
        <Field label="Next maintenance" htmlFor="nm"><DatePicker id="nm" {...register("nextMaintenanceDate")} /></Field>
      </FormGrid>
      <Controller control={control} name="isAvailable" render={({ field }) => <div className="flex items-center gap-3"><Switch id="av" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="av">Available for scheduling</Label></div>} />
    </FormDialog>
  );
}

export default function AircraftPage() {
  const q = useAircraft(); const { remove } = useAircraftMutations();
  const [dialog, setDialog] = React.useState<{ open: boolean; editing: AircraftResponse | null }>({ open: false, editing: null });
  const [view, setView] = React.useState<AircraftResponse | null>(null);
  const [del, setDel] = React.useState<AircraftResponse | null>(null);
  const cols: Column<AircraftResponse>[] = [
    { key: "code", header: "Aircraft", cell: (a) => <div><p className="font-bold">{a.code}</p><p className="text-xs text-muted-foreground">{a.manufacturer} {a.model}</p></div> },
    { key: "seats", header: "Seats", cell: (a) => <div><p className="font-semibold tabular-nums">{a.seatingCapacity}</p><p className="text-xs text-muted-foreground">E{a.economySeats} · PE{a.premiumEconomySeats} · B{a.businessSeats} · F{a.firstClassSeats}</p></div>, hideOnMobile: true },
    { key: "status", header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
    { key: "loc", header: "Location", cell: (a) => a.currentAirportCode ?? "—", hideOnMobile: true },
    { key: "act", header: "", align: "right", cell: (a) => (
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="icon" aria-label={`View ${a.code}`} onClick={() => setView(a)}><Eye /></Button>
        <Button variant="ghost" size="icon" aria-label={`Edit ${a.code}`} onClick={() => setDialog({ open: true, editing: a })}><Pencil /></Button>
        <Button variant="ghost" size="icon" aria-label={`Delete ${a.code}`} className="text-destructive" onClick={() => setDel(a)}><Trash2 /></Button></div>) },
  ];
  return (
    <>
      <PageHeader eyebrow="Fleet" title="Aircraft" description="Manage the aircraft your airline operates." actions={<Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Add aircraft</Button>} />
      <DataTable columns={cols} rows={q.data} rowKey={(a) => a.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} searchable searchPlaceholder="Search aircraft…"
        empty={{ title: "No aircraft yet", description: "Add your first aircraft to start creating flights.", action: <Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Add aircraft</Button> }} />
      <AircraftDialog open={dialog.open} onOpenChange={(o) => setDialog((d) => ({ ...d, open: o }))} editing={dialog.editing} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete aircraft?" confirmLabel="Delete" loading={remove.isPending}
        description={<>Delete <strong>{del?.code}</strong>? Flights using this aircraft may stop working.</>} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}>
        <DialogContent><DialogHeader><DialogTitle className="flex items-center gap-2"><Plane className="size-5 text-primary" />{view?.code}</DialogTitle></DialogHeader>
          <DialogBody>{view && <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            {([["Model", `${view.manufacturer} ${view.model}`], ["Status", humanize(view.status)], ["Seating capacity", view.seatingCapacity], ["Economy", view.economySeats], ["Premium economy", view.premiumEconomySeats], ["Business", view.businessSeats], ["First", view.firstClassSeats],
              ["Range", view.rangeKm ? `${view.rangeKm} km` : "—"], ["Cruising speed", view.cruisingSpeedKmh ? `${view.cruisingSpeedKmh} km/h` : "—"], ["Max altitude", view.maxAltitudeFt ? `${view.maxAltitudeFt} ft` : "—"], ["Year", view.yearOfManufacture ?? "—"],
              ["Registered", fmtDate(view.registrationDate, "d MMM yyyy")], ["Next maintenance", fmtDate(view.nextMaintenanceDate, "d MMM yyyy")], ["Current airport", view.currentAirportCode ?? "—"]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-semibold">{v ?? "—"}</dd></div>)}</dl>}</DialogBody></DialogContent>
      </Dialog>
    </>
  );
}
