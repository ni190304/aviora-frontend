import { del, get, patch, post, put } from "./axios";
import type {
  AncillaryRequest, AncillaryResponse, ApiMessage, FlightCabinAncillaryRequest, FlightCabinAncillaryResponse,
  FlightMealRequest, FlightMealResponse, InsuranceCoverageRequest, InsuranceCoverageResponse, MealRequest, MealResponse,
} from "@/types/api";
import type { AncillaryType } from "@/types/enums";

export const mealsApi = {
  listMine: () => get<MealResponse[]>("/api/meals/airline"),
  create: (b: MealRequest) => post<MealResponse>("/api/meals", b),
  update: (id: number, b: MealRequest) => put<MealResponse>(`/api/meals/${id}`, b),
  setAvailability: (id: number, available: boolean) => patch<MealResponse>(`/api/meals/${id}/availability`, undefined, { params: { available } }),
  remove: (id: number) => del(`/api/meals/${id}`),
};
export const flightMealsApi = {
  byFlight: (flightId: number) => get<FlightMealResponse[]>(`/api/flight-meals/flight/${flightId}`),
  create: (b: FlightMealRequest) => post<FlightMealResponse>("/api/flight-meals", b),
  setAvailability: (id: number, available: boolean) =>
    patch<FlightMealResponse>(`/api/flight-meals/${id}/availability`, undefined, { params: { available } }),
  remove: (id: number) => del(`/api/flight-meals/${id}`),
  priceTotal: (ids: number[]) => post<number>("/api/flight-meals/price/total", ids),
};
export const ancillariesApi = {
  listMine: () => get<AncillaryResponse[]>("/api/ancillaries"),
  create: (b: AncillaryRequest) => post<AncillaryResponse>("/api/ancillaries", b),
  update: (id: number, b: AncillaryRequest) => put<AncillaryResponse>(`/api/ancillaries/${id}`, b),
  remove: (id: number) => del(`/api/ancillaries/${id}`),
};
export const insuranceApi = {
  all: () => get<InsuranceCoverageResponse[]>("/api/insurance-coverages"),
  byAncillary: (id: number) => get<InsuranceCoverageResponse[]>(`/api/insurance-coverages/ancillary/${id}`),
  create: (b: InsuranceCoverageRequest) => post<InsuranceCoverageResponse>("/api/insurance-coverages", b),
  update: (id: number, b: InsuranceCoverageRequest) => put<InsuranceCoverageResponse>(`/api/insurance-coverages/${id}`, b),
  remove: (id: number) => del<ApiMessage>(`/api/insurance-coverages/${id}`),
};
export const flightCabinAncillariesApi = {
  byFlightAndCabin: (flightId: number, cabinClassId: number) =>
    get<FlightCabinAncillaryResponse[]>(`/api/flight-cabin-ancillaries/flight/${flightId}/cabin/${cabinClassId}`),
  create: (b: FlightCabinAncillaryRequest) => post<FlightCabinAncillaryResponse>("/api/flight-cabin-ancillaries", b),
  update: (id: number, b: FlightCabinAncillaryRequest) => put<FlightCabinAncillaryResponse>(`/api/flight-cabin-ancillaries/${id}`, b),
  remove: (id: number) => del(`/api/flight-cabin-ancillaries/${id}`),
  priceTotal: (ids: number[]) => post<number>("/api/flight-cabin-ancillaries/price/total", ids),
};
export type { AncillaryType };
