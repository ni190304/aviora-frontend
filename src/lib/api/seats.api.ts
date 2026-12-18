import { del, get, post, put } from "./axios";
import type {
  ApiMessage, CabinClassRequest, CabinClassResponse, FlightInstanceCabinRequest, FlightInstanceCabinResponse, Page,
  SeatMapRequest, SeatMapResponse,
} from "@/types/api";
import type { CabinClassType } from "@/types/enums";

export const cabinClassesApi = {
  byId: (id: number) => get<CabinClassResponse>(`/api/cabin-classes/${id}`),
  byAircraft: (aircraftId: number) => get<CabinClassResponse[]>(`/api/cabin-classes/aircraft/${aircraftId}`),
  byAircraftAndName: (aircraftId: number, name: CabinClassType) =>
    get<CabinClassResponse | "">(`/api/cabin-classes/aircraft/${aircraftId}/name/${name}`),
  create: (b: CabinClassRequest) => post<CabinClassResponse>("/api/cabin-classes", b),
  update: (id: number, b: CabinClassRequest) => put<CabinClassResponse>(`/api/cabin-classes/${id}`, b),
  remove: (id: number) => del(`/api/cabin-classes/${id}`),
};
export const seatMapsApi = {
  byId: (id: number) => get<SeatMapResponse>(`/api/seat-maps/${id}`),
  byCabinClass: (cabinClassId: number) => get<SeatMapResponse | "">(`/api/seat-maps/cabin-class/${cabinClassId}`),
  create: (b: SeatMapRequest) => post<SeatMapResponse>("/api/seat-maps", b),
  update: (id: number, b: SeatMapRequest) => put<SeatMapResponse>(`/api/seat-maps/${id}`, b),
  remove: (id: number) => del<ApiMessage>(`/api/seat-maps/${id}`),
};
export const flightInstanceCabinsApi = {
  byInstanceAndCabin: (flightInstanceId: number, cabinClassId: number) =>
    get<FlightInstanceCabinResponse | "">(`/api/flight-instance-cabins/flight-instance/${flightInstanceId}/cabin-class/${cabinClassId}`),
  byInstance: (flightInstanceId: number, page = 0, size = 20) =>
    get<Page<FlightInstanceCabinResponse>>(`/api/flight-instance-cabins/flight-instance/${flightInstanceId}`, { params: { page, size } }),
  create: (b: FlightInstanceCabinRequest) => post<FlightInstanceCabinResponse>("/api/flight-instance-cabins", b),
  remove: (id: number) => del(`/api/flight-instance-cabins/${id}`),
};
export const seatPricingApi = {
  seatTotal: (seatInstanceIds: number[]) => post<number>("/api/seat-instances/price/price", seatInstanceIds),
};
