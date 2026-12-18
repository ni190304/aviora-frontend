"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { airlinesApi } from "@/lib/api/airlines.api";
import { aircraftApi } from "@/lib/api/aircraft.api";
import { flightInstancesApi, flightsApi, schedulesApi } from "@/lib/api/flights.api";
import { cabinClassesApi, flightInstanceCabinsApi, seatMapsApi } from "@/lib/api/seats.api";
import { baggageApi, fareRulesApi, faresApi } from "@/lib/api/pricing.api";
import { ancillariesApi, flightCabinAncillariesApi, flightMealsApi, insuranceApi, mealsApi } from "@/lib/api/ancillary.api";
import { bookingsApi } from "@/lib/api/bookings.api";
import { useApiMutation } from "./use-api-mutation";
import { qk } from "./keys";
import { orNull } from "@/lib/utils/misc";
import type * as T from "@/types/api";
import type { BookingStatus, FlightStatus } from "@/types/enums";

/* ------------------------------- airline profile -------------------------------- */
/** Backend answers "no airline for this owner" with a 500, so we don't retry. */
export const useMyAirline = () => useQuery({ queryKey: qk.myAirline, queryFn: airlinesApi.mine, retry: false });
export const useAirlineMutations = () => ({
  create: useApiMutation((b: T.AirlineRequest) => airlinesApi.create(b), { invalidate: [qk.myAirline], success: "Airline profile created", errorTitle: "Couldn't create airline" }),
  update: useApiMutation((b: T.AirlineRequest) => airlinesApi.update(b), { invalidate: [qk.myAirline], success: "Airline profile updated", errorTitle: "Couldn't update airline" }),
});

/* ---------------------------------- aircraft ------------------------------------ */
export const useAircraft = (enabled = true) => useQuery({ queryKey: qk.aircraft, queryFn: aircraftApi.list, enabled });
export const useAircraftMutations = () => ({
  create: useApiMutation((b: T.AircraftRequest) => aircraftApi.create(b), { invalidate: [qk.aircraft], success: "Aircraft added", errorTitle: "Couldn't add aircraft" }),
  /** Re-reads after PUT: the backend currently ignores aircraft updates (BACKEND_GAPS B2), so callers verify what was really saved. */
  update: useApiMutation(async (v: { id: number; body: T.AircraftRequest }) => { await aircraftApi.update(v.id, v.body); return aircraftApi.byId(v.id); }, { invalidate: [qk.aircraft], errorTitle: "Couldn't update aircraft" }),
  remove: useApiMutation((id: number) => aircraftApi.remove(id), { invalidate: [qk.aircraft], success: "Aircraft deleted", errorTitle: "Couldn't delete aircraft" }),
});

/* ---------------------------------- flights ------------------------------------- */
export const useMyFlights = (p: { departureAirportId?: number; arrivalAirportId?: number; page: number; size: number }) =>
  useQuery({ queryKey: qk.flights(p), queryFn: () => flightsApi.listMine({ ...p, sort: "id,desc" }), placeholderData: keepPreviousData });
/** Large page used by pickers / dashboards. */
export const useAllMyFlights = () => useQuery({ queryKey: qk.flights("all"), queryFn: () => flightsApi.listMine({ page: 0, size: 200, sort: "id,desc" }) });
export const useFlightMutations = () => {
  const inv = [["flights"], ["flight"]];
  return {
    create: useApiMutation((b: T.FlightRequest) => flightsApi.create(b), { invalidate: inv, success: "Flight created", errorTitle: "Couldn't create flight" }),
    /** Re-reads after PUT: the backend never saves flight edits (BACKEND_GAPS B3), so callers verify what was really saved. */
    update: useApiMutation(async (v: { id: number; body: T.FlightRequest }) => { await flightsApi.update(v.id, v.body); return flightsApi.byId(v.id); }, { invalidate: inv, errorTitle: "Couldn't update flight" }),
    status: useApiMutation((v: { id: number; status: FlightStatus }) => flightsApi.changeStatus(v.id, v.status), { invalidate: inv, success: (_d, v) => `Status changed to ${v.status.toLowerCase().replace("_", " ")}`, errorTitle: "Couldn't change status" }),
    remove: useApiMutation((id: number) => flightsApi.remove(id), { invalidate: inv, success: "Flight deleted", errorTitle: "Couldn't delete flight" }),
  };
};

/* --------------------------------- schedules ------------------------------------ */
export const useSchedules = () => useQuery({ queryKey: qk.schedules, queryFn: schedulesApi.listMine });
export const useScheduleMutations = () => ({
  create: useApiMutation((b: T.FlightScheduleRequest) => schedulesApi.create(b), { invalidate: [qk.schedules, ["instances"]], success: "Schedule created — flight instances are being generated", errorTitle: "Couldn't create schedule" }),
  update: useApiMutation((v: { id: number; body: Partial<T.FlightScheduleRequest> }) => schedulesApi.update(v.id, v.body), { invalidate: [qk.schedules], success: "Schedule updated", errorTitle: "Couldn't update schedule" }),
  remove: useApiMutation((id: number) => schedulesApi.remove(id), { invalidate: [qk.schedules], success: "Schedule deleted", errorTitle: "Couldn't delete schedule" }),
});

/* ------------------------------ flight instances -------------------------------- */
export const useMyInstances = (p: { flightId?: number; onDate?: string; departureAirportId?: number; arrivalAirportId?: number; page: number; size: number }) =>
  useQuery({ queryKey: qk.instances(p), queryFn: () => flightInstancesApi.listMine(p), placeholderData: keepPreviousData });
export const useInstanceMutations = () => ({
  create: useApiMutation((b: T.FlightInstanceRequest) => flightInstancesApi.create(b), { invalidate: [["instances"]], success: "Flight instance created", errorTitle: "Couldn't create flight instance" }),
  update: useApiMutation((v: { id: number; body: Partial<T.FlightInstanceRequest> }) => flightInstancesApi.update(v.id, v.body), { invalidate: [["instances"], ["instance"]], success: "Flight instance updated", errorTitle: "Couldn't update flight instance" }),
  remove: useApiMutation((id: number) => flightInstancesApi.remove(id), { invalidate: [["instances"]], success: "Flight instance deleted", errorTitle: "Couldn't delete flight instance" }),
});

/* ------------------------------- cabins & seats --------------------------------- */
export const useCabinClasses = (aircraftId?: number) => useQuery({ queryKey: qk.cabinClasses(aircraftId ?? 0), queryFn: () => cabinClassesApi.byAircraft(aircraftId!), enabled: !!aircraftId });
export const useSeatMapForCabin = (cabinClassId?: number) => useQuery({ queryKey: qk.seatMap(cabinClassId ?? 0), queryFn: async () => orNull(await seatMapsApi.byCabinClass(cabinClassId!)), enabled: !!cabinClassId, retry: false });
export const useCabinMutations = () => {
  const inv = [["cabin-classes"], ["cabin-class"]];
  return {
    create: useApiMutation((b: T.CabinClassRequest) => cabinClassesApi.create(b), { invalidate: inv, success: "Cabin class created", errorTitle: "Couldn't create cabin class" }),
    update: useApiMutation((v: { id: number; body: T.CabinClassRequest }) => cabinClassesApi.update(v.id, v.body), { invalidate: inv, success: "Cabin class updated", errorTitle: "Couldn't update cabin class" }),
    remove: useApiMutation((id: number) => cabinClassesApi.remove(id), { invalidate: [...inv, ["seat-map"]], success: "Cabin class deleted", errorTitle: "Couldn't delete cabin class" }),
  };
};
export const useSeatMapMutations = () => ({
  create: useApiMutation((b: T.SeatMapRequest) => seatMapsApi.create(b), { invalidate: [["seat-map"], ["cabin-classes"]], success: "Seat map created — seats generated", errorTitle: "Couldn't create seat map" }),
  update: useApiMutation((v: { id: number; body: T.SeatMapRequest }) => seatMapsApi.update(v.id, v.body), { invalidate: [["seat-map"]], success: "Seat map updated", errorTitle: "Couldn't update seat map" }),
  remove: useApiMutation((id: number) => seatMapsApi.remove(id), { invalidate: [["seat-map"], ["cabin-classes"]], success: "Seat map deleted", errorTitle: "Couldn't delete seat map" }),
});
export const useInstanceCabins = (flightInstanceId?: number) => useQuery({ queryKey: qk.fics(flightInstanceId ?? 0), queryFn: () => flightInstanceCabinsApi.byInstance(flightInstanceId!, 0, 20), enabled: !!flightInstanceId });
export const useInstanceCabinMutations = () => ({
  create: useApiMutation((b: T.FlightInstanceCabinRequest) => flightInstanceCabinsApi.create(b), { invalidate: [["fics"], ["fic"]], success: "Flight instance cabin created", errorTitle: "Couldn't create flight instance cabin" }),
  remove: useApiMutation((id: number) => flightInstanceCabinsApi.remove(id), { invalidate: [["fics"], ["fic"]], success: "Flight instance cabin deleted", errorTitle: "Couldn't delete flight instance cabin" }),
});

/* ---------------------------------- pricing ------------------------------------- */
export const useFareMutations = () => ({
  create: useApiMutation((b: T.FareRequest) => faresApi.create(b), { invalidate: [["fares"]], success: "Fare created", errorTitle: "Couldn't create fare" }),
  remove: useApiMutation((id: number) => faresApi.remove(id), { invalidate: [["fares"], ["fare-rules"], ["baggage"]], success: "Fare deleted", errorTitle: "Couldn't delete fare" }),
});
export const useFareRuleMutations = () => ({
  create: useApiMutation((b: T.FareRulesRequest) => fareRulesApi.create(b), { invalidate: [["fare-rules"], ["fares"]], success: "Fare rules saved", errorTitle: "Couldn't save fare rules" }),
  update: useApiMutation((v: { id: number; body: T.FareRulesRequest }) => fareRulesApi.update(v.id, v.body), { invalidate: [["fare-rules"], ["fares"]], success: "Fare rules updated", errorTitle: "Couldn't update fare rules" }),
  remove: useApiMutation((id: number) => fareRulesApi.remove(id), { invalidate: [["fare-rules"], ["fares"]], success: "Fare rules removed", errorTitle: "Couldn't remove fare rules" }),
});
export const useBaggageMutations = () => ({
  create: useApiMutation((b: T.BaggagePolicyRequest) => baggageApi.create(b), { invalidate: [["baggage"], ["fares"]], success: "Baggage policy saved", errorTitle: "Couldn't save baggage policy" }),
  update: useApiMutation((v: { id: number; body: T.BaggagePolicyRequest }) => baggageApi.update(v.id, v.body), { invalidate: [["baggage"], ["fares"]], success: "Baggage policy updated", errorTitle: "Couldn't update baggage policy" }),
  remove: useApiMutation((id: number) => baggageApi.remove(id), { invalidate: [["baggage"], ["fares"]], success: "Baggage policy removed", errorTitle: "Couldn't remove baggage policy" }),
});

/* --------------------------------- ancillary ------------------------------------ */
export const useMeals = () => useQuery({ queryKey: qk.meals, queryFn: mealsApi.listMine });
export const useMealMutations = () => ({
  create: useApiMutation((b: T.MealRequest) => mealsApi.create(b), { invalidate: [qk.meals], success: "Meal created", errorTitle: "Couldn't create meal" }),
  update: useApiMutation((v: { id: number; body: T.MealRequest }) => mealsApi.update(v.id, v.body), { invalidate: [qk.meals], success: "Meal updated", errorTitle: "Couldn't update meal" }),
  availability: useApiMutation((v: { id: number; available: boolean }) => mealsApi.setAvailability(v.id, v.available), { invalidate: [qk.meals], errorTitle: "Couldn't change availability" }),
  remove: useApiMutation((id: number) => mealsApi.remove(id), { invalidate: [qk.meals], success: "Meal deleted", errorTitle: "Couldn't delete meal" }),
});
export const useFlightMeals = (flightId?: number) => useQuery({ queryKey: qk.flightMeals(flightId ?? 0), queryFn: () => flightMealsApi.byFlight(flightId!), enabled: !!flightId });
export const useFlightMealMutations = () => ({
  create: useApiMutation((b: T.FlightMealRequest) => flightMealsApi.create(b), { invalidate: [["flight-meals"]], success: "Meal added to flight", errorTitle: "Couldn't add meal to flight" }),
  availability: useApiMutation((v: { id: number; available: boolean }) => flightMealsApi.setAvailability(v.id, v.available), { invalidate: [["flight-meals"]], errorTitle: "Couldn't change availability" }),
  remove: useApiMutation((id: number) => flightMealsApi.remove(id), { invalidate: [["flight-meals"]], success: "Meal removed from flight", errorTitle: "Couldn't remove meal" }),
});
export const useAncillaries = () => useQuery({ queryKey: qk.ancillaries, queryFn: ancillariesApi.listMine });
export const useAncillaryMutations = () => ({
  create: useApiMutation((b: T.AncillaryRequest) => ancillariesApi.create(b), { invalidate: [qk.ancillaries], success: "Ancillary service created", errorTitle: "Couldn't create ancillary" }),
  update: useApiMutation((v: { id: number; body: T.AncillaryRequest }) => ancillariesApi.update(v.id, v.body), { invalidate: [qk.ancillaries], success: "Ancillary service updated", errorTitle: "Couldn't update ancillary" }),
  remove: useApiMutation((id: number) => ancillariesApi.remove(id), { invalidate: [qk.ancillaries, ["coverages"]], success: "Ancillary service deleted", errorTitle: "Couldn't delete ancillary" }),
});
export const useCoverages = (ancillaryId?: number) => useQuery({ queryKey: qk.coverages(ancillaryId ?? 0), queryFn: () => insuranceApi.byAncillary(ancillaryId!), enabled: !!ancillaryId });
export const useCoverageMutations = () => ({
  create: useApiMutation((b: T.InsuranceCoverageRequest) => insuranceApi.create(b), { invalidate: [["coverages"], qk.ancillaries], success: "Coverage added", errorTitle: "Couldn't add coverage" }),
  update: useApiMutation((v: { id: number; body: T.InsuranceCoverageRequest }) => insuranceApi.update(v.id, v.body), { invalidate: [["coverages"], qk.ancillaries], success: "Coverage updated", errorTitle: "Couldn't update coverage" }),
  remove: useApiMutation((id: number) => insuranceApi.remove(id), { invalidate: [["coverages"], qk.ancillaries], success: "Coverage removed", errorTitle: "Couldn't remove coverage" }),
});
export const useFlightCabinAncillaries = (flightId?: number, cabinId?: number) =>
  useQuery({ queryKey: qk.fcAncillaries(flightId ?? 0, cabinId ?? 0), queryFn: () => flightCabinAncillariesApi.byFlightAndCabin(flightId!, cabinId!), enabled: !!flightId && !!cabinId });
export const useFcAncillaryMutations = () => ({
  create: useApiMutation((b: T.FlightCabinAncillaryRequest) => flightCabinAncillariesApi.create(b), { invalidate: [["fc-ancillaries"]], success: "Service added to flight cabin", errorTitle: "Couldn't add service" }),
  update: useApiMutation((v: { id: number; body: T.FlightCabinAncillaryRequest }) => flightCabinAncillariesApi.update(v.id, v.body), { invalidate: [["fc-ancillaries"]], success: "Service updated", errorTitle: "Couldn't update service" }),
  remove: useApiMutation((id: number) => flightCabinAncillariesApi.remove(id), { invalidate: [["fc-ancillaries"]], success: "Service removed", errorTitle: "Couldn't remove service" }),
});

/* --------------------------------- bookings ------------------------------------- */
export const useAirlineBookings = (p: { search?: string; status?: BookingStatus; flightInstanceId?: number } = {}) =>
  useQuery({ queryKey: qk.airlineBookings(p), queryFn: () => bookingsApi.forAirline({ ...p, sortDirection: "DESC" }) });
