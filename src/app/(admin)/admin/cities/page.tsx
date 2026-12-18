"use client";
import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormGrid } from "@/components/forms/field";
import { FormDialog } from "@/components/forms/form-dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { Notice } from "@/components/common/states";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { citySchema, type CityForm } from "@/lib/validations/admin";
import { useCities, useCityMutations, useCitySearch } from "@/lib/hooks/use-locations";
import type { CityRequest, CityResponse } from "@/types/api";

const blank: CityForm = { name: "", cityCode: "", countryCode: "", countryName: "", regionCode: "", timeZoneOffset: "" };

function CityDialog({ open, onOpenChange, editing }: { open: boolean; onOpenChange: (o: boolean) => void; editing: CityResponse | null }) {
  const { create, update } = useCityMutations();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<CityForm>({ resolver: zodResolver(citySchema), defaultValues: blank });
  React.useEffect(() => { if (open) reset(editing ? { name: editing.name, cityCode: editing.cityCode, countryCode: editing.countryCode, countryName: editing.countryName, regionCode: editing.regionCode ?? "", timeZoneOffset: editing.timeZoneOffset ?? "" } : blank); }, [open, editing, reset]);
  const submit = handleSubmit((v) => {
    const body: CityRequest = { name: v.name.trim(), cityCode: v.cityCode.trim().toUpperCase(), countryCode: v.countryCode.trim().toUpperCase(), countryName: v.countryName.trim(), regionCode: v.regionCode || undefined, timeZoneOffset: v.timeZoneOffset || undefined };
    if (editing) update.mutate({ id: editing.id, body }, { onSuccess: () => onOpenChange(false) }); else create.mutate(body, { onSuccess: () => onOpenChange(false) });
  });
  return (
    <FormDialog open={open} onOpenChange={onOpenChange} title={editing ? "Edit city" : "Add city"} onSubmit={submit} submitting={create.isPending || update.isPending} submitLabel={editing ? "Save changes" : "Add city"}>
      <FormGrid>
        <Field label="City name" htmlFor="cn" error={errors.name?.message} hint="Max 10 characters (backend limit)" required><Input id="cn" maxLength={10} {...register("name")} /></Field>
        <Field label="City code" htmlFor="cc" error={errors.cityCode?.message} hint="e.g. BOM" required><Input id="cc" className="uppercase" {...register("cityCode")} /></Field>
        <Field label="Country code" htmlFor="co" error={errors.countryCode?.message} hint="e.g. IN" required><Input id="co" className="uppercase" {...register("countryCode")} /></Field>
        <Field label="Country name" htmlFor="cy" error={errors.countryName?.message} required><Input id="cy" {...register("countryName")} /></Field>
        <Field label="Region code" htmlFor="rc" error={errors.regionCode?.message}><Input id="rc" {...register("regionCode")} /></Field>
        <Field label="Time-zone offset" htmlFor="tz" error={errors.timeZoneOffset?.message} hint="e.g. +05:30"><Input id="tz" {...register("timeZoneOffset")} /></Field>
      </FormGrid>
    </FormDialog>
  );
}

export default function CitiesPage() {
  const [page, setPage] = React.useState(0); const [kw, setKw] = React.useState(""); const [term, setTerm] = React.useState("");
  React.useEffect(() => { const t = setTimeout(() => { setTerm(kw.trim()); setPage(0); }, 300); return () => clearTimeout(t); }, [kw]);
  const list = useCities({ page, size: 10, sortBy: "name", sortDir: "asc" }); const found = useCitySearch(term, page, 10);
  const q = term ? found : list;
  const { remove } = useCityMutations();
  const [dlg, setDlg] = React.useState<{ open: boolean; editing: CityResponse | null }>({ open: false, editing: null });
  const [del, setDel] = React.useState<CityResponse | null>(null);
  const cols: Column<CityResponse>[] = [
    { key: "n", header: "City", cell: (c) => <div><p className="font-bold">{c.name}</p><p className="text-xs text-muted-foreground">{c.cityCode}</p></div> },
    { key: "c", header: "Country", cell: (c) => `${c.countryName} (${c.countryCode})` },
    { key: "r", header: "Region", cell: (c) => c.regionCode || "—", hideOnMobile: true }, { key: "t", header: "Time zone", cell: (c) => c.timeZoneOffset || "—", hideOnMobile: true },
    { key: "x", header: "", align: "right", cell: (c) => <div className="flex justify-end gap-1"><Button variant="ghost" size="icon" aria-label={`Edit ${c.name}`} onClick={() => setDlg({ open: true, editing: c })}><Pencil /></Button><Button variant="ghost" size="icon" className="text-destructive" aria-label={`Delete ${c.name}`} onClick={() => setDel(c)}><Trash2 /></Button></div> },
  ];
  return (
    <>
      <PageHeader eyebrow="Locations" title="Cities" description="Cities that airports belong to." actions={<Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> Add city</Button>} />
      <Notice tone="warning" className="mb-4" title="Backend limit">The cities service currently rejects names longer than 10 characters.</Notice>
      <DataTable columns={cols} rows={q.data?.content} rowKey={(c) => c.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()}
        paging={q.data && { page, size: 10, totalElements: q.data.totalElements, totalPages: q.data.totalPages, onPage: setPage }}
        toolbar={<div className="relative w-64"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="Search cities…" value={kw} onChange={(e) => setKw(e.target.value)} aria-label="Search cities" /></div>}
        empty={{ title: term ? "No cities match" : "No cities yet", description: term ? undefined : "Add a city before creating airports.", action: term ? undefined : <Button onClick={() => setDlg({ open: true, editing: null })}><Plus /> Add city</Button> }} />
      <CityDialog open={dlg.open} onOpenChange={(o) => setDlg((d) => ({ ...d, open: o }))} editing={dlg.editing} />
      <ConfirmDialog open={!!del} onOpenChange={(o) => !o && setDel(null)} destructive title="Delete city?" confirmLabel="Delete" loading={remove.isPending} description={<>Delete <strong>{del?.name}</strong>? Airports in this city may be affected.</>} onConfirm={() => { if (del) remove.mutate(del.id, { onSuccess: () => setDel(null) }); }} />
    </>
  );
}
