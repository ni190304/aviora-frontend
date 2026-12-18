"use client";
import * as React from "react";
import { Ban, CheckCircle2, Eye, MoreHorizontal, PauseCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { AirlineLogo } from "@/components/flights/airline-logo";
import { useAdminAirlines, useAirlineStatusMutations } from "@/lib/hooks/use-admin";
import { fmtInstant } from "@/lib/utils/format";
import type { AirlineResponse } from "@/types/api";

type Action = "approve" | "suspend" | "ban";
const COPY: Record<Action, { title: string; verb: string; body: string; destructive: boolean }> = {
  approve: { title: "Approve airline", verb: "Approve", body: "will become ACTIVE and visible to travellers.", destructive: false },
  suspend: { title: "Suspend airline", verb: "Suspend", body: "will be set to INACTIVE and hidden from travellers until re-approved.", destructive: true },
  ban: { title: "Ban airline", verb: "Ban", body: "will be BANNED. This is a serious action.", destructive: true },
};

export default function AdminAirlinesPage() {
  const [page, setPage] = React.useState(0);
  const q = useAdminAirlines({ page, size: 10 });
  const m = useAirlineStatusMutations();
  const [view, setView] = React.useState<AirlineResponse | null>(null);
  const [act, setAct] = React.useState<{ a: AirlineResponse; kind: Action } | null>(null);
  const pending = m.approve.isPending || m.suspend.isPending || m.ban.isPending;
  const cols: Column<AirlineResponse>[] = [
    { key: "n", header: "Airline", cell: (a) => <div className="flex items-center gap-3"><AirlineLogo name={a.name} src={a.logoUrl} className="size-9 text-xs" /><div><p className="font-bold">{a.name}</p><p className="text-xs text-muted-foreground">{a.iataCode} · {a.icaoCode}</p></div></div> },
    { key: "o", header: "Owner", cell: (a) => <div><p className="font-semibold">{a.owner?.fullName ?? "—"}</p><p className="text-xs text-muted-foreground">{a.owner?.email}</p></div>, hideOnMobile: true },
    { key: "c", header: "Registered", cell: (a) => <span className="text-xs">{fmtInstant(a.createdAt)}</span>, hideOnMobile: true },
    { key: "s", header: "Status", cell: (a) => <StatusBadge status={a.status} /> },
    { key: "x", header: "", align: "right", cell: (a) => (
      <div className="flex justify-end gap-1">
        <Button variant="ghost" size="icon" aria-label={`View ${a.name}`} onClick={() => setView(a)}><Eye /></Button>
        <DropdownMenu><DropdownMenuTrigger asChild><Button variant="ghost" size="icon" aria-label={`Actions for ${a.name}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
          <DropdownMenuContent>
            {a.status !== "ACTIVE" && <DropdownMenuItem onSelect={() => setAct({ a, kind: "approve" })}><CheckCircle2 /> Approve</DropdownMenuItem>}
            {a.status === "ACTIVE" && <DropdownMenuItem onSelect={() => setAct({ a, kind: "suspend" })}><PauseCircle /> Suspend</DropdownMenuItem>}
            {a.status !== "BANNED" && <><DropdownMenuSeparator /><DropdownMenuItem destructive onSelect={() => setAct({ a, kind: "ban" })}><Ban /> Ban</DropdownMenuItem></>}
          </DropdownMenuContent></DropdownMenu>
      </div>) },
  ];
  return (
    <>
      <PageHeader eyebrow="Administration" title="Airlines" description="Review registrations and control which airlines are live." />
      <DataTable columns={cols} rows={q.data?.content} rowKey={(a) => a.id} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()}
        paging={q.data && { page, size: 10, totalElements: q.data.totalElements, totalPages: q.data.totalPages, onPage: setPage }} empty={{ title: "No airlines registered yet", description: "Airline operators appear here once they create a profile." }} />
      <ConfirmDialog open={!!act} onOpenChange={(o) => !o && setAct(null)} title={act ? COPY[act.kind].title : ""} confirmLabel={act ? COPY[act.kind].verb : "Confirm"} destructive={act ? COPY[act.kind].destructive : false} loading={pending}
        description={act && <><strong>{act.a.name}</strong> {COPY[act.kind].body}</>} onConfirm={() => { if (act) m[act.kind].mutate(act.a.id, { onSuccess: () => setAct(null) }); }} />
      <Dialog open={!!view} onOpenChange={(o) => !o && setView(null)}><DialogContent><DialogHeader><DialogTitle>{view?.name}</DialogTitle><DialogDescription>{view?.alias}</DialogDescription></DialogHeader>
        <DialogBody>{view && <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          {([["Status", <StatusBadge key="s" status={view.status} />], ["IATA / ICAO", `${view.iataCode} / ${view.icaoCode}`], ["Alliance", view.alliance ?? "—"], ["Website", view.website ?? "—"], ["Owner", view.owner ? `${view.owner.fullName} (${view.owner.email})` : "—"],
            ["Support", [view.support?.email, view.support?.phone].filter(Boolean).join(" · ") || "—"], ["Support hours", view.support?.hours ?? "—"], ["Registered", fmtInstant(view.createdAt)], ["Last updated", fmtInstant(view.updatedAt)]] as [string, React.ReactNode][]).map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-xs text-muted-foreground">{k}</dt><dd className="break-words font-semibold">{v}</dd></div>)}</dl>}</DialogBody></DialogContent></Dialog>
    </>
  );
}
