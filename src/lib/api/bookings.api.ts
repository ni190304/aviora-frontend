import { get, patch, post } from "./axios";
import type { BookingRequest, BookingResponse, PaymentInitiateResponse } from "@/types/api";
import type { BookingStatus } from "@/types/enums";

export const bookingsApi = {
  /** Creates the booking AND initiates a Razorpay payment link. */
  create: (b: BookingRequest) => post<PaymentInitiateResponse>("/api/booking", b),
  byId: (id: number) => get<BookingResponse>(`/api/booking/${id}`),
  history: () => get<BookingResponse[]>("/api/booking/user/history"),
  cancel: (id: number) => patch<BookingResponse>(`/api/booking/${id}/cancel`),
  forAirline: (p: { search?: string; status?: BookingStatus; flightInstanceId?: number; sortDirection?: "ASC" | "DESC" } = {}) =>
    get<BookingResponse[]>("/api/booking/airline", { params: p }),
};
