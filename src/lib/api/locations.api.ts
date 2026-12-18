import { del, get, post, put } from "./axios";
import type { AirportRequest, AirportResponse, ApiMessage, CityRequest, CityResponse, Page } from "@/types/api";

export const citiesApi = {
  list: (p: { page?: number; size?: number; sortBy?: string; sortDir?: "asc" | "desc" } = {}) =>
    get<Page<CityResponse>>("/api/cities", { params: p }),
  search: (keyword: string, page = 0, size = 10) => get<Page<CityResponse>>("/api/cities/search", { params: { keyword, page, size } }),
  byId: (id: number) => get<CityResponse>(`/api/cities/${id}`),
  byCountry: (countryCode: string, page = 0, size = 20) =>
    get<Page<CityResponse>>(`/api/cities/country/${encodeURIComponent(countryCode)}`, { params: { countryCode, page, size } }),
  create: (b: CityRequest) => post<CityResponse>("/api/cities", b),
  update: (id: number, b: CityRequest) => put<CityResponse>(`/api/cities/${id}`, b),
  remove: (id: number) => del<ApiMessage>(`/api/cities/${id}`),
};
export const airportsApi = {
  all: (opts?: { skipAuthRedirect?: boolean }) => get<AirportResponse[]>("/api/airports", opts),
  byId: (id: number) => get<AirportResponse>(`/api/airports/${id}`),
  byCity: (cityId: number) => get<AirportResponse[]>(`/api/airports/city/${cityId}`),
  create: (b: AirportRequest) => post<AirportResponse>("/api/airports", b),
  update: (id: number, b: AirportRequest) => put<AirportResponse>(`/api/airports/${id}`, b),
  remove: (id: number) => del<ApiMessage>(`/api/airports/${id}`),
};
