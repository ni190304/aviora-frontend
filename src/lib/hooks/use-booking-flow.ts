"use client";
import { useQuery } from "@tanstack/react-query";
import { flightInstancesApi } from "@/lib/api/flights.api";
import { cabinClassesApi, flightInstanceCabinsApi, seatPricingApi } from "@/lib/api/seats.api";
import { baggageApi, faresApi, fareRulesApi } from "@/lib/api/pricing.api";
import { flightCabinAncillariesApi, flightMealsApi } from "@/lib/api/ancillary.api";
import { bookingsApi } from "@/lib/api/bookings.api";
import { paymentsApi } from "@/lib/api/payments.api";
import { useApiMutation } from "./use-api-mutation";
import { qk } from "./keys";
import { orNull } from "@/lib/utils/misc";
import type { BookingRequest, PaymentInitiateRequest } from "@/types/api";
import type { CabinClassType } from "@/types/enums";

export const useFlightInstance = (id?: number) => useQuery({ queryKey: qk.instance(id ?? 0), queryFn: () => flightInstancesApi.byId(id!), enabled: !!id });

export const useCabinClassByName = (aircraftId?: number, name?: CabinClassType) =>
  useQuery({
    queryKey: qk.cabinByName(aircraftId ?? 0, name ?? ""),
    queryFn: async () => orNull(await cabinClassesApi.byAircraftAndName(aircraftId!, name!)),
    enabled: !!aircraftId && !!name,
  });

export const useFares = (flightId?: number, cabinId?: number) =>
  useQuery({ queryKey: qk.fares(flightId ?? 0, cabinId ?? 0), queryFn: () => faresApi.byFlightAndCabin(flightId!, cabinId!), enabled: !!flightId && !!cabinId });
export const useFareRules = (fareId?: number) =>
  useQuery({ queryKey: qk.fareRules(fareId ?? 0), queryFn: async () => orNull(await fareRulesApi.byFare(fareId!)), enabled: !!fareId, retry: false });
export const useBaggagePolicy = (fareId?: number) =>
  useQuery({ queryKey: qk.baggage(fareId ?? 0), queryFn: async () => orNull(await baggageApi.byFare(fareId!)), enabled: !!fareId, retry: false });

/** Seat grid for the customer. Backend returns an empty 200 body if seat instances haven't been generated yet. */
export const useSeatCabin = (flightInstanceId?: number, cabinClassId?: number) =>
  useQuery({
    queryKey: qk.fic(flightInstanceId ?? 0, cabinClassId ?? 0),
    queryFn: async () => orNull(await flightInstanceCabinsApi.byInstanceAndCabin(flightInstanceId!, cabinClassId!)),
    enabled: !!flightInstanceId && !!cabinClassId,
    staleTime: 0,
  });

export const useFlightMealsFor = (flightId?: number) =>
  useQuery({ queryKey: qk.flightMeals(flightId ?? 0), queryFn: () => flightMealsApi.byFlight(flightId!), enabled: !!flightId });
export const useCabinAncillaries = (flightId?: number, cabinId?: number) =>
  useQuery({ queryKey: qk.fcAncillaries(flightId ?? 0, cabinId ?? 0), queryFn: () => flightCabinAncillariesApi.byFlightAndCabin(flightId!, cabinId!), enabled: !!flightId && !!cabinId });

/** Calls the three backend pricing endpoints the booking service itself uses. */
export const useAddonPricing = (seatIds: number[], ancillaryIds: number[], mealIds: number[]) =>
  useQuery({
    queryKey: ["addon-pricing", seatIds, ancillaryIds, mealIds],
    queryFn: async () => {
      const [seats, ancillaries, meals] = await Promise.all([
        seatIds.length ? seatPricingApi.seatTotal(seatIds) : Promise.resolve(0),
        ancillaryIds.length ? flightCabinAncillariesApi.priceTotal(ancillaryIds) : Promise.resolve(0),
        mealIds.length ? flightMealsApi.priceTotal(mealIds) : Promise.resolve(0),
      ]);
      return { seats: Number(seats) || 0, ancillaries: Number(ancillaries) || 0, meals: Number(meals) || 0 };
    },
    enabled: true,
  });

export const useCreateBooking = () =>
  useApiMutation((b: BookingRequest) => bookingsApi.create(b), { errorTitle: "Booking failed", invalidate: [qk.myBookings] });

export const useVerifyPayment = () =>
  useApiMutation((razorpayPaymentId: string) => paymentsApi.verify({ razorpayPaymentId }), { silent: true, invalidate: [qk.myBookings] });

export const useRetryPayment = () =>
  useApiMutation((b: PaymentInitiateRequest) => paymentsApi.initiate(b), { errorTitle: "Couldn't restart payment" });
