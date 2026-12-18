"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Field, FormGrid } from "@/components/forms/field";
import { FlightPicker } from "@/components/forms/pickers";
import { FormDialog } from "@/components/forms/form-dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { EmptyState, ErrorState } from "@/components/common/states";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { flightMealSchema, mealSchema, type FlightMealForm, type MealForm } from "@/lib/validations/airline";
import { useFlightMealMutations, useFlightMeals, useMealMutations, useMeals } from "@/lib/hooks/use-airline";
import { money } from "@/lib/utils/format";
import { num } from "@/lib/utils/misc";
import type { FlightMealResponse, MealRequest, MealResponse } from "@/types/api";

const blank: MealForm = { code: "", name: "", mealType: "", dietaryRestriction: "", ingredients: "", imageUrl: "", requiresAdvanceBooking: false, advanceBookingHours: "", displayOrder: "" };

function MealDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: MealResponse | null }) {
  const { create, update } = useMealMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<MealForm>({ resolver: zodResolver(mealSchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? { code: editing.code, name: editing.name, mealType: editing.mealType ?? "", dietaryRestriction: editing.dietaryRestriction ?? "", ingredients: editing.ingredients ?? "", imageUrl: editing.imageUrl ?? "", requiresAdvanceBooking: !!editing.requiresAdvanceBooking, advanceBookingHours: editing.advanceBookingHours != null ? String(editing.advanceBookingHours) : "", displayOrder: editing.displayOrder != null ? String(editing.displayOrder) : "" } : blank); }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const body: MealRequest = { code: v.code.trim(), name: v.name.trim(), mealType: v.mealType.trim(), dietaryRestriction: v.dietaryRestriction || undefined, ingredients: v.ingredients || undefined, imageUrl: v.imageUrl || undefined, requiresAdvanceBooking: v.requiresAdvanceBooking, advanceBookingHours: num(v.advanceBookingHours), displayOrder: num(v.displayOrder) };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit meal" : "Add meal"} onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Add meal"}>
      <FormGrid>
        <Field label="Code" htmlFor="mc" error={errors.code?.message} required><Input id="mc" {...register("code")} /></Field>
        <Field label="Name" htmlFor="mn" error={errors.name?.message} required><Input id="mn" {...register("name")} /></Field>
        <Field label="Meal type" htmlFor="mt" error={errors.mealType?.message} hint="e.g. Breakfast, Lunch, Snack" required><Input id="mt" {...register("mealType")} /></Field>
        <Field label="Dietary" htmlFor="md" error={errors.dietaryRestriction?.message} hint="e.g. Vegetarian, Vegan"><Input id="md" {...register("dietaryRestriction")} /></Field>
      </FormGrid>
      <Field label="Ingredients" htmlFor="mi" error={errors.ingredients?.message}><Input id="mi" {...register("ingredients")} /></Field>
      <Field label="Image URL" htmlFor="mu" error={errors.imageUrl?.message}><Input id="mu" placeholder="https://" {...register("imageUrl")} /></Field>
      <FormGrid>
        <Field label="Advance booking (hours)" htmlFor="ah" error={errors.advanceBookingHours?.message}><Input id="ah" inputMode="numeric" {...register("advanceBookingHours")} /></Field>
        <Field label="Display order" htmlFor="mo" error={errors.displayOrder?.message}><Input id="mo" inputMode="numeric" {...register("displayOrder")} /></Field>
      </FormGrid>
      <Controller control={control} name="requiresAdvanceBooking" render={({ field }) => <div className="flex items-center gap-3"><Switch id="rab" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="rab">Requires advance booking</Label></div>} />
    </FormDialog>
  );
}

function FlightMealDialog({ open, onOpenChange, flightId, meals }: { open: boolean; onOpenChange: (o: boolean) => void; flightId: number; meals: MealResponse[] }) {
  const { create } = useFlightMealMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<FlightMealForm>({ resolver: zodResolver(flightMealSchema), defaultValues: { mealId: "", price: "0", available: true, displayOrder: "" } });
  React.useEffect(() => { if (open) reset({ mealId: "", price: "0", available: true, displayOrder: "" }); }, [open, reset]);
  const submit = handleSubmit((v) => create.mutate({ flightId, mealId: Number(v.mealId), price: Number(v.price), available: v.available, displayOrder: num(v.displayOrder) }, { onSuccess: () => onOpenChange(false) }));
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title="Offer a meal on this flight" onSubmit={submit} submitting={create.isPending} submitLabel="Add to flight">
      <Field label="Meal" htmlFor="fm" error={errors.mealId?.message} required><NativeSelect id="fm" aria-invalid={!!errors.mealId} {...register("mealId")}><option value="">{meals.length ? "Select a meal" : "Create a meal in the catalogue first"}</option>{meals.map((m) => <option key={m.id} value={m.id}>{m.name} ({m.mealType})</option>)}</NativeSelect></Field>
      <FormGrid><Field label="Price (₹)" htmlFor="fp" error={errors.price?.message} hint="0 for complimentary" required><Input id="fp" inputMode="decimal" {...register("price")} /></Field><Field label="Display order" htmlFor="fdo"><Input id="fdo" inputMode="numeric" {...register("displayOrder")} /></Field></FormGrid>
      <Controller control={control} name="available" render={({ field }) => <div className="flex items-center gap-3"><Switch id="fa" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="fa">Available to book</Label></div>} />
    </FormDialog>
  );
}

export default function MealsPage() {
  const meals = useMeals(); const { remove, availability } = useMealMutations();
  const [flight, setFlight] = React.useState(""); const fm = useFlightMeals(flight ? Number(flight) : undefined); const fmm = useFlightMealMutations();
  const [dlg, setDlg] = React.useState<{ open: boolean; editing: MealResponse | null }>({ open: false, editing: null });
  const [fmDlg, setFmDlg] = React.useState(false);
  const [del, setDel] = React.useState<MealResponse | null>(null); const [delFm, setDelFm] = React.useState<FlightMealResponse | null>(null);
  const mealCols: Column<MealResponse>[] = [
    { key: "n", header: "Meal", cell: (m) => <div><p className="font-bold">{m.name}</p><p className="text-xs text-muted-foreground">{m.code} · {m.mealType}</p></div> },
    { key: "d", header: "Dietary", cell: (m) => m.dietaryRestriction || "—", hideOnMobile: true },
    { key: "a", header: "Available", cell: (m) => <Switch checked={m.available !== false} onCheckedChange={(v) => availability.mutate({ id: m.id, available: v })} aria-label={`Toggle availability of ${m.name}`} /> },
    { key: "x", header: "", align: "right", cell: (m) => <div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${m.name}`} onClick={() => setDlg({ open: true, editing: m })}><Pencil /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${m.name}`} onClick={() => setDel(m)}><Trash2 /></Button></div> },
  ];
  const fmCols: Column<FlightMealResponse>[] = [
    { key: "n", header: "Meal", cell: (x) => <div><p className="font-bold">{x.meal.name}</p><p className="text-xs text-muted-foreground">{x.meal.mealType}</p></div> },
    { key: "p", header: "Price", cell: (x) => x.price ? money(x.price) : "Free" },
    { key: "a", header: "Available", cell: (x) => <Switch checked={x.available !== false} onCheckedChange={(v) => fmm.availability.mutate({ id: x.id, available: v })} aria-label={`Toggle availability of ${x.meal.name}`} /> },
    { key: "x", header: "", align: "right", cell: (x) => <Button variant="ghost" size="icon" className="text-destructive" aria-label={`Remove ${x.meal.name}`} onClick={() => setDelFm(x)}><Trash2 /></Button> },
  ];
  return (
    <>
      <PageHeader eyebrow="Commercial" title="Meals" description="Build a meal catalogue, then choose what each flight offers." />
      <Tabs defaultValue="catalogue">
        <TabsList><TabsTrigger value="catalogue">Meal catalogue</TabsTrigger><TabsTrigger value="flight">Flight meals</TabsTrigger></TabsList>
        <TabsContent value="catalogue" className="space-y-4">
          <div className="flex justify-end"><Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> Add meal</Button></div>
          <DataTable columns={mealCols} rows={meals.data} rowKey={(m) => m.id} loading={meals.isLoading} error={meals.error} onRetry={() => meals.refetch()} searchable searchPlaceholder="Search meals…" empty={{ title: "No meals yet", description: "Add meals to your catalogue.", action: <Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> Add meal</Button> }} />
        </TabsContent>
        <TabsContent value="flight" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3"><div className="w-full max-w-sm"><Field label="Flight" htmlFor="mf"><FlightPicker id="mf" value={flight} onChange={setFlight} /></Field></div>{flight && <Button onClick={() => setFmDlg(true)}><Plus /> Offer a meal</Button>}</div>
          {!flight ? <EmptyState icon={Utensils} title="Choose a flight" description="Select a flight to manage the meals it offers." />
            : fm.isError ? <ErrorState error={fm.error} onRetry={() => fm.refetch()} /> : fm.isLoading ? <Skeleton className="h-40" />
            : <DataTable columns={fmCols} rows={fm.data} rowKey={(x) => x.id} empty={{ title: "No meals on this flight", description: "Offer a meal from your catalogue.", action: <Button onClick={() => setFmDlg(true)}><Plus /> Offer a meal</Button> }} />}
        </TabsContent>
      </Tabs>
      <MealDialog open={dlg.open} onOpenChange={(o) => setDlg((d) => ({ ...d, open: o }))} editing={dlg.editing} />
      {flight && <FlightMealDialog open={fmDlg} onOpenChange={setFmDlg} flightId={Number(flight)} meals={meals.data ?? []} />}
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete meal?" confirmLabel="Delete" loading={remove.isPending} description={<>Delete <strong>{del?.name}</strong> from your catalogue?</>} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
      <ConfirmDialog open={!!delFm} onOpenChange={(o) => !o && setDelFm(null)} destructive title="Remove meal from flight?" confirmLabel="Remove" loading={fmm.remove.isPending} onConfirm={() => { if (delFm) fmm.remove.mutate(delFm.id, { onSuccess: () => setDelFm(null) }); }} />
    </>
  );
}
