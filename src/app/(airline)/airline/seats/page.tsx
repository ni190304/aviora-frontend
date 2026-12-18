"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Armchair, Eye, LayoutGrid, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FormGrid } from "@/components/forms/field";
import { AircraftPicker } from "@/components/forms/pickers";
import { FormDialog } from "@/components/forms/form-dialog";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, ErrorState, Notice } from "@/components/common/states";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { SeatLegend, SeatMap, fromSeats } from "@/components/seats/seat-map";
import { cabinClassSchema, seatMapSchema, type CabinClassForm, type SeatMapForm } from "@/lib/validations/airline";
import { useCabinClasses, useCabinMutations, useSeatMapForCabin, useSeatMapMutations } from "@/lib/hooks/use-airline";
import { CABIN_CLASSES, CABIN_LABEL } from "@/types/enums";
import { num } from "@/lib/utils/misc";
import type { CabinClassRequest, CabinClassResponse, SeatMapRequest, SeatMapResponse } from "@/types/api";

const blankCabin: CabinClassForm = { name: "ECONOMY", code: "", description: "", displayOrder: "", typicalSeatPitch: "", typicalSeatWidth: "", seatType: "", isActive: true, isBookable: true };

function CabinDialog({ open, onOpenChange, editing, aircraftId }: { open: boolean; onOpenChange: (o: boolean) => void; editing: CabinClassResponse | null; aircraftId: number }) {
  const { create, update } = useCabinMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<CabinClassForm>({ resolver: zodResolver(cabinClassSchema), defaultValues: blankCabin });
  React.useEffect(() => { if (open) reset(editing ? { name: editing.name as CabinClassForm["name"], code: editing.code, description: editing.description ?? "", displayOrder: editing.displayOrder != null ? String(editing.displayOrder) : "", typicalSeatPitch: editing.typicalSeatPitch ? String(editing.typicalSeatPitch) : "", typicalSeatWidth: editing.typicalSeatWidth ? String(editing.typicalSeatWidth) : "", seatType: editing.seatType ?? "", isActive: editing.isActive ?? true, isBookable: editing.isBookable ?? true } : blankCabin); }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const body: CabinClassRequest = { name: v.name, code: v.code.trim().toUpperCase(), description: v.description || undefined, aircraftId, displayOrder: num(v.displayOrder), typicalSeatPitch: num(v.typicalSeatPitch), typicalSeatWidth: num(v.typicalSeatWidth), seatType: v.seatType || undefined, isActive: v.isActive, isBookable: v.isBookable };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit cabin class" : "Add cabin class"} onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Add cabin class"}>
      <FormGrid>
        <Controller control={control} name="name" render={({ field }) => <Field label="Cabin" htmlFor="cn" required><NativeSelect id="cn" {...field}>{CABIN_CLASSES.map((c) => <option key={c} value={c}>{CABIN_LABEL[c]}</option>)}</NativeSelect></Field>} />
        <Field label="Code" htmlFor="cc" error={errors.code?.message} hint="e.g. Y, W, J, F" required><Input id="cc" className="uppercase" {...register("code")} /></Field>
        <Field label="Seat pitch (in)" htmlFor="sp" error={errors.typicalSeatPitch?.message}><Input id="sp" inputMode="numeric" {...register("typicalSeatPitch")} /></Field>
        <Field label="Seat width (in)" htmlFor="sw" error={errors.typicalSeatWidth?.message}><Input id="sw" inputMode="numeric" {...register("typicalSeatWidth")} /></Field>
        <Field label="Display order" htmlFor="do" error={errors.displayOrder?.message}><Input id="do" inputMode="numeric" {...register("displayOrder")} /></Field>
        <Field label="Seat type" htmlFor="stt"><Input id="stt" placeholder="e.g. Recliner" {...register("seatType")} /></Field>
      </FormGrid>
      <Field label="Description" htmlFor="cd"><Input id="cd" {...register("description")} /></Field>
      <div className="flex flex-wrap gap-6">
        <Controller control={control} name="isActive" render={({ field }) => <div className="flex items-center gap-3"><Switch id="ca" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="ca">Active</Label></div>} />
        <Controller control={control} name="isBookable" render={({ field }) => <div className="flex items-center gap-3"><Switch id="cb" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="cb">Bookable</Label></div>} />
      </div>
    </FormDialog>
  );
}

function SeatMapDialog({ open, onOpenChange, cabin, existing }: { open: boolean; onOpenChange: (o: boolean) => void; cabin: CabinClassResponse; existing: SeatMapResponse | null }) {
  const { create, update } = useSeatMapMutations();
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<SeatMapForm>({ resolver: zodResolver(seatMapSchema), defaultValues: { name: "", totalRows: "", leftSeatsPerRow: "", rightSeatsPerRow: "" } });
  React.useEffect(() => { if (open) reset(existing ? { name: existing.name ?? "", totalRows: String(existing.totalRows ?? ""), leftSeatsPerRow: String(existing.leftSeatsPerRow ?? ""), rightSeatsPerRow: String(existing.rightSeatsPerRow ?? "") } : { name: `${CABIN_LABEL[cabin.name as keyof typeof CABIN_LABEL] ?? cabin.name} layout`, totalRows: "", leftSeatsPerRow: "3", rightSeatsPerRow: "3" }); }, [open, existing, cabin, reset]);
  const [r, l, rt] = watch(["totalRows", "leftSeatsPerRow", "rightSeatsPerRow"]);
  const total = (Number(r) || 0) * ((Number(l) || 0) + (Number(rt) || 0));
  const submit = handleSubmit((v) => {
    const body: SeatMapRequest = { name: v.name.trim(), totalRows: Number(v.totalRows), leftSeatsPerRow: Number(v.leftSeatsPerRow), rightSeatsPerRow: Number(v.rightSeatsPerRow), cabinClassId: cabin.id };
    if (existing?.id) update.mutate({ id: existing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={existing ? "Rename seat map" : "Create seat map"} description={`${cabin.code} · ${cabin.name}`} onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={existing ? "Save name" : "Generate seats"}>
      {existing ? <Notice tone="warning" title="Only the name can change">Changing rows or columns doesn&apos;t regenerate seats on the backend, so the layout is locked. Delete and recreate the seat map to change the layout.</Notice>
        : <Notice tone="info">Seats are generated automatically — one per row × column (A, B, C …) with window, middle and aisle types.</Notice>}
      <Field label="Name" htmlFor="smn" error={errors.name?.message} required><Input id="smn" {...register("name")} /></Field>
      <FormGrid className="sm:grid-cols-3">
        <Field label="Rows" htmlFor="tr" error={errors.totalRows?.message} required><Input id="tr" inputMode="numeric" disabled={!!existing} {...register("totalRows")} /></Field>
        <Field label="Left seats / row" htmlFor="ls" error={errors.leftSeatsPerRow?.message} required><Input id="ls" inputMode="numeric" disabled={!!existing} {...register("leftSeatsPerRow")} /></Field>
        <Field label="Right seats / row" htmlFor="rs" error={errors.rightSeatsPerRow?.message} required><Input id="rs" inputMode="numeric" disabled={!!existing} {...register("rightSeatsPerRow")} /></Field>
      </FormGrid>
      {!existing && total > 0 && <p className="text-sm text-muted-foreground">This layout creates <strong className="text-foreground">{total}</strong> seats.</p>}
    </FormDialog>
  );
}

function CabinCard({ cabin, onEdit, onDelete }: { cabin: CabinClassResponse; onEdit: () => void; onDelete: () => void }) {
  const q = useSeatMapForCabin(cabin.id); const { remove } = useSeatMapMutations();
  const [mapDialog, setMapDialog] = React.useState(false); const [view, setView] = React.useState(false); const [delMap, setDelMap] = React.useState(false);
  const sm = q.data;
  const full = sm;
  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between gap-3">
        <div><CardTitle className="flex items-center gap-2">{CABIN_LABEL[cabin.name as keyof typeof CABIN_LABEL] ?? String(cabin.name)}<Badge variant="outline">{cabin.code}</Badge></CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{[cabin.typicalSeatPitch && `${cabin.typicalSeatPitch}" pitch`, cabin.typicalSeatWidth && `${cabin.typicalSeatWidth}" width`, cabin.seatType].filter(Boolean).join(" · ") || cabin.description || "No details"}</p></div>
        <div className="flex gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${cabin.code}`} onClick={onEdit}><Pencil /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${cabin.code}`} onClick={onDelete}><Trash2 /></Button></div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2"><Badge variant={cabin.isActive === false ? "neutral" : "success"}>{cabin.isActive === false ? "Inactive" : "Active"}</Badge>{cabin.isBookable === false && <Badge variant="warning">Not bookable</Badge>}</div>
        {q.isLoading ? <Skeleton className="h-12" /> : sm ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/60 p-3 text-sm">
            <span><LayoutGrid className="mr-1.5 inline size-4 text-primary" /><strong>{sm.name}</strong> · {sm.totalRows} rows · {sm.leftSeatsPerRow}-{sm.rightSeatsPerRow} · {sm.totalSeats ?? (sm.totalRows ?? 0) * ((sm.leftSeatsPerRow ?? 0) + (sm.rightSeatsPerRow ?? 0))} seats</span>
            <span className="flex gap-1"><Button size="sm" variant="outline" onClick={() => setView(true)}><Eye /> Preview</Button><Button size="sm" variant="ghost" onClick={() => setMapDialog(true)}>Rename</Button><Button size="sm" variant="ghost" className="text-destructive" onClick={() => setDelMap(true)}>Delete</Button></span>
          </div>
        ) : <Button variant="outline" size="sm" onClick={() => setMapDialog(true)}><Plus /> Create seat map</Button>}
      </CardContent>
      <SeatMapDialog open={mapDialog} onOpenChange={setMapDialog} cabin={cabin} existing={sm ?? null} />
      <ConfirmDialog open={delMap} onOpenChange={setDelMap} destructive title="Delete seat map?" confirmLabel="Delete" loading={remove.isPending} description="All seats generated from this map will be removed." onConfirm={() => { if (sm?.id) remove.mutate(sm.id, { onSuccess: () => setDelMap(false) }); }} />
      <Dialog open={view} onOpenChange={setView}><DialogContent size="lg"><DialogHeader><DialogTitle>{sm?.name}</DialogTitle><DialogDescription>Layout preview generated from the seat map.</DialogDescription></DialogHeader>
        <DialogBody className="space-y-4">{full?.seats?.length ? <><SeatMap seats={fromSeats(full.seats)} left={full.leftSeatsPerRow} right={full.rightSeatsPerRow} interactive={false} /><SeatLegend showPremium={false} /></> : <EmptyState icon={Armchair} title="No seats returned" description="The seat map exists but the API returned no seat list." />}</DialogBody></DialogContent></Dialog>
    </Card>
  );
}

export default function SeatsPage() {
  const [aircraftId, setAircraftId] = React.useState("");
  const id = aircraftId ? Number(aircraftId) : undefined;
  const q = useCabinClasses(id); const { remove } = useCabinMutations();
  const [dialog, setDialog] = React.useState<{ open: boolean; editing: CabinClassResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<CabinClassResponse | null>(null);
  return (
    <>
      <PageHeader eyebrow="Fleet" title="Cabins & seats" description="Configure cabin classes for an aircraft and generate their seat maps." actions={id && <Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Add cabin class</Button>} />
      <div className="mb-6 max-w-md"><Field label="Aircraft" htmlFor="ac"><AircraftPicker id="ac" value={aircraftId} onChange={setAircraftId} /></Field></div>
      {!id ? <EmptyState icon={Armchair} title="Choose an aircraft" description="Select an aircraft to manage its cabin classes and seat maps." />
        : q.isLoading ? <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
        : q.isError ? <ErrorState error={q.error} onRetry={() => q.refetch()} />
        : (q.data ?? []).length === 0 ? <EmptyState icon={Armchair} title="No cabin classes yet" description="Add a cabin class (e.g. Economy), then create its seat map." action={<Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Add cabin class</Button>} />
        : <div className="grid gap-4 md:grid-cols-2">{q.data!.map((c) => <CabinCard key={c.id} cabin={c} onEdit={() => setDialog({ open: true, editing: c })} onDelete={() => setDel(c)} />)}</div>}
      {id && <CabinDialog open={dialog.open} onOpenChange={(o) => setDialog((d) => ({ ...d, open: o }))} editing={dialog.editing} aircraftId={id} />}
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete cabin class?" confirmLabel="Delete" loading={remove.isPending} description={<>Delete <strong>{del?.code}</strong> and its seat map?</>} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </>
  );
}
