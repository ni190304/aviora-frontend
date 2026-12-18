"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChevronDown, Luggage, Pencil, Plus, ScrollText, Tag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Field, FormGrid, SectionTitle } from "@/components/forms/field";
import { FlightPicker, CabinPicker } from "@/components/forms/pickers";
import { FormDialog } from "@/components/forms/form-dialog";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, ErrorState, Notice } from "@/components/common/states";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { baggageSchema, fareRuleSchema, fareSchema, type BaggageForm, type FareForm, type FareRuleForm } from "@/lib/validations/airline";
import { useAllMyFlights, useBaggageMutations, useFareMutations, useFareRuleMutations, useMyAirline } from "@/lib/hooks/use-airline";
import { useBaggagePolicy, useFareRules, useFares } from "@/lib/hooks/use-booking-flow";
import { fareUnit } from "@/lib/utils/pricing";
import { money } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { num } from "@/lib/utils/misc";
import type { BaggagePolicyResponse, FareRequest, FareResponse, FareRulesResponse } from "@/types/api";

const FLAGS: [keyof FareForm, string][] = [
  ["advanceSeatSelection", "Advance seat selection"], ["preferredSeatChoice", "Preferred seat choice"], ["extraSeatSpace", "Extra seat space"], ["guaranteedSeatTogether", "Seats together"],
  ["priorityCheckin", "Priority check-in"], ["priorityBoarding", "Priority boarding"], ["fastTrackSecurity", "Fast-track security"], ["complimentaryMeals", "Complimentary meals"], ["premiumMealChoice", "Premium meal choice"],
  ["complimentaryBeverages", "Complimentary beverages"], ["inFlightInternet", "In-flight internet"], ["inFlightEntertainment", "In-flight entertainment"], ["freeDateChange", "Free date change"],
  ["partialRefund", "Partial refund"], ["fullRefund", "Full refund"], ["loungeAccess", "Lounge access"], ["airportTransfer", "Airport transfer"],
];
const blankFare = Object.fromEntries([["name", ""], ["rbdCode", ""], ["fareLabel", ""], ["baseFare", ""], ["taxesAndFees", "0"], ["airlineFees", "0"], ...FLAGS.map(([k]) => [k, false])]) as unknown as FareForm;

function FareDialog({ open, onOpenChange, flightId, cabinId }: { open: boolean; onOpenChange: (o: boolean) => void; flightId: number; cabinId: number }) {
  const { create } = useFareMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<FareForm>({ resolver: zodResolver(fareSchema), defaultValues: blankFare });
  React.useEffect(() => { if (open) reset(blankFare); }, [open, reset]);
  const submit = handleSubmit((v) => {
    const parsed = fareSchema.parse(v);
    // currentPrice MUST be 0: the backend adds it on top of base+taxes+fees (BACKEND_GAPS B5).
    const body = { ...parsed, flightId, cabinClassId: cabinId, baseFare: Number(parsed.baseFare), taxesAndFees: Number(parsed.taxesAndFees), airlineFees: Number(parsed.airlineFees), currentPrice: 0, fareLabel: parsed.fareLabel || undefined } as FareRequest;
    create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="New fare" size="lg" onSubmit={submit} submitting={create.isPending} submitLabel="Create fare">
      <FormGrid>
        <Field label="Fare name" htmlFor="fn" error={errors.name?.message} required><Input id="fn" placeholder="Economy Saver" {...register("name")} /></Field>
        <Field label="Booking class (RBD)" htmlFor="rbd" error={errors.rbdCode?.message} hint="One letter, e.g. Y" required><Input id="rbd" maxLength={1} className="uppercase" {...register("rbdCode")} /></Field>
        <Field label="Label" htmlFor="fl" hint="Optional badge, e.g. Flexi"><Input id="fl" {...register("fareLabel")} /></Field>
        <span />
        <Field label="Base fare (₹)" htmlFor="bf" error={errors.baseFare?.message} required><Input id="bf" inputMode="decimal" {...register("baseFare")} /></Field>
        <Field label="Taxes & fees (₹)" htmlFor="tf" error={errors.taxesAndFees?.message} required><Input id="tf" inputMode="decimal" {...register("taxesAndFees")} /></Field>
        <Field label="Airline fees (₹)" htmlFor="af" error={errors.airlineFees?.message} required><Input id="af" inputMode="decimal" {...register("airlineFees")} /></Field>
      </FormGrid>
      <Notice tone="info">Fares can&apos;t be edited after creation on the current backend — delete and recreate to change a price.</Notice>
      <SectionTitle>What&apos;s included</SectionTitle>
      <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">{FLAGS.map(([k, l]) => <Controller key={k} control={control} name={k} render={({ field }) => <div className="flex items-center gap-3"><Switch id={`f-${k}`} checked={!!field.value} onCheckedChange={field.onChange} /><Label htmlFor={`f-${k}`} className="font-normal">{l}</Label></div>} />)}</div>
    </FormDialog>
  );
}

function RuleDialog({ open, onOpenChange, fare, editing, airlineId }: { open: boolean; onOpenChange: (o: boolean) => void; fare: FareResponse; editing: FareRulesResponse | null; airlineId?: number }) {
  const { create, update } = useFareRuleMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<FareRuleForm>({ resolver: zodResolver(fareRuleSchema), defaultValues: { ruleName: "", isRefundable: false, isChangeable: false, changeFee: "", cancellationFee: "", refundDeadlineDays: "", changeDeadlineHours: "" } });
  React.useEffect(() => { if (open) reset(editing ? { ruleName: editing.ruleName, isRefundable: !!editing.isRefundable, isChangeable: !!editing.isChangeable, changeFee: editing.changeFee != null ? String(editing.changeFee) : "", cancellationFee: editing.cancellationFee != null ? String(editing.cancellationFee) : "", refundDeadlineDays: editing.refundDeadlineDays != null ? String(editing.refundDeadlineDays) : "", changeDeadlineHours: editing.changeDeadlineHours != null ? String(editing.changeDeadlineHours) : "" } : { ruleName: `${fare.name} rules`, isRefundable: false, isChangeable: false, changeFee: "", cancellationFee: "", refundDeadlineDays: "", changeDeadlineHours: "" }); }, [open, editing, fare, reset]);
  const submit = handleSubmit((v) => {
    const body = { ruleName: v.ruleName.trim(), fareId: fare.id, airlineId, isRefundable: v.isRefundable, isChangeable: v.isChangeable, changeFee: num(v.changeFee), cancellationFee: num(v.cancellationFee), refundDeadlineDays: num(v.refundDeadlineDays), changeDeadlineHours: num(v.changeDeadlineHours) };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit fare rules" : "Add fare rules"} description={fare.name} onSubmit={submit} submitting={create.isPending || update.isPending}>
      <Field label="Rule name" htmlFor="rn" error={errors.ruleName?.message} required><Input id="rn" {...register("ruleName")} /></Field>
      <div className="flex flex-wrap gap-6">
        <Controller control={control} name="isRefundable" render={({ field }) => <div className="flex items-center gap-3"><Switch id="rf" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="rf">Refundable</Label></div>} />
        <Controller control={control} name="isChangeable" render={({ field }) => <div className="flex items-center gap-3"><Switch id="ch" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="ch">Changeable</Label></div>} />
      </div>
      <FormGrid>
        <Field label="Cancellation fee (₹)" htmlFor="cf" error={errors.cancellationFee?.message}><Input id="cf" inputMode="decimal" {...register("cancellationFee")} /></Field>
        <Field label="Change fee (₹)" htmlFor="chf" error={errors.changeFee?.message}><Input id="chf" inputMode="decimal" {...register("changeFee")} /></Field>
        <Field label="Refund deadline (days before)" htmlFor="rd" error={errors.refundDeadlineDays?.message}><Input id="rd" inputMode="numeric" {...register("refundDeadlineDays")} /></Field>
        <Field label="Change deadline (hours before)" htmlFor="cd" error={errors.changeDeadlineHours?.message}><Input id="cd" inputMode="numeric" {...register("changeDeadlineHours")} /></Field>
      </FormGrid>
    </FormDialog>
  );
}

function BaggageDialog({ open, onOpenChange, fare, editing }: { open: boolean; onOpenChange: (o: boolean) => void; fare: FareResponse; editing: BaggagePolicyResponse | null }) {
  const { create, update } = useBaggageMutations();
  const blank: BaggageForm = { name: "", description: "", cabinBaggageMaxWeight: "", cabinBaggagePieces: "", cabinBaggageWeightPerPiece: "", cabinBaggageMaxDimension: "", checkInBaggageMaxWeight: "", checkInBaggagePieces: "", checkInBaggageWeightPerPiece: "", freeCheckedBagsAllowance: "", priorityBaggage: false, extraBaggageAllowance: false };
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<BaggageForm>({ resolver: zodResolver(baggageSchema), defaultValues: blank });
  const s = (n?: number | null) => (n != null ? String(n) : "");
  React.useEffect(() => { if (open) reset(editing ? { name: editing.name, description: editing.description ?? "", cabinBaggageMaxWeight: s(editing.cabinBaggageMaxWeight), cabinBaggagePieces: s(editing.cabinBaggagePieces), cabinBaggageWeightPerPiece: s(editing.cabinBaggageWeightPerPiece), cabinBaggageMaxDimension: s(editing.cabinBaggageMaxDimension), checkInBaggageMaxWeight: s(editing.checkInBaggageMaxWeight), checkInBaggagePieces: s(editing.checkInBaggagePieces), checkInBaggageWeightPerPiece: s(editing.checkInBaggageWeightPerPiece), freeCheckedBagsAllowance: s(editing.freeCheckedBagsAllowance), priorityBaggage: !!editing.priorityBaggage, extraBaggageAllowance: !!editing.extraBaggageAllowance } : { ...blank, name: `${fare.name} baggage` }); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [open, editing, fare, reset]);
  const submit = handleSubmit((v) => {
    const body = { name: v.name.trim(), fareId: fare.id, description: v.description || undefined, cabinBaggageMaxWeight: num(v.cabinBaggageMaxWeight), cabinBaggagePieces: num(v.cabinBaggagePieces), cabinBaggageWeightPerPiece: num(v.cabinBaggageWeightPerPiece), cabinBaggageMaxDimension: num(v.cabinBaggageMaxDimension), checkInBaggageMaxWeight: num(v.checkInBaggageMaxWeight), checkInBaggagePieces: num(v.checkInBaggagePieces), checkInBaggageWeightPerPiece: num(v.checkInBaggageWeightPerPiece), freeCheckedBagsAllowance: num(v.freeCheckedBagsAllowance), priorityBaggage: v.priorityBaggage, extraBaggageAllowance: v.extraBaggageAllowance };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  const f = (k: keyof BaggageForm, label: string) => <Field label={label} htmlFor={k} error={errors[k]?.message as string | undefined}><Input id={k} inputMode="decimal" {...register(k)} /></Field>;
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit baggage policy" : "Add baggage policy"} description={fare.name} size="lg" onSubmit={submit} submitting={create.isPending || update.isPending}>
      <FormGrid><Field label="Policy name" htmlFor="bn" error={errors.name?.message} required><Input id="bn" {...register("name")} /></Field><Field label="Description" htmlFor="bd"><Input id="bd" {...register("description")} /></Field></FormGrid>
      <SectionTitle>Cabin baggage</SectionTitle><FormGrid className="sm:grid-cols-4">{f("cabinBaggagePieces", "Pieces")}{f("cabinBaggageMaxWeight", "Max weight (kg)")}{f("cabinBaggageWeightPerPiece", "Per piece (kg)")}{f("cabinBaggageMaxDimension", "Max dim. (cm)")}</FormGrid>
      <SectionTitle>Check-in baggage</SectionTitle><FormGrid className="sm:grid-cols-4">{f("checkInBaggagePieces", "Pieces")}{f("checkInBaggageMaxWeight", "Max weight (kg)")}{f("checkInBaggageWeightPerPiece", "Per piece (kg)")}{f("freeCheckedBagsAllowance", "Free bags")}</FormGrid>
      <div className="flex flex-wrap gap-6">
        <Controller control={control} name="priorityBaggage" render={({ field }) => <div className="flex items-center gap-3"><Switch id="pb" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="pb">Priority baggage</Label></div>} />
        <Controller control={control} name="extraBaggageAllowance" render={({ field }) => <div className="flex items-center gap-3"><Switch id="eb" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="eb">Extra allowance</Label></div>} />
      </div>
    </FormDialog>
  );
}

function FareCard({ fare, airlineId, onDelete }: { fare: FareResponse; airlineId?: number; onDelete: () => void }) {
  const [open, setOpen] = React.useState(false);
  const rules = useFareRules(open ? fare.id : undefined); const bag = useBaggagePolicy(open ? fare.id : undefined);
  const { remove: rmRule } = useFareRuleMutations(); const { remove: rmBag } = useBaggageMutations();
  const [ruleDlg, setRuleDlg] = React.useState(false); const [bagDlg, setBagDlg] = React.useState(false);
  const perks = FLAGS.filter(([k]) => (fare as unknown as Record<string, unknown>)[k] === true);
  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><div className="flex flex-wrap items-center gap-2"><h3 className="text-base font-bold">{fare.name}</h3><Badge variant="outline">{fare.rbdCode}</Badge>{fare.fareLabel && <Badge>{fare.fareLabel}</Badge>}</div>
            <p className="mt-1 text-xs text-muted-foreground">base {money(fare.baseFare)} + taxes {money(fare.taxesAndFees ?? 0)} + fees {money(fare.airlineFees ?? 0)}{(fare.currentPrice ?? 0) > 0 && <span className="font-semibold text-warning"> · surcharge {money(fare.currentPrice)}</span>}</p></div>
          <div className="flex items-center gap-2"><span className="text-xl font-extrabold text-accent tabular-nums">{money(fareUnit(fare))}</span><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${fare.name}`} onClick={onDelete}><Trash2 /></Button></div>
        </div>
        {perks.length > 0 && <div className="flex flex-wrap gap-1.5">{perks.map(([k, l]) => <span key={k} className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">{l}</span>)}</div>}
        <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex items-center gap-1 text-xs font-semibold text-primary">Baggage policy & fare rules <ChevronDown className={cn("size-3.5 transition", open && "rotate-180")} /></button>
        {open && (
          <div className="grid gap-4 border-t pt-4 md:grid-cols-2">
            <div className="space-y-2"><p className="flex items-center gap-2 text-sm font-bold"><Luggage className="size-4" /> Baggage policy</p>
              {bag.isLoading ? <Skeleton className="h-16" /> : bag.data ? <div className="space-y-2 text-sm text-muted-foreground"><p className="font-semibold text-foreground">{bag.data.name}</p><p>Cabin: {bag.data.cabinBaggagePieces ?? "—"} pc · {bag.data.cabinBaggageMaxWeight ?? "—"} kg</p><p>Check-in: {bag.data.checkInBaggagePieces ?? "—"} pc · {bag.data.checkInBaggageMaxWeight ?? "—"} kg</p>
                <div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => setBagDlg(true)}><Pencil /> Edit</Button><Button size="sm" variant="ghost" className="text-destructive" loading={rmBag.isPending} onClick={() => rmBag.mutate(bag.data!.id)}>Remove</Button></div></div>
                : <Button size="sm" variant="outline" onClick={() => setBagDlg(true)}><Plus /> Add baggage policy</Button>}</div>
            <div className="space-y-2"><p className="flex items-center gap-2 text-sm font-bold"><ScrollText className="size-4" /> Fare rules</p>
              {rules.isLoading ? <Skeleton className="h-16" /> : rules.data ? <div className="space-y-2 text-sm text-muted-foreground"><p className="font-semibold text-foreground">{rules.data.ruleName}</p><p>{rules.data.isRefundable ? `Refundable · fee ${money(rules.data.cancellationFee ?? 0)}` : "Non-refundable"}</p><p>{rules.data.isChangeable ? `Changeable · fee ${money(rules.data.changeFee ?? 0)}` : "Not changeable"}</p>
                <div className="flex gap-1"><Button size="sm" variant="outline" onClick={() => setRuleDlg(true)}><Pencil /> Edit</Button><Button size="sm" variant="ghost" className="text-destructive" loading={rmRule.isPending} onClick={() => rmRule.mutate(rules.data!.id)}>Remove</Button></div></div>
                : <Button size="sm" variant="outline" onClick={() => setRuleDlg(true)}><Plus /> Add fare rules</Button>}</div>
          </div>
        )}
      </CardContent>
      <RuleDialog open={ruleDlg} onOpenChange={setRuleDlg} fare={fare} editing={rules.data ?? null} airlineId={airlineId} />
      <BaggageDialog open={bagDlg} onOpenChange={setBagDlg} fare={fare} editing={bag.data ?? null} />
    </Card>
  );
}

export default function PricingPage() {
  const [flight, setFlight] = React.useState(""); const [cabin, setCabin] = React.useState("");
  const flights = useAllMyFlights(); const airline = useMyAirline();
  const aircraftId = flights.data?.content.find((f) => String(f.id) === flight)?.aircraft?.id;
  const fares = useFares(flight ? Number(flight) : undefined, cabin ? Number(cabin) : undefined);
  const { remove } = useFareMutations();
  const [dlg, setDlg] = React.useState(false); const [del, setDel] = React.useState<FareResponse | null>(null);
  const ready = !!flight && !!cabin;
  return (
    <>
      <PageHeader eyebrow="Commercial" title="Fares & policies" description="Fares are priced per flight and cabin. Each fare can carry a baggage policy and fare rules." actions={ready && <Button onClick={() => setDlg(true)}><Plus /> New fare</Button>} />
      <div className="mb-6 grid max-w-2xl gap-4 sm:grid-cols-2">
        <Field label="Flight" htmlFor="pf"><FlightPicker id="pf" value={flight} onChange={(v) => { setFlight(v); setCabin(""); }} /></Field>
        <Field label="Cabin class" htmlFor="pc"><CabinPicker id="pc" aircraftId={aircraftId} value={cabin} onChange={setCabin} /></Field>
      </div>
      {!ready ? <EmptyState icon={Tag} title="Select a flight and cabin" description="Choose a flight and one of its aircraft's cabin classes to manage fares." />
        : fares.isLoading ? <div className="space-y-3"><Skeleton className="h-32" /><Skeleton className="h-32" /></div>
        : fares.isError ? <ErrorState error={fares.error} onRetry={() => fares.refetch()} />
        : (fares.data ?? []).length === 0 ? <EmptyState icon={Tag} title="No fares yet" description="Customers can only find this flight in this cabin once it has a fare." action={<Button onClick={() => setDlg(true)}><Plus /> New fare</Button>} />
        : <div className="space-y-4">{fares.data!.map((f) => <FareCard key={f.id} fare={f} airlineId={airline.data?.id} onDelete={() => setDel(f)} />)}</div>}
      {ready && <FareDialog open={dlg} onOpenChange={setDlg} flightId={Number(flight)} cabinId={Number(cabin)} />}
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete fare?" confirmLabel="Delete" loading={remove.isPending} description={<>Delete <strong>{del?.name}</strong>? Its baggage policy and rules go with it.</>} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </>
  );
}
