"use client";
import * as React from "react";
import { Combobox, type ComboOption } from "./combobox";
import { NativeSelect } from "@/components/ui/input";
import { useAirports } from "@/lib/hooks/use-locations";
import { useAircraft, useAllMyFlights, useCabinClasses } from "@/lib/hooks/use-airline";
import { airportOption } from "@/components/flights/search-form";
import { humanize } from "@/lib/utils/format";

interface P { value?: string | number | null; onChange: (v: string) => void; invalid?: boolean; id?: string; disabled?: boolean; placeholder?: string }

export function AirportPicker({ value, onChange, invalid, id, disabled, placeholder = "Select airport" }: P) {
  const q = useAirports();
  const opts = React.useMemo(() => (q.data ?? []).map(airportOption), [q.data]);
  return <Combobox id={id} options={opts} value={value ?? ""} onChange={(v) => onChange(String(v ?? ""))} placeholder={q.isLoading ? "Loading airports…" : placeholder} searchPlaceholder="City, airport or code" invalid={invalid} disabled={disabled || q.isLoading} emptyText={q.isError ? "Couldn't load airports" : "No airports"} />;
}
export function AircraftPicker({ value, onChange, invalid, id, disabled, placeholder = "Select aircraft" }: P) {
  const q = useAircraft();
  const opts: ComboOption[] = (q.data ?? []).map((a) => ({ value: a.id, label: `${a.code} · ${a.model}`, sub: a.manufacturer, keywords: a.manufacturer }));
  return <Combobox id={id} options={opts} value={value ?? ""} onChange={(v) => onChange(String(v ?? ""))} placeholder={q.isLoading ? "Loading…" : placeholder} invalid={invalid} disabled={disabled || q.isLoading} emptyText="No aircraft yet — add one first" />;
}
export function FlightPicker({ value, onChange, invalid, id, disabled, placeholder = "Select flight" }: P) {
  const q = useAllMyFlights();
  const opts: ComboOption[] = (q.data?.content ?? []).map((f) => ({ value: f.id, label: f.flightNumber, sub: `${f.departureAirport?.iataCode ?? "?"} → ${f.arrivalAirport?.iataCode ?? "?"}` }));
  return <Combobox id={id} options={opts} value={value ?? ""} onChange={(v) => onChange(String(v ?? ""))} placeholder={q.isLoading ? "Loading…" : placeholder} invalid={invalid} disabled={disabled || q.isLoading} emptyText="No flights yet — create one first" />;
}
export function CabinPicker({ aircraftId, value, onChange, id, disabled }: { aircraftId?: number; value?: string | number | null; onChange: (v: string) => void; id?: string; disabled?: boolean }) {
  const q = useCabinClasses(aircraftId);
  return (
    <NativeSelect id={id} value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} disabled={disabled || !aircraftId || q.isLoading}>
      <option value="">{!aircraftId ? "Select a flight first" : q.isLoading ? "Loading…" : (q.data ?? []).length ? "Select cabin class" : "No cabin classes configured"}</option>
      {(q.data ?? []).map((c) => <option key={c.id} value={c.id}>{humanize(String(c.name))} ({c.code})</option>)}
    </NativeSelect>
  );
}
