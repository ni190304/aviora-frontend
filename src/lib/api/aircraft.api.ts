import { del, get, post, put } from "./axios";
import type { AircraftRequest, AircraftResponse } from "@/types/api";
export const aircraftApi = {
  list: () => get<AircraftResponse[]>("/api/aircrafts"),
  byId: (id: number) => get<AircraftResponse>(`/api/aircrafts/${id}`),
  create: (b: AircraftRequest) => post<AircraftResponse>("/api/aircrafts", b),
  update: (id: number, b: AircraftRequest) => put<AircraftResponse>(`/api/aircrafts/${id}`, b),
  remove: (id: number) => del(`/api/aircrafts/${id}`),
};
