"use client";
import * as React from "react";
import { Armchair } from "lucide-react";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/states";
import { SeatLegend, SeatMap, fromSeatInstances } from "./seat-map";
import { useInstanceCabins } from "@/lib/hooks/use-airline";
import { humanize } from "@/lib/utils/format";

/** Read-only view of the seat inventory the backend generated for one flight instance. */
export function InstanceCabinsDialog({ instanceId, label, onClose }: { instanceId: number | null; label?: string; onClose: () => void }) {
  const q = useInstanceCabins(instanceId ?? undefined);
  const cabins = q.data?.content ?? [];
  return (
    <Dialog open={instanceId != null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent size="xl">
        <DialogHeader><DialogTitle>Cabins & seat inventory</DialogTitle><DialogDescription>{label ?? `Flight instance #${instanceId}`}</DialogDescription></DialogHeader>
        <DialogBody>
          {q.isLoading ? <Skeleton className="h-72" /> : q.isError ? <ErrorState error={q.error} onRetry={() => q.refetch()} compact />
          : cabins.length === 0 ? <EmptyState icon={Armchair} title="No cabins generated yet" description="Seat inventory is created asynchronously after a flight instance is created. Refresh in a moment — or check that the aircraft has cabin classes with seat maps." />
          : (
            <Tabs defaultValue={String(cabins[0]!.id)}>
              <TabsList>{cabins.map((c) => <TabsTrigger key={c.id} value={String(c.id)}>{humanize(String(c.cabinClass?.name ?? c.cabinClassType ?? "Cabin"))}<span className="rounded-full bg-muted-foreground/15 px-1.5 text-[11px]">{c.availableSeats ?? c.seats?.length ?? 0}</span></TabsTrigger>)}</TabsList>
              {cabins.map((c) => (
                <TabsContent key={c.id} value={String(c.id)} className="space-y-4">
                  <p className="text-sm text-muted-foreground">{c.totalSeats ?? c.seats?.length ?? 0} seats · {c.bookedSeats ?? 0} booked · {c.availableSeats ?? "—"} available</p>
                  <SeatMap seats={fromSeatInstances(c.seats ?? [])} left={c.seatMap?.leftSeatsPerRow} right={c.seatMap?.rightSeatsPerRow} interactive={false} /><SeatLegend />
                </TabsContent>
              ))}
            </Tabs>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  );
}
