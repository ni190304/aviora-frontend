"use client";
import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { money } from "@/lib/utils/format";
import type { SeatInstanceResponse, SeatResponse } from "@/types/api";

/** Normalised seat used by the grid. Works for seat INSTANCES (customer) and plain seats (airline preview). */
export interface GridSeat {
  key: number; id: number; label: string; row: number; col: string; price: number; selectable: boolean;
  state: "available" | "booked" | "blocked"; type?: string; extras: string[];
}

const colOf = (label: string) => label.replace(/\d+/g, "");
const rowOf = (label: string) => parseInt(label, 10) || 0;

export function fromSeatInstances(list: SeatInstanceResponse[]): GridSeat[] {
  return list.map((s) => {
    const label = s.seatNumber ?? s.seat?.seatNumber ?? `#${s.id}`;
    const available = s.status === "AVAILABLE" && s.isAvailable !== false && s.isBooked !== true;
    return {
      key: s.id, id: s.id, label, row: s.seat?.seatRow ?? rowOf(label), col: String(s.seat?.columnLetter ?? colOf(label)), price: s.price ?? 0,
      selectable: available, state: available ? "available" : s.status === "BLOCKED" ? "blocked" : "booked", type: s.seatType ?? s.seat?.seatType,
      extras: [s.seat?.hasExtraLegroom && "Extra legroom", s.seat?.hasPowerOutlet && "Power outlet", s.seat?.hasTvScreen && "Screen"].filter(Boolean) as string[],
    };
  });
}
export function fromSeats(list: SeatResponse[]): GridSeat[] {
  return list.map((s) => ({
    key: s.id, id: s.id, label: s.seatNumber, row: s.seatRow ?? rowOf(s.seatNumber), col: String(s.columnLetter ?? colOf(s.seatNumber)), price: s.totalPrice ?? 0,
    selectable: false, state: s.isBlocked || s.isActive === false ? "blocked" : "available", type: s.seatType, extras: [],
  }));
}

export function SeatMap({ seats, left, right, selected, onToggle, className, interactive = true, showRowNumbers = true }: {
  seats: GridSeat[]; left?: number; right?: number; selected?: Record<number, string>; onToggle?: (s: GridSeat) => void; className?: string; interactive?: boolean; showRowNumbers?: boolean;
}) {
  const { rows, cols, aisleAfter } = React.useMemo(() => {
    const colSet = [...new Set(seats.map((s) => s.col))].sort((a, b) => a.length - b.length || a.localeCompare(b));
    const byRow = new Map<number, Map<string, GridSeat>>();
    for (const s of seats) { if (!byRow.has(s.row)) byRow.set(s.row, new Map()); byRow.get(s.row)!.set(s.col, s); }
    const aisle = left && left > 0 && left < colSet.length ? left : Math.ceil(colSet.length / 2);
    return { rows: [...byRow.entries()].sort((a, b) => a[0] - b[0]), cols: colSet, aisleAfter: aisle };
  }, [seats, left]);
  void right;
  if (!seats.length) return null;

  return (
    <div className={cn("overflow-x-auto", className)}>
      <div className="mx-auto w-fit rounded-[2.5rem] border-2 bg-gradient-to-b from-secondary/60 to-card px-5 pb-6 pt-8">
        <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-border" aria-hidden />
        <div role="grid" aria-label="Seat map" className="space-y-1.5">
          <div className="flex items-center justify-center gap-1.5 pb-1 text-[11px] font-bold text-muted-foreground" aria-hidden>
            {showRowNumbers && <span className="w-6" />}
            {cols.map((c, i) => (<React.Fragment key={c}>{i === aisleAfter && <span className="w-5" />}<span className="w-9 text-center">{c}</span></React.Fragment>))}
            {showRowNumbers && <span className="w-6" />}
          </div>
          {rows.map(([row, byCol]) => (
            <div key={row} role="row" className="flex items-center justify-center gap-1.5">
              {showRowNumbers && <span className="w-6 text-right text-[11px] font-semibold text-muted-foreground" aria-hidden>{row}</span>}
              {cols.map((c, i) => {
                const s = byCol.get(c);
                return (
                  <React.Fragment key={c}>
                    {i === aisleAfter && <span className="w-5" aria-hidden />}
                    {s ? <SeatButton seat={s} picked={selected?.[s.id]} onToggle={onToggle} interactive={interactive} /> : <span className="size-9" aria-hidden />}
                  </React.Fragment>
                );
              })}
              {showRowNumbers && <span className="w-6 text-[11px] font-semibold text-muted-foreground" aria-hidden>{row}</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SeatButton({ seat, picked, onToggle, interactive }: { seat: GridSeat; picked?: string; onToggle?: (s: GridSeat) => void; interactive: boolean }) {
  const isPicked = picked !== undefined;
  const premium = seat.price > 0;
  const title = [`Seat ${seat.label}`, seat.type?.toLowerCase().replace("_", " "), premium && `+${money(seat.price)}`, ...seat.extras, !seat.selectable && !isPicked && (seat.state === "blocked" ? "Unavailable" : "Taken")].filter(Boolean).join(" · ");
  return (
    <button type="button" role="gridcell" title={title} aria-label={title} aria-pressed={isPicked}
      disabled={!interactive || (!seat.selectable && !isPicked)} onClick={() => onToggle?.(seat)}
      className={cn("seat grid size-9 place-items-center rounded-lg border text-[11px] font-bold",
        isPicked ? "border-primary bg-primary text-white" :
        seat.selectable ? (premium ? "border-accent/60 bg-accent/10 text-foreground" : "border-input bg-card text-foreground") :
        seat.state === "blocked" ? "border-dashed border-input bg-muted/60 text-muted-foreground/60" : "border-transparent bg-muted text-muted-foreground/60",
        !interactive && "cursor-default")}>
      {isPicked ? picked : seat.selectable || interactive === false ? "" : "×"}
    </button>
  );
}

export function SeatLegend({ showPremium = true }: { showPremium?: boolean }) {
  const item = (cls: string, label: string) => <span className="inline-flex items-center gap-1.5"><span className={cn("size-4 rounded-md border", cls)} />{label}</span>;
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
      {item("border-input bg-card", "Available")}{showPremium && item("border-accent/60 bg-accent/10", "Extra charge")}{item("border-primary bg-primary", "Your seat")}{item("border-transparent bg-muted", "Taken")}{item("border-dashed border-input bg-muted/60", "Blocked")}
    </div>
  );
}
