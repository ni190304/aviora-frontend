import { z } from "zod";
import { email, idStr, nonNegNum, optNonNeg, optPhone, optPosInt, optStr, posInt, posNum, req } from "./common";
import { AIRCRAFT_STATUSES, ANCILLARY_TYPES, CABIN_CLASSES, COVERAGE_TYPES, DAYS_OF_WEEK, FLIGHT_STATUSES } from "@/types/enums";

const optUrl = z.string().trim().refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Enter a valid URL (https://…)").optional();

export const airlineSchema = z.object({
  name: req("Airline name is required"),
  iataCode: z.string().trim().length(2, "IATA code must be exactly 2 characters").transform((v) => v.toUpperCase()),
  icaoCode: z.string().trim().length(3, "ICAO code must be exactly 3 characters").transform((v) => v.toUpperCase()),
  alias: optStr(), alliance: optStr(), logoUrl: optUrl, website: optUrl,
  headquartersCityId: z.string().optional(),
  supportEmail: z.string().trim().refine((v) => v === "" || /^\S+@\S+\.\S+$/.test(v), "Enter a valid email").optional(),
  supportPhone: optPhone, supportHours: optStr(),
});
export type AirlineForm = z.input<typeof airlineSchema>;

export const aircraftSchema = z.object({
  code: req("Aircraft code is required"), model: req("Model is required"), manufacturer: req("Manufacturer is required"),
  seatingCapacity: posInt("Seating capacity must be a whole number greater than 0"),
  economySeats: posInt("Required, at least 1"), premiumEconomySeats: posInt("Required, at least 1"),
  businessSeats: posInt("Required, at least 1"), firstClassSeats: posInt("Required, at least 1"),
  rangeKm: optPosInt(), cruisingSpeedKmh: optPosInt(), maxAltitudeFt: optPosInt(), yearOfManufacture: optPosInt(),
  registrationDate: z.string().optional(), nextMaintenanceDate: z.string().optional(),
  status: z.enum(AIRCRAFT_STATUSES), isAvailable: z.boolean(), currentAirportId: z.string().optional(),
}).refine((d) => Number(d.seatingCapacity) >= Number(d.economySeats) + Number(d.premiumEconomySeats) + Number(d.businessSeats) + Number(d.firstClassSeats),
  { path: ["seatingCapacity"], message: "Seating capacity must be at least the sum of all cabin seats" });
export type AircraftForm = z.input<typeof aircraftSchema>;

export const flightSchema = z.object({
  flightNumber: req("Flight number is required").max(10, "Max 10 characters"),
  aircraftId: idStr("Choose an aircraft"), departureAirportId: idStr("Choose a departure airport"), arrivalAirportId: idStr("Choose an arrival airport"),
  status: z.enum(FLIGHT_STATUSES),
}).refine((d) => d.departureAirportId !== d.arrivalAirportId, { path: ["arrivalAirportId"], message: "Arrival must differ from departure" });
export type FlightForm = z.input<typeof flightSchema>;

export const scheduleSchema = z.object({
  flightId: idStr("Choose a flight"),
  departureTime: z.string().min(1, "Departure time is required"), arrivalTime: z.string().min(1, "Arrival time is required"),
  startDate: z.string().min(1, "Start date is required"), endDate: z.string().min(1, "End date is required"),
  operatingDays: z.array(z.enum(DAYS_OF_WEEK)).min(1, "Select at least one operating day"), isActive: z.boolean(),
}).refine((d) => d.endDate >= d.startDate, { path: ["endDate"], message: "End date must be on or after the start date" });
export type ScheduleForm = z.input<typeof scheduleSchema>;

export const instanceSchema = z.object({
  flightId: idStr("Choose a flight"), scheduleId: z.string().optional(), totalSeats: posInt("Total seats is required"),
  departureAirportId: idStr("Required"), arrivalAirportId: idStr("Required"),
  departureDateTime: z.string().min(1, "Departure is required"), arrivalDateTime: z.string().min(1, "Arrival is required"),
  status: z.enum(FLIGHT_STATUSES), minAdvanceBookingDays: optNonNeg(), maxAdvanceBookingDays: optNonNeg(), isActive: z.boolean(),
}).refine((d) => d.arrivalDateTime > d.departureDateTime, { path: ["arrivalDateTime"], message: "Arrival must be after departure" });
export type InstanceForm = z.input<typeof instanceSchema>;

export const cabinClassSchema = z.object({
  name: z.enum(CABIN_CLASSES), code: req("Code is required").max(10, "Max 10 characters"), description: optStr(),
  displayOrder: optNonNeg(), typicalSeatPitch: optPosInt(), typicalSeatWidth: optPosInt(), seatType: optStr(),
  isActive: z.boolean(), isBookable: z.boolean(),
});
export type CabinClassForm = z.input<typeof cabinClassSchema>;

export const seatMapSchema = z.object({
  name: req("Seat map name is required"), totalRows: posInt(), leftSeatsPerRow: posInt(), rightSeatsPerRow: posInt(),
});
export type SeatMapForm = z.input<typeof seatMapSchema>;

export const fareSchema = z.object({
  name: req("Fare name is required"), rbdCode: z.string().trim().length(1, "Single letter, e.g. Y").transform((v) => v.toUpperCase()),
  fareLabel: optStr(),
  baseFare: posNum("Base fare must be greater than 0"), taxesAndFees: nonNegNum(), airlineFees: nonNegNum(),
  extraSeatSpace: z.boolean(), preferredSeatChoice: z.boolean(), advanceSeatSelection: z.boolean(), guaranteedSeatTogether: z.boolean(),
  priorityBoarding: z.boolean(), priorityCheckin: z.boolean(), fastTrackSecurity: z.boolean(),
  complimentaryMeals: z.boolean(), premiumMealChoice: z.boolean(), inFlightInternet: z.boolean(), inFlightEntertainment: z.boolean(), complimentaryBeverages: z.boolean(),
  freeDateChange: z.boolean(), partialRefund: z.boolean(), fullRefund: z.boolean(), loungeAccess: z.boolean(), airportTransfer: z.boolean(),
});
export type FareForm = z.input<typeof fareSchema>;

export const fareRuleSchema = z.object({
  ruleName: req("Rule name is required"), isRefundable: z.boolean(), isChangeable: z.boolean(),
  changeFee: optNonNeg(), cancellationFee: optNonNeg(), refundDeadlineDays: optNonNeg(), changeDeadlineHours: optNonNeg(),
});
export type FareRuleForm = z.input<typeof fareRuleSchema>;

export const baggageSchema = z.object({
  name: req("Policy name is required"), description: optStr(),
  cabinBaggageMaxWeight: optNonNeg(), cabinBaggagePieces: optNonNeg(), cabinBaggageWeightPerPiece: optNonNeg(), cabinBaggageMaxDimension: optNonNeg(),
  checkInBaggageMaxWeight: optNonNeg(), checkInBaggagePieces: optNonNeg(), checkInBaggageWeightPerPiece: optNonNeg(), freeCheckedBagsAllowance: optNonNeg(),
  priorityBaggage: z.boolean(), extraBaggageAllowance: z.boolean(),
});
export type BaggageForm = z.input<typeof baggageSchema>;

export const mealSchema = z.object({
  code: req("Meal code is required"), name: req("Meal name is required"), mealType: req("Meal type is required").max(50, "Max 50 characters"),
  dietaryRestriction: z.string().trim().max(100, "Max 100 characters").optional(), ingredients: z.string().trim().max(2080, "Too long").optional(),
  imageUrl: z.string().trim().max(500, "Max 500 characters").optional(),
  requiresAdvanceBooking: z.boolean(), advanceBookingHours: optNonNeg(), displayOrder: optNonNeg(),
});
export type MealForm = z.input<typeof mealSchema>;

export const flightMealSchema = z.object({ mealId: idStr("Choose a meal"), price: nonNegNum("Enter a price (0 for free)"), available: z.boolean(), displayOrder: optNonNeg() });
export type FlightMealForm = z.input<typeof flightMealSchema>;

export const ancillarySchema = z.object({
  type: z.enum(ANCILLARY_TYPES), name: req("Name is required").max(200, "Max 200 characters"), subType: z.string().trim().max(100, "Max 100").optional(),
  rfisc: z.string().trim().max(10, "Max 10 characters").optional(), description: z.string().trim().max(1000, "Max 1000").optional(),
  iconUrl: z.string().trim().max(500, "Max 500").optional(), displayOrder: optNonNeg(),
  baggageWeight: optNonNeg(), baggageUnit: optStr(), baggagePieces: optNonNeg(), baggageCategory: optStr(), protectionSummary: optStr(),
});
export type AncillaryForm = z.input<typeof ancillarySchema>;

export const coverageSchema = z.object({
  coverageType: z.enum(COVERAGE_TYPES), name: req("Name is required").max(200, "Max 200"), description: z.string().trim().max(1000, "Max 1000").optional(),
  coverageAmount: nonNegNum("Coverage amount is required"), isFlat: z.boolean(), claimCondition: z.string().trim().max(500, "Max 500").optional(),
  emergencyContact: z.string().trim().max(100, "Max 100").optional(), displayOrder: optNonNeg(), active: z.boolean(),
});
export type CoverageForm = z.input<typeof coverageSchema>;

export const flightCabinAncillarySchema = z.object({
  ancillaryId: idStr("Choose an ancillary"), price: nonNegNum("Enter a price (0 if included)"), maxQuantity: optPosInt(),
  available: z.boolean(), includedInFare: z.boolean(),
});
export type FlightCabinAncillaryForm = z.input<typeof flightCabinAncillarySchema>;

export { email };
