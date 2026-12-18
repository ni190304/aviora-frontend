import { del, get, patch, post, put } from "./axios";
import type {
  ApiMessage, FlightInstanceRequest, FlightInstanceResponse, FlightRequest, FlightResponse, FlightScheduleRequest,
  FlightScheduleResponse, FlightSearchParams, Page,
} from "@/types/api";
import type { FlightStatus } from "@/types/enums";

export const flightsApi = {
  search: (p: FlightSearchParams, opts?: { skipAuthRedirect?: boolean }) =>
    get<Page<FlightInstanceResponse>>("/api/flights/search", { params: p, ...opts }),
  listMine: (p: { departureAirportId?: number; arrivalAirportId?: number; page?: number; size?: number; sort?: string } = {}) =>
    get<Page<FlightResponse>>("/api/flights/airline", { params: p }),
  byId: (id: number) => get<FlightResponse>(`/api/flights/${id}`),
  create: (b: FlightRequest) => post<FlightResponse>("/api/flights", b),
  update: (id: number, b: FlightRequest) => put<FlightResponse>(`/api/flights/${id}`, b),
  /** Backend `@RequestBody FlightStatus` expects a bare JSON string. */
  changeStatus: (id: number, status: FlightStatus) => patch<FlightResponse>(`/api/flights/${id}/status`, JSON.stringify(status)),
  remove: (id: number) => del(`/api/flights/${id}`),
};
export const schedulesApi = {
  listMine: () => get<FlightScheduleResponse[]>("/api/flight-schedules"),
  byId: (id: number) => get<FlightScheduleResponse>(`/api/flight-schedules/${id}`),
  create: (b: FlightScheduleRequest) => post<FlightScheduleResponse>("/api/flight-schedules", b),
  update: (id: number, b: Partial<FlightScheduleRequest>) => put<FlightScheduleResponse>(`/api/flight-schedules/${id}`, b),
  remove: (id: number) => del<ApiMessage>(`/api/flight-schedules/${id}`),
};
export const flightInstancesApi = {
  listMine: (p: { departureAirportId?: number; arrivalAirportId?: number; flightId?: number; onDate?: string; page?: number; size?: number } = {}) =>
    get<Page<FlightInstanceResponse>>("/api/flight-instances", { params: p }),
  byId: (id: number) => get<FlightInstanceResponse>(`/api/flight-instances/${id}`),
  create: (b: FlightInstanceRequest) => post<FlightInstanceResponse>("/api/flight-instances", b),
  update: (id: number, b: Partial<FlightInstanceRequest>) => put<FlightInstanceResponse>(`/api/flight-instances/${id}`, b),
  remove: (id: number) => del<ApiMessage>(`/api/flight-instances/${id}`),
};
