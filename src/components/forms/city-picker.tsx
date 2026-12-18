"use client";
import * as React from "react";
import { Combobox } from "./combobox";
import { useCityById, useCitySearch } from "@/lib/hooks/use-locations";

/** Server-side searchable city selector (debounced). */
export function CityPicker({ value, onChange, id, invalid, placeholder = "Search a city…" }: { value?: string; onChange: (v: string) => void; id?: string; invalid?: boolean; placeholder?: string }) {
  const [q, setQ] = React.useState("");
  const [debounced, setDebounced] = React.useState("");
  React.useEffect(() => { const t = setTimeout(() => setDebounced(q), 250); return () => clearTimeout(t); }, [q]);
  const search = useCitySearch(debounced, 0, 15);
  const current = useCityById(value ? Number(value) : null);
  const opts = React.useMemo(() => {
    const list = (search.data?.content ?? []).map((c) => ({ value: c.id, label: c.name, sub: `${c.cityCode} · ${c.countryName}` }));
    if (current.data && !list.find((o) => o.value === current.data!.id)) list.unshift({ value: current.data.id, label: current.data.name, sub: `${current.data.cityCode} · ${current.data.countryName}` });
    return list;
  }, [search.data, current.data]);
  return <Combobox id={id} options={opts} value={value ?? ""} onChange={(v) => onChange(String(v ?? ""))} onSearch={setQ} loading={search.isFetching} placeholder={placeholder} searchPlaceholder="Type a city name" invalid={invalid} emptyText={q ? "No cities found" : "Start typing to search"} />;
}
