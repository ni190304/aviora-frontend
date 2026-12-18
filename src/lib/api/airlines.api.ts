import { del, get, post, put } from "./axios";
import type { ApiMessage, AirlineDropdownItem, AirlineRequest, AirlineResponse, Page } from "@/types/api";

export const airlinesApi = {
  mine: () => get<AirlineResponse>("/api/airlines/admin"),
  byId: (id: number) => get<AirlineResponse>(`/api/airlines/${id}`),
  list: (p: { page?: number; size?: number; sort?: string } = {}) => get<Page<AirlineResponse>>("/api/airlines", { params: p }),
  dropdown: (opts?: { skipAuthRedirect?: boolean }) => get<AirlineDropdownItem[]>("/api/airlines/dropdown", opts),
  create: (b: AirlineRequest) => post<AirlineResponse>("/api/airlines", b),
  update: (b: AirlineRequest) => put<AirlineResponse>("/api/airlines", b),
  remove: (id: number) => del<ApiMessage>(`/api/airlines/${id}`),
  approve: (id: number) => post<AirlineResponse>(`/api/airlines/${id}/approve`),
  suspend: (id: number) => post<AirlineResponse>(`/api/airlines/${id}/suspend`),
  ban: (id: number) => post<AirlineResponse>(`/api/airlines/${id}/ban`),
};
