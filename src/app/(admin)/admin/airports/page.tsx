"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormGrid } from "@/components/forms/field";
import { CityPicker } from "@/components/forms/city-picker";
import { FormDialog } from "@/components/forms/form-dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { airportSchema, type AirportForm } from "@/lib/validations/admin";
import { useAirportMutations, useAirports } from "@/lib/hooks/use-locations";
import type { AirportRequest, AirportResponse } from "@/types/api";

const blank: AirportForm = { iataCode: "", name: "", cityId: "", timeZone: "", latitude: "", longitude: "" };
const zones = (() => { try { return (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf("timeZone"); } catch { return [] as string[]; } })();

function AirportDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: AirportResponse | null }) {
  const { create, update } = useAirportMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<AirportForm>({ resolver: zodResolver(airportSchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? { iataCode: editing.iataCode, name: editing.name, cityId: editing.city?.id ? String(editing.city.id) : "", timeZone: editing.timeZone ?? "", latitude: editing.geoCode?.latitude != null ? String(editing.geoCode.latitude) : "", longitude: editing.geoCode?.longitude != null ? String(editing.geoCode.longitude) : "" } : blank); }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const parsed = airportSchema.parse(v);
    const body: AirportRequest = { iataCode: parsed.iataCode, name: parsed.name.trim(), cityId: Number(parsed.cityId), timeZone: parsed.timeZone || undefined,
      geoCode: parsed.latitude || parsed.longitude ? { latitude: parsed.latitude ? Number(parsed.latitude) : undefined, longitude: parsed.longitude ? Number(parsed.longitude) : undefined } : undefined };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit airport" : "Add airport"} size="lg" onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Add airport"}>
      <FormGrid>
        <Field label="IATA code" htmlFor="ia" error={errors.iataCode?.message} hint="3 letters, e.g. BOM" required><Input id="ia" maxLength={3} className="uppercase" {...register("iataCode")} /></Field>
        <Field label="Airport name" htmlFor="an" error={errors.name?.message} required><Input id="an" {...register("name")} /></Field>
        <Controller control={control} name="cityId" render={({ field }) => <Field label="City" htmlFor="ci" error={errors.cityId?.message} required><CityPicker id="ci" value={field.value} onChange={field.onChange} invalid={!!errors.cityId} /></Field>} />
        <Field label="Time zone" htmlFor="tz" error={errors.timeZone?.message} hint="IANA name, e.g. Asia/Kolkata"><Input id="tz" list="tz-list" placeholder="Asia/Kolkata" {...register("timeZone")} /><datalist id="tz-list">{zones.map((z) => <option key={z} value={z} />)}</datalist></Field>
        <Field label="Latitude" htmlFor="la" error={errors.latitude?.message}><Input id="la" inputMode="decimal" {...register("latitude")} /></Field>
        <Field label="Longitude" htmlFor="lo" error={errors.longitude?.message}><Input id="lo" inputMode="decimal" {...register("longitude")} /></Field>
      </FormGrid>
    </FormDialog>
  );
}

export default function AirportsPage() {
  const q = useAirports(); const { remove } = useAirportMutations();
  const [dlg, setDlg] = React.useState<{ open: boolean; editing: AirportResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<AirportResponse | null>(null);
  const cols: Column<AirportResponse>[] = [
    { key: "i", header: "Code", cell: (a) => <span className="rounded-md bg-secondary px-2 py-1 font-mono text-xs font-bold text-secondary-foreground">{a.iataCode}</span> },
    { key: "n", header: "Airport", cell: (a) => <div><p className="font-bold">{a.name}</p><p className="text-xs text-muted-foreground">{a.city ? `${a.city.name}, ${a.city.countryName}` : "—"}</p></div> },
    { key: "t", header: "Time zone", cell: (a) => a.timeZone ?? "—", hideOnMobile: true },
    { key: "g", header: "Coordinates", cell: (a) => a.geoCode?.latitude != null ? `${a.geoCode.latitude}, ${a.geoCode.longitude}` : "—", hideOnMobile: true },
    { key: "x", header: "", align: "right", cell: (a) => <div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${a.iataCode}`} onClick={() => setDlg({ open: true, editing: a })}><Pencil /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${a.iataCode}`} onClick={() => setDel(a)}><Trash2 /></Button></div> },
  ];
  return (
    <>
      <PageHeader eyebrow="Locations" title="Airports" description="Airports available for flights and search." actions={<Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> Add airport</Button>} />
      <DataTable columns={cols} rows={q.data} rowKey={(a) => a.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} searchable searchPlaceholder="Search airports, codes, cities…"
        searchText={(a) => `${a.iataCode} ${a.name} ${a.city?.name ?? ""} ${a.city?.countryName ?? ""}`} empty={{ title: "No airports yet", description: "Add a city first, then add airports to it.", action: <Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> Add airport</Button> }} />
      <AirportDialog open={dlg.open} onOpenChange={(o) => setDlg((d) => ({ ...d, open: o }))} editing={dlg.editing} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete airport?" confirmLabel="Delete" loading={remove.isPending} description={<>Delete <strong>{del?.name}</strong> ({del?.iataCode})? Flights using it may break.</>} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </>
  );
}
