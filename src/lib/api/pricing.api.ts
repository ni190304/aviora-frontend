import { del, get, post, put } from "./axios";
import type {
  BaggagePolicyRequest, BaggagePolicyResponse, FareRequest, FareResponse, FareRulesRequest, FareRulesResponse,
} from "@/types/api";

export const faresApi = {
  byFlightAndCabin: (flightId: number, cabinClassId: number) =>
    get<FareResponse[]>(`/api/fares/flight/${flightId}/cabin-class/${cabinClassId}`),
  byId: (id: number) => get<FareResponse>(`/api/fares/${id}`),
  create: (b: FareRequest) => post<FareResponse>("/api/fares", b),
  remove: (id: number) => del(`/api/fares/${id}`),
};
export const fareRulesApi = {
  byFare: (fareId: number) => get<FareRulesResponse | "">(`/api/fare-rules/fare/${fareId}`),
  create: (b: FareRulesRequest) => post<FareRulesResponse>("/api/fare-rules", b),
  update: (id: number, b: FareRulesRequest) => put<FareRulesResponse>(`/api/fare-rules/${id}`, b),
  remove: (id: number) => del(`/api/fare-rules/${id}`),
};
export const baggageApi = {
  byFare: (fareId: number) => get<BaggagePolicyResponse | "">(`/api/baggage-policies/fare/${fareId}`),
  create: (b: BaggagePolicyRequest) => post<BaggagePolicyResponse>("/api/baggage-policies", b),
  update: (id: number, b: BaggagePolicyRequest) => put<BaggagePolicyResponse>(`/api/baggage-policies/${id}`, b),
  remove: (id: number) => del(`/api/baggage-policies/${id}`),
};
