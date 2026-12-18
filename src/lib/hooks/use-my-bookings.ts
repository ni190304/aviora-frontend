"use client";
import { useQuery, useQueries } from "@tanstack/react-query";
import { bookingsApi } from "@/lib/api/bookings.api";
import { flightInstancesApi } from "@/lib/api/flights.api";
import { paymentsApi } from "@/lib/api/payments.api";
import { useApiMutation } from "./use-api-mutation";
import { qk } from "./keys";
import type { BookingResponse, FlightInstanceResponse, PaymentDTO } from "@/types/api";
import { parseLocal } from "@/lib/utils/format";

export interface EnrichedBooking {
  booking: BookingResponse;
  /** The backend stores the flight-INSTANCE id in `flightId`. */
  instance?: FlightInstanceResponse;
  instanceLoading: boolean;
  payment?: PaymentDTO;
  upcoming: boolean | null;
}

/**
 * The booking endpoints return almost no flight/payment details (docs/BACKEND_GAPS.md A3), so we enrich
 * each booking with its flight instance and its payment via the endpoints that do have the data.
 */
export function useMyBookings() {
  const list = useQuery({ queryKey: qk.myBookings, queryFn: bookingsApi.history });
  const bookings = list.data ?? [];
  const ids = bookings.map((b) => b.id);
  const instanceIds = [...new Set(bookings.map((b) => b.flightId).filter((x): x is number => !!x))];

  const pay = useQuery({ queryKey: qk.payments(ids), queryFn: () => paymentsApi.forBookings(ids), enabled: ids.length > 0, retry: false });
  const inst = useQueries({ queries: instanceIds.map((id) => ({ queryKey: qk.instance(id), queryFn: () => flightInstancesApi.byId(id), staleTime: 5 * 60_000, retry: false })) });
  const instMap = new Map<number, { data?: FlightInstanceResponse; loading: boolean }>();
  instanceIds.forEach((id, i) => instMap.set(id, { data: inst[i]?.data, loading: !!inst[i]?.isLoading }));

  const rows: EnrichedBooking[] = bookings
    .slice()
    .sort((a, b) => (b.bookingDate ?? "").localeCompare(a.bookingDate ?? ""))
    .map((b) => {
      const i = b.flightId ? instMap.get(b.flightId) : undefined;
      const dep = parseLocal(i?.data?.departureDateTime ?? b.departureTime);
      return { booking: b, instance: i?.data, instanceLoading: !!i?.loading, payment: pay.data?.[b.id], upcoming: dep ? dep.getTime() > Date.now() : null };
    });
  return { ...list, rows, paymentsLoading: pay.isLoading };
}

export function useBookingDetail(id?: number, opts: { refetchInterval?: number | false } = {}) {
  const booking = useQuery({ queryKey: qk.booking(id ?? 0), queryFn: () => bookingsApi.byId(id!), enabled: !!id, refetchInterval: opts.refetchInterval });
  const instanceId = booking.data?.flightId;
  const instance = useQuery({ queryKey: qk.instance(instanceId ?? 0), queryFn: () => flightInstancesApi.byId(instanceId!), enabled: !!instanceId, retry: false });
  const payment = useQuery({ queryKey: ["payment-for", id], queryFn: async () => (await paymentsApi.forBookings([id!]))[id!] ?? null, enabled: !!id, retry: false, refetchInterval: opts.refetchInterval });
  return { booking, instance, payment };
}

export const useCancelBooking = () =>
  useApiMutation((id: number) => bookingsApi.cancel(id), { invalidate: [qk.myBookings, ["booking"], ["payment-for"], ["payments"]], success: "Booking cancelled", errorTitle: "Couldn't cancel booking" });
