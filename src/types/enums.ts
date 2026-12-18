/** Mirrors backend enums in `common-lib` (spelling preserved, e.g. MAINTAINENCE). */
export const USER_ROLES = ["ROLE_USER", "ROLE_AIRLINE_OWNER", "ROLE_SYSTEM_ADMIN"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const AIRLINE_STATUSES = ["ACTIVE", "INACTIVE", "BANNED"] as const;
export type AirlineStatus = (typeof AIRLINE_STATUSES)[number];

export const AIRCRAFT_STATUSES = ["ACTIVE", "MAINTAINENCE", "INACTIVE", "RETIRED"] as const;
export type AircraftStatus = (typeof AIRCRAFT_STATUSES)[number];

export const ANCILLARY_TYPES = ["BAGGAGE", "TRAVEL_PROTECTION"] as const;
export type AncillaryType = (typeof ANCILLARY_TYPES)[number];

export const BOOKING_STATUSES = ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export const CABIN_CLASSES = ["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS", "FIRST"] as const;
export type CabinClassType = (typeof CABIN_CLASSES)[number];

export const COVERAGE_TYPES = [
  "BAGGAGE_LOSS", "BAGGAGE_DELAY", "BAGGAGE_ASSISTANCE", "PERSONAL_ACCIDENT", "TRIP_DELAY",
  "TRIP_CANCELLATION", "MISSED_CONNECTION", "DIVERTED_FLIGHT", "FREE_DATE_CHANGE", "ZERO_CANCELLATION",
  "EMERGENCY_ASSISTANCE", "TRAVEL_DOCUMENT_LOSS", "MEDICAL_EMERGENCY",
] as const;
export type CoverageType = (typeof COVERAGE_TYPES)[number];

export const FLIGHT_STATUSES = [
  "SCHEDULED", "BOARDING", "DEPARTED", "IN_AIR", "LANDED", "ARRIVED", "DELAYED", "CANCELLED", "DIVERTED", "COMPLETED",
] as const;
export type FlightStatus = (typeof FLIGHT_STATUSES)[number];

export const GENDERS = ["MALE", "FEMALE", "OTHER"] as const;
export type Gender = (typeof GENDERS)[number];

export const PAYMENT_GATEWAYS = ["RAZORPAY", "STRIPE"] as const;
export type PaymentGateway = (typeof PAYMENT_GATEWAYS)[number];

export const PAYMENT_STATUSES = ["PENDING", "SUCCESS", "FAILED", "CANCELLED", "REFUNDED", "PROCESSING"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const SEAT_AVAILABILITY = ["AVAILABLE", "BOOKED", "OCCUPIED", "BLOCKED"] as const;
export type SeatAvailabilityStatus = (typeof SEAT_AVAILABILITY)[number];

export const SEAT_TYPES = ["WINDOW", "AISLE", "MIDDLE", "EXTRA_LEGROOM"] as const;
export type SeatType = (typeof SEAT_TYPES)[number];

export const TICKET_STATUSES = ["BOOKED", "CANCELLED", "USED", "REFUNDED", "EXPIRED"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const DAYS_OF_WEEK = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"] as const;
export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

export const CABIN_LABEL: Record<CabinClassType, string> = {
  ECONOMY: "Economy",
  PREMIUM_ECONOMY: "Premium Economy",
  BUSINESS: "Business",
  FIRST: "First",
};
