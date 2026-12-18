"use client";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { airportsApi, citiesApi } from "@/lib/api/locations.api";
import { airlinesApi } from "@/lib/api/airlines.api";
import { useApiMutation } from "./use-api-mutation";
import { qk } from "./keys";
import type { AirportRequest, CityRequest } from "@/types/api";
import { useAuthStore } from "@/store/auth-store";

/** All airports. `skipAuthRedirect` so an anonymous 401 doesn't bounce the visitor (gateway requires a JWT; see BACKEND_GAPS A6). */
export const useAirports = (enabled = true) =>
  useQuery({ queryKey: qk.airports, queryFn: () => airportsApi.all({ skipAuthRedirect: true }), enabled, staleTime: 10 * 60_000 });

export const useAirlineDropdown = (enabled = true) =>
  useQuery({ queryKey: qk.airlineDropdown, queryFn: () => airlinesApi.dropdown({ skipAuthRedirect: true }), enabled, staleTime: 10 * 60_000 });

export const useCities = (p: { page: number; size: number; sortBy?: string; sortDir?: "asc" | "desc" }) =>
  useQuery({ queryKey: qk.cities(p), queryFn: () => citiesApi.list(p), placeholderData: keepPreviousData });
export const useCitySearch = (keyword: string, page = 0, size = 10) =>
  useQuery({ queryKey: [...qk.citySearch(keyword), page, size], queryFn: () => citiesApi.search(keyword, page, size), enabled: keyword.trim().length > 0, placeholderData: keepPreviousData });
export const useCityById = (id?: number | null) => useQuery({ queryKey: ["city", id], queryFn: () => citiesApi.byId(id!), enabled: !!id });

export const useCityMutations = () => {
  const inv = [["cities"], ["airports"]];
  return {
    create: useApiMutation((b: CityRequest) => citiesApi.create(b), { invalidate: inv, success: "City created", errorTitle: "Couldn't create city" }),
    update: useApiMutation((v: { id: number; body: CityRequest }) => citiesApi.update(v.id, v.body), { invalidate: inv, success: "City updated", errorTitle: "Couldn't update city" }),
    remove: useApiMutation((id: number) => citiesApi.remove(id), { invalidate: inv, success: "City deleted", errorTitle: "Couldn't delete city" }),
  };
};
export const useAirportMutations = () => {
  const inv = [["airports"]];
  return {
    create: useApiMutation((b: AirportRequest) => airportsApi.create(b), { invalidate: inv, success: "Airport created", errorTitle: "Couldn't create airport" }),
    update: useApiMutation((v: { id: number; body: AirportRequest }) => airportsApi.update(v.id, v.body), { invalidate: inv, success: "Airport updated", errorTitle: "Couldn't update airport" }),
    remove: useApiMutation((id: number) => airportsApi.remove(id), { invalidate: inv, success: "Airport deleted", errorTitle: "Couldn't delete airport" }),
  };
};
export const useIsAuthed = () => useAuthStore((s) => !!s.token);
