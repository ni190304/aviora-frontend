"use client";
import * as React from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Field, FormGrid } from "@/components/forms/field";
import { DatePicker } from "@/components/forms/date-picker";
import { FlightPicker } from "@/components/forms/pickers";
import { FormDialog } from "@/components/forms/form-dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { Notice } from "@/components/common/states";
import { StatusBadge } from "@/components/common/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { scheduleSchema, type ScheduleForm } from "@/lib/validations/airline";
import { useScheduleMutations, useSchedules } from "@/lib/hooks/use-airline";
import { DAYS_OF_WEEK, type DayOfWeek } from "@/types/enums";
import { fmtDate, fmtLocalTime, toLocalTime } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { FlightScheduleRequest, FlightScheduleResponse } from "@/types/api";

const blank: ScheduleForm = { flightId: "", departureTime: "", arrivalTime: "", startDate: "", endDate: "", operatingDays: [], isActive: true };

function ScheduleDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: FlightScheduleResponse | null }) {
  const { create, update } = useScheduleMutations();
  const { register, control, handleSubmit, reset, formState: { errors } } = useForm<ScheduleForm>({ resolver: zodResolver(scheduleSchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? { flightId: String(editing.flightId), departureTime: fmtLocalTime(editing.departureTime), arrivalTime: fmtLocalTime(editing.arrivalTime), startDate: editing.startDate, endDate: editing.endDate, operatingDays: editing.operatingDays ?? [], isActive: editing.isActive ?? true } : blank); }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const body: FlightScheduleRequest = { flightId: Number(v.flightId), departureTime: toLocalTime(v.departureTime), arrivalTime: toLocalTime(v.arrivalTime), startDate: v.startDate, endDate: v.endDate, operatingDays: v.operatingDays, isActive: v.isActive };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit schedule" : "Create schedule"} size="lg" onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Create schedule"}>
      {!editing && <Notice tone="warning" title="Creating a schedule generates flights">A flight instance is created automatically for every operating day between the start and end dates, and each instance sets up seat inventory. Keep the date range sensible.</Notice>}
      <Controller control={control} name="flightId" render={({ field }) => <Field label="Flight" htmlFor="fl" error={errors.flightId?.message} required><FlightPicker id="fl" value={field.value} onChange={field.onChange} invalid={!!errors.flightId} disabled={!!editing} /></Field>} />
      <FormGrid>
        <Field label="Departure time" htmlFor="dt" error={errors.departureTime?.message} required><Input id="dt" type="time" aria-invalid={!!errors.departureTime} {...register("departureTime")} /></Field>
        <Field label="Arrival time" htmlFor="at" error={errors.arrivalTime?.message} required><Input id="at" type="time" aria-invalid={!!errors.arrivalTime} {...register("arrivalTime")} /></Field>
        <Field label="Start date" htmlFor="sd" error={errors.startDate?.message} required><DatePicker id="sd" {...register("startDate")} /></Field>
        <Field label="End date" htmlFor="ed" error={errors.endDate?.message} required><DatePicker id="ed" {...register("endDate")} /></Field>
      </FormGrid>
      <Controller control={control} name="operatingDays" render={({ field }) => (
        <Field label="Operating days" error={errors.operatingDays?.message} required>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Operating days">{DAYS_OF_WEEK.map((d) => { const on = field.value.includes(d);
            return <button type="button" key={d} aria-pressed={on} onClick={() => field.onChange(on ? field.value.filter((x: DayOfWeek) => x !== d) : [...field.value, d])} className={cn("rounded-lg border px-3 py-1.5 text-xs font-bold transition", on ? "border-primary bg-primary text-white" : "hover:bg-muted")}>{d.slice(0, 3)}</button>; })}</div></Field>)} />
      <Controller control={control} name="isActive" render={({ field }) => <div className="flex items-center gap-3"><Switch id="ia" checked={field.value} onCheckedChange={field.onChange} /><Label htmlFor="ia">Active</Label></div>} />
    </FormDialog>
  );
}

export default function SchedulesPage() {
  const q = useSchedules(); const { remove } = useScheduleMutations();
  const [dialog, setDialog] = React.useState<{ open: boolean; editing: FlightScheduleResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<FlightScheduleResponse | null>(null);
  const cols: Column<FlightScheduleResponse>[] = [
    { key: "f", header: "Flight", cell: (s) => <div><p className="font-bold">{s.flightNumber ?? `#${s.flightId}`}</p><p className="text-xs text-muted-foreground">{s.departureAirport?.iataCode} → {s.arrivalAirport?.iataCode}</p></div> },
    { key: "t", header: "Times", cell: (s) => <span className="tabular-nums">{fmtLocalTime(s.departureTime)} → {fmtLocalTime(s.arrivalTime)}</span> },
    { key: "d", header: "Period", cell: (s) => <span className="text-xs">{fmtDate(s.startDate, "d MMM yyyy")} – {fmtDate(s.endDate, "d MMM yyyy")}</span>, hideOnMobile: true },
    { key: "days", header: "Days", cell: (s) => <span className="text-xs font-semibold">{(s.operatingDays ?? []).map((d) => d.slice(0, 2)).join(" · ")}</span>, hideOnMobile: true },
    { key: "a", header: "Status", cell: (s) => <StatusBadge status={s.isActive === false ? "INACTIVE" : "ACTIVE"} /> },
    { key: "act", header: "", align: "right", cell: (s) => <div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label="Edit schedule" onClick={() => setDialog({ open: true, editing: s })}><Pencil /></Button><Button variant="ghost" size="icon" aria-label="Delete schedule" className="text-destructive" onClick={() => setDel(s)}><Trash2 /></Button></div> },
  ];
  return (
    <>
      <PageHeader eyebrow="Operations" title="Flight schedules" description="Recurring timetables. Creating one generates the individual flight instances." actions={<Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Create schedule</Button>} />
      <DataTable columns={cols} rows={q.data} rowKey={(s) => s.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} searchable searchPlaceholder="Search schedules…"
        empty={{ title: "No schedules yet", description: "Create a schedule to publish recurring flights.", action: <Button onClick={() => setDialog({ open: true, editing: null })}><Plus /> Create schedule</Button> }} />
      <ScheduleDialog open={dialog.open} onOpenChange={(o) => setDialog((d) => ({ ...d, open: o }))} editing={dialog.editing} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete schedule?" confirmLabel="Delete" loading={remove.isPending}
        description="Instances already generated from this schedule are not removed automatically." onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </>
  );
}
