"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Briefcase, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Field, FormGrid, SectionTitle } from "@/components/forms/field";
import { CabinPicker, FlightPicker } from "@/components/forms/pickers";
import { FormDialog } from "@/components/forms/form-dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, Notice } from "@/components/common/states";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { ancillarySchema, coverageSchema, flightCabinAncillarySchema, type AncillaryForm, type CoverageForm, type FlightCabinAncillaryForm } from "@/lib/validations/airline";
import { useAllMyFlights, useAncillaries, useAncillaryMutations, useCoverageMutations, useCoverages, useFcAncillaryMutations, useFlightCabinAncillaries } from "@/lib/hooks/use-airline";
import { ANCILLARY_TYPES, COVERAGE_TYPES } from "@/types/enums";
import { humanize, money } from "@/lib/utils/format";
import { num } from "@/lib/utils/misc";
import type { AncillaryRequest, AncillaryResponse, FlightCabinAncillaryResponse, InsuranceCoverageResponse } from "@/types/api";

const blankA: AncillaryForm = { type: "BAGGAGE", name: "", subType: "", rfisc: "", description: "", iconUrl: "", displayOrder: "", baggageWeight: "", baggageUnit: "kg", baggagePieces: "", baggageCategory: "", protectionSummary: "" };

function AncillaryDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: AncillaryResponse | null }) {
  const { create, update } = useAncillaryMutations();
  const { register, control, handleSubmit, reset, watch, formState: { errors } } = useForm<AncillaryForm>({ resolver: zodResolver(ancillarySchema), defaultValues: blankA });
  React.useEffect(() => { if (open) { const b = editing?.metadata?.baggage; reset(editing ? { type: editing.type, name: editing.name, subType: editing.subType ?? "", rfisc: editing.rfisc ?? "", description: editing.description ?? "", iconUrl: editing.iconUrl ?? "", displayOrder: editing.displayOrder != null ? String(editing.displayOrder) : "", baggageWeight: b?.weight != null ? String(b.weight) : "", baggageUnit: b?.unit ?? "kg", baggagePieces: b?.pieces != null ? String(b.pieces) : "", baggageCategory: b?.category ?? "", protectionSummary: editing.metadata?.protectionSummary ?? "" } : blankA); } }, [open, editing, reset]);
  const type = watch("type");
  const submit = handleSubmit((v) => {
    const metadata = v.type === "BAGGAGE" ? (v.baggageWeight || v.baggagePieces || v.baggageCategory ? { baggage: { weight: num(v.baggageWeight), unit: v.baggageUnit || "kg", pieces: num(v.baggagePieces), category: v.baggageCategory || undefined } } : undefined) : (v.protectionSummary ? { protectionSummary: v.protectionSummary } : undefined);
    const body: AncillaryRequest = { type: v.type, name: v.name.trim(), subType: v.subType || undefined, rfisc: v.rfisc || undefined, description: v.description || undefined, iconUrl: v.iconUrl || undefined, displayOrder: num(v.displayOrder), metadata };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit service" : "New ancillary service"} size="lg" onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Create service"}>
      <FormGrid>
        <Controller control={control} name="type" render={({ field }) => <Field label="Type" htmlFor="at" required><NativeSelect id="at" {...field}>{ANCILLARY_TYPES.map((t) => <option key={t} value={t}>{humanize(t)}</option>)}</NativeSelect></Field>} />
        <Field label="Name" htmlFor="an" error={errors.name?.message} required><Input id="an" placeholder="Extra 15 kg baggage" {...register("name")} /></Field>
        <Field label="Sub-type" htmlFor="ast" error={errors.subType?.message}><Input id="ast" {...register("subType")} /></Field>
        <Field label="RFISC code" htmlFor="ar" error={errors.rfisc?.message}><Input id="ar" {...register("rfisc")} /></Field>
      </FormGrid>
      <Field label="Description" htmlFor="ad" error={errors.description?.message}><Textarea id="ad" {...register("description")} /></Field>
      {type === "BAGGAGE" ? (<><SectionTitle>Baggage details</SectionTitle><FormGrid className="sm:grid-cols-4"><Field label="Weight" htmlFor="bw" error={errors.baggageWeight?.message}><Input id="bw" inputMode="decimal" {...register("baggageWeight")} /></Field><Field label="Unit" htmlFor="bu"><Input id="bu" {...register("baggageUnit")} /></Field><Field label="Pieces" htmlFor="bp" error={errors.baggagePieces?.message}><Input id="bp" inputMode="numeric" {...register("baggagePieces")} /></Field><Field label="Category" htmlFor="bc"><Input id="bc" placeholder="Checked" {...register("baggageCategory")} /></Field></FormGrid></>)
        : <Field label="Protection summary" htmlFor="ps"><Input id="ps" {...register("protectionSummary")} /></Field>}
      <FormGrid><Field label="Icon URL" htmlFor="ai" error={errors.iconUrl?.message}><Input id="ai" {...register("iconUrl")} /></Field><Field label="Display order" htmlFor="ao" error={errors.displayOrder?.message}><Input id="ao" inputMode="numeric" {...register("displayOrder")} /></Field></FormGrid>
    </FormDialog>
  );
}

function CoverageDialog({ open, onOpenChange, ancillaryId, editing }: { open: boolean; onOpenChange: (o: boolean) => void; ancillaryId: number; editing: InsuranceCoverageResponse | null }) {
  const { create, update } = useCoverageMutations();
  const blank: CoverageForm = { coverageType: "BAGGAGE_LOSS", name: "", description: "", coverageAmount: "", isFlat: true, claimCondition: "", emergencyContact: "", displayOrder: "", active: true };
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<CoverageForm>({ resolver: zodResolver(coverageSchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? { coverageType: editing.coverageType, name: editing.name, description: editing.description ?? "", coverageAmount: String(editing.coverageAmount), isFlat: editing.isFlat !== false, claimCondition: editing.claimCondition ?? "", emergencyContact: editing.emergencyContact ?? "", displayOrder: editing.displayOrder != null ? String(editing.displayOrder) : "", active: editing.active !== false } : blank); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const body = { ancillaryId, coverageType: v.coverageType, name: v.name.trim(), description: v.description || undefined, coverageAmount: Number(v.coverageAmount), isFlat: v.isFlat, claimCondition: v.claimCondition || undefined, emergencyContact: v.emergencyContact || undefined, displayOrder: num(v.displayOrder), active: v.active };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit coverage" : "Add insurance coverage"} size="lg" onSubmit={submit} submitting={create.isPending || update.isPending}>
      <FormGrid>
        <Controller control={control} name="coverageType" render={({ field }) => <Field label="Coverage type" htmlFor="ct" required><NativeSelect id="ct" {...field}>{COVERAGE_TYPES.map((t) => <option key={t} value={t}>{humanize(t)}</option>)}</NativeSelect></Field>} />
        <Field label="Name" htmlFor="cn" error={errors.name?.message} required><Input id="cn" {...register("name")} /></Field>
        <Field label="Coverage amount (₹)" htmlFor="ca" error={errors.coverageAmount?.message} required><Input id="ca" inputMode="decimal" {...register("coverageAmount")} /></Field>
        <Field label="Emergency contact" htmlFor="ec" error={errors.emergencyContact?.message}><Input id="ec" {...register("emergencyContact")} /></Field>
      </FormGrid>
      <Field label="Description" htmlFor="cd" error={errors.description?.message}><Input id="cd" {...register("description")} /></Field>
      <Field label="Claim condition" htmlFor="cc" error={errors.claimCondition?.message}><Input id="cc" {...register("claimCondition")} /></Field>
      <div className="flex flex-wrap gap-6">
        <Controller control={control} name="isFlat" render={({ field }) => <div className="flex items-center gap-3"><Switch id="fl" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="fl">Flat amount</Label></div>} />
        <Controller control={control} name="active" render={({ field }) => <div className="flex items-center gap-3"><Switch id="ac" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="ac">Active</Label></div>} />
      </div>
    </FormDialog>
  );
}

function FcDialog({ open, onOpenChange, flightId, cabinId, ancillaries, editing }: { open: boolean; onOpenChange: (o: boolean) => void; flightId: number; cabinId: number; ancillaries: AncillaryResponse[]; editing: FlightCabinAncillaryResponse | null }) {
  const { create, update } = useFcAncillaryMutations();
  const blank: FlightCabinAncillaryForm = { ancillaryId: "", price: "0", maxQuantity: "", available: true, includedInFare: false };
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<FlightCabinAncillaryForm>({ resolver: zodResolver(flightCabinAncillarySchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? { ancillaryId: String(editing.ancillary.id), price: String(editing.price ?? 0), maxQuantity: editing.maxQuantity != null ? String(editing.maxQuantity) : "", available: editing.available !== false, includedInFare: !!editing.includedInFare } : blank); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const body = { flightId, cabinClassId: cabinId, ancillaryId: Number(v.ancillaryId), price: Number(v.price), maxQuantity: num(v.maxQuantity), available: v.available, includedInFare: v.includedInFare };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit offering" : "Offer a service on this flight cabin"} onSubmit={submit} submitting={create.isPending || update.isPending}>
      <Field label="Service" htmlFor="fa" error={errors.ancillaryId?.message} required><NativeSelect id="fa" disabled={!!editing} {...register("ancillaryId")}><option value="">{ancillaries.length ? "Select a service" : "Create a service first"}</option>{ancillaries.map((a) => <option key={a.id} value={a.id}>{a.name} ({humanize(a.type)})</option>)}</NativeSelect></Field>
      <FormGrid><Field label="Price (₹)" htmlFor="fp" error={errors.price?.message} required><Input id="fp" inputMode="decimal" {...register("price")} /></Field><Field label="Max quantity" htmlFor="fq" error={errors.maxQuantity?.message}><Input id="fq" inputMode="numeric" {...register("maxQuantity")} /></Field></FormGrid>
      <div className="flex flex-wrap gap-6">
        <Controller control={control} name="available" render={({ field }) => <div className="flex items-center gap-3"><Switch id="fav" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="fav">Available</Label></div>} />
        <Controller control={control} name="includedInFare" render={({ field }) => <div className="flex items-center gap-3"><Switch id="fin" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="fin">Included in fare</Label></div>} />
      </div>
    </FormDialog>
  );
}

function Coverages({ ancillaries }: { ancillaries: AncillaryResponse[] }) {
  const [aid, setAid] = React.useState("");
  const insurance = ancillaries.filter((a) => a.type === "TRAVEL_PROTECTION");
  const q = useCoverages(aid ? Number(aid) : undefined); const { remove } = useCoverageMutations();
  const [dlg, setDlg] = React.useState<{ open: boolean; editing: InsuranceCoverageResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<InsuranceCoverageResponse | null>(null);
  const cols: Column<InsuranceCoverageResponse>[] = [
    { key: "n", header: "Coverage", cell: (c) => <div><p className="font-bold">{c.name}</p><p className="text-xs text-muted-foreground">{humanize(c.coverageType)}</p></div> },
    { key: "a", header: "Amount", cell: (c) => money(c.coverageAmount) }, { key: "s", header: "Status", cell: (c) => <Badge variant={c.active === false ? "neutral" : "success"}>{c.active === false ? "Inactive" : "Active"}</Badge> },
    { key: "x", header: "", align: "right", cell: (c) => <div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${c.name}`} onClick={() => setDlg({ open: true, editing: c })}><Pencil /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${c.name}`} onClick={() => setDel(c)}><Trash2 /></Button></div> },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3"><div className="w-full max-w-sm"><Field label="Travel-protection service" htmlFor="ins"><NativeSelect id="ins" value={aid} onChange={(e) => setAid(e.target.value)}><option value="">{insurance.length ? "Select a service" : "No travel-protection services yet"}</option>{insurance.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}</NativeSelect></Field></div>{aid && <Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> Add coverage</Button>}</div>
      {!aid ? <EmptyState icon={ShieldCheck} title="Choose an insurance service" description="Coverages belong to a Travel protection ancillary service." /> : <DataTable columns={cols} rows={q.data} rowKey={(c) => c.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} empty={{ title: "No coverages yet", description: "Add what this protection plan covers." }} />}
      {aid && <CoverageDialog open={dlg.open} onOpenChange={(o) => setDlg((d) => ({ ...d, open: o }))} ancillaryId={Number(aid)} editing={dlg.editing} />}
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Remove coverage?" confirmLabel="Remove" loading={remove.isPending} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </div>
  );
}

function FlightOfferings({ ancillaries }: { ancillaries: AncillaryResponse[] }) {
  const [flight, setFlight] = React.useState(""); const [cabin, setCabin] = React.useState("");
  const flights = useAllMyFlights();
  const aircraftId = flights.data?.content.find((f) => String(f.id) === flight)?.aircraft?.id;
  const q = useFlightCabinAncillaries(flight ? Number(flight) : undefined, cabin ? Number(cabin) : undefined); const { remove } = useFcAncillaryMutations();
  const [dlg, setDlg] = React.useState<{ open: boolean; editing: FlightCabinAncillaryResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<FlightCabinAncillaryResponse | null>(null);
  const ready = !!flight && !!cabin;
  const cols: Column<FlightCabinAncillaryResponse>[] = [
    { key: "n", header: "Service", cell: (x) => <div><p className="font-bold">{x.ancillary.name}</p><p className="text-xs text-muted-foreground">{humanize(x.ancillary.type)}</p></div> },
    { key: "p", header: "Price", cell: (x) => x.includedInFare ? <Badge variant="success">Included</Badge> : money(x.price) }, { key: "m", header: "Max qty", cell: (x) => x.maxQuantity ?? "—", hideOnMobile: true },
    { key: "a", header: "Status", cell: (x) => <Badge variant={x.available === false ? "neutral" : "success"}>{x.available === false ? "Unavailable" : "Available"}</Badge> },
    { key: "x", header: "", align: "right", cell: (x) => <div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label="Edit offering" onClick={() => setDlg({ open: true, editing: x })}><Pencil /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label="Remove offering" onClick={() => setDel(x)}><Trash2 /></Button></div> },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3"><div className="grid w-full max-w-2xl gap-4 sm:grid-cols-2"><Field label="Flight" htmlFor="of"><FlightPicker id="of" value={flight} onChange={(v) => { setFlight(v); setCabin(""); }} /></Field><Field label="Cabin class" htmlFor="oc"><CabinPicker id="oc" aircraftId={aircraftId} value={cabin} onChange={setCabin} /></Field></div>{ready && <Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> Offer a service</Button>}</div>
      {!ready ? <EmptyState icon={Briefcase} title="Choose a flight and cabin" description="Select which services customers can add for a flight's cabin." /> : <DataTable columns={cols} rows={q.data} rowKey={(x) => x.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} empty={{ title: "Nothing offered yet", description: "Offer a baggage or protection service to this cabin." }} />}
      {ready && <FcDialog open={dlg.open} onOpenChange={(o) => setDlg((d) => ({ ...d, open: o }))} flightId={Number(flight)} cabinId={Number(cabin)} ancillaries={ancillaries} editing={dlg.editing} />}
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Remove this offering?" confirmLabel="Remove" loading={remove.isPending} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </div>
  );
}

export default function AncillariesPage() {
  const q = useAncillaries(); const { remove } = useAncillaryMutations();
  const [dlg, setDlg] = React.useState<{ open: boolean; editing: AncillaryResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<AncillaryResponse | null>(null);
  const cols: Column<AncillaryResponse>[] = [
    { key: "n", header: "Service", cell: (a) => <div><p className="font-bold">{a.name}</p><p className="text-xs text-muted-foreground">{a.subType ?? a.description ?? ""}</p></div> },
    { key: "t", header: "Type", cell: (a) => <Badge variant={a.type === "BAGGAGE" ? "info" : "default"}>{humanize(a.type)}</Badge> },
    { key: "d", header: "Details", hideOnMobile: true, cell: (a) => a.type === "BAGGAGE" ? [a.metadata?.baggage?.weight && `${a.metadata.baggage.weight}${a.metadata.baggage.unit ?? "kg"}`, a.metadata?.baggage?.pieces && `${a.metadata.baggage.pieces} pc`].filter(Boolean).join(" · ") || "—" : `${a.coverages?.length ?? 0} coverage(s)` },
    { key: "x", header: "", align: "right", cell: (a) => <div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${a.name}`} onClick={() => setDlg({ open: true, editing: a })}><Pencil /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${a.name}`} onClick={() => setDel(a)}><Trash2 /></Button></div> },
  ];
  return (
    <>
      <PageHeader eyebrow="Commercial" title="Ancillary services" description="Baggage and travel-protection add-ons, and which flights offer them." />
      <Tabs defaultValue="services">
        <TabsList><TabsTrigger value="services">Services</TabsTrigger><TabsTrigger value="coverage">Insurance coverage</TabsTrigger><TabsTrigger value="offerings">Flight offerings</TabsTrigger></TabsList>
        <TabsContent value="services" className="space-y-4">
          <Notice tone="info">If this list stays empty after creating a service, the backend may be filing it under your user id instead of your airline id (known issue).</Notice>
          <div className="flex justify-end"><Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> New service</Button></div>
          <DataTable columns={cols} rows={q.data} rowKey={(a) => a.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} searchable searchPlaceholder="Search services…" empty={{ title: "No services yet", description: "Create a baggage or protection service.", action: <Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> New service</Button> }} />
        </TabsContent>
        <TabsContent value="coverage"><Coverages ancillaries={q.data ?? []} /></TabsContent>
        <TabsContent value="offerings"><FlightOfferings ancillaries={q.data ?? []} /></TabsContent>
      </Tabs>
      <AncillaryDialog open={dlg.open} onOpenChange={(o) => setDlg((d) => ({ ...d, open: o }))} editing={dlg.editing} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete service?" confirmLabel="Delete" loading={remove.isPending} description={<>Delete <strong>{del?.name}</strong>?</>} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </>
  );
}
