import type {
  AircraftStatus, AirlineStatus, AncillaryType, BookingStatus, CabinClassType, CoverageType, DayOfWeek,
  FlightStatus, Gender, PaymentGateway, PaymentStatus, SeatAvailabilityStatus, SeatType, TicketStatus, UserRole,
} from "./enums";

/** Spring Data `Page<T>` JSON. */
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first?: boolean;
  last?: boolean;
  numberOfElements?: number;
  empty?: boolean;
}

export interface ApiMessage { message: string }

/* ---------------------------------- Users / Auth --------------------------------- */
export interface UserDTO {
  id?: number;
  email: string;
  password?: string;
  fullName: string;
  phone?: string | null;
  role: UserRole;
  lastLogin?: string | null;
}
export interface LoginRequest { email: string; password: string }
export interface AuthResponse { jwt: string; message: string; title: string; user: UserDTO }

/* ---------------------------------- Locations ------------------------------------ */
export interface CityRequest {
  name: string; cityCode: string; countryCode: string; countryName: string; regionCode?: string; timeZoneOffset?: string;
}
export interface CityResponse {
  id: number; name: string; cityCode: string; countryName: string; countryCode: string; regionCode?: string | null; timeZoneOffset?: string | null;
}
export interface GeoCode { latitude?: number | null; longitude?: number | null }
export interface AirportRequest {
  iataCode: string; name: string; timeZone?: string; address?: Record<string, never>; cityId: number; geoCode?: GeoCode;
}
export interface AirportResponse {
  id: number; iataCode: string; name: string; detailedName?: string | null; timeZone?: string | null;
  address?: Record<string, unknown> | null; city?: CityResponse | null; geoCode?: GeoCode | null;
}

/* ---------------------------------- Airline core --------------------------------- */
export interface Support { email?: string | null; phone?: string | null; hours?: string | null }
export interface AirlineRequest {
  iataCode: string; icaoCode: string; name: string; alias?: string; logoUrl?: string; website?: string;
  status?: AirlineStatus; alliance?: string; headqueartersCityId?: number | null;
  supportEmail?: string; supportPhone?: string; supportHours?: string;
}
export interface AirlineResponse {
  id: number; iataCode: string; icaoCode: string; name: string; alias?: string | null; logoUrl?: string | null;
  website?: string | null; status: AirlineStatus; alliance?: string | null; createdAt?: string; updatedAt?: string;
  ownerId?: number; owner?: UserDTO | null; updatedById?: number | null; headqueartersCity?: CityResponse | null; support?: Support | null;
}
export interface AirlineDropdownItem { id: number; name: string; iataCode: string; icaoCode: string; logoUrl?: string | null; country?: string | null }

export interface AircraftRequest {
  code: string; model: string; manufacturer: string; seatingCapacity: number;
  economySeats?: number; premiumEconomySeats?: number; businessSeats?: number; firstClassSeats?: number;
  rangeKm?: number; cruisingSpeedKmh?: number; maxAltitudeFt?: number; yearOfManufacture?: number;
  registrationDate?: string; nextMaintenanceDate?: string; status: AircraftStatus; isAvailable: boolean; currentAirportId?: number | null;
}
export interface AircraftResponse {
  id: number; code: string; model: string; manufacturer: string; seatingCapacity: number;
  economySeats?: number; premiumEconomySeats?: number; businessSeats?: number; firstClassSeats?: number;
  rangeKm?: number; cruisingSpeedKmh?: number; maxAltitudeFt?: number; yearOfManufacture?: number;
  registrationDate?: string | null; nextMaintenanceDate?: string | null; status: AircraftStatus; isAvailable: boolean;
  airlineId?: number; airlineName?: string; airlineIataCode?: string; currentAirportId?: number | null;
  currentAirportCode?: string | null; currentAirportName?: string | null; totalSeats?: number;
  requiresMaintenance?: boolean; isOperational?: boolean; createdAt?: string; updatedAt?: string;
}

/* ---------------------------------- Flight ops ----------------------------------- */
export interface FlightRequest {
  flightNumber: string; airlineId?: number; aircraftId: number; departureAirportId: number; arrivalAirportId: number; status?: FlightStatus;
}
export interface FlightResponse {
  id: number; flightNumber: string; airline?: AirlineResponse | null; aircraft?: AircraftResponse | null;
  departureAirport?: AirportResponse | null; arrivalAirport?: AirportResponse | null;
  departureTime?: string | null; arrivalTime?: string | null; status: FlightStatus; lowestPrice?: number | null;
  totalAvailableSeats?: number | null; createdAt?: string; updatedAt?: string;
}
export interface FlightScheduleRequest {
  flightId: number; departureTime: string; arrivalTime: string; startDate: string; endDate: string; operatingDays: DayOfWeek[]; isActive?: boolean;
}
export interface FlightScheduleResponse {
  id: number; flightId: number; flightNumber?: string; departureAirport?: AirportResponse | null; arrivalAirport?: AirportResponse | null;
  departureTime: string; arrivalTime: string; startDate: string; endDate: string; operatingDays: DayOfWeek[]; isActive?: boolean;
}
export interface FlightInstanceRequest {
  flightId: number; scheduleId?: number; departureAirportId?: number; arrivalAirportId?: number;
  departureDateTime: string; arrivalDateTime: string; totalSeats: number; availableSeats?: number; status?: FlightStatus;
  minAdvanceBookingDays?: number; maxAdvanceBookingDays?: number; isActive?: boolean;
}
export interface FlightInstanceResponse {
  id: number; flightId: number; flightNumber: string; airlineId: number; airlineName: string; airlineLogo?: string | null;
  aircraftId: number; aircraftModal?: string; aircraftCode?: string;
  departureAirport: AirportResponse; arrivalAirport: AirportResponse;
  departureDateTime: string; arrivalDateTime: string; formattedDuration?: string | null;
  totalSeats?: number; availableSeats?: number; status: FlightStatus;
  minAdvanceBookingDays?: number | null; maxAdvanceBookingDays?: number | null; isActive?: boolean; fare?: FareResponse | null;
}
export interface FlightSearchParams {
  departureAirportId: number; arrivalAirportId: number; departureDate: string; passengers: number; cabinClass: CabinClassType;
  airlines?: number[]; minPrice?: number; maxPrice?: number; departureTimeRange?: string; arrivalTimeRange?: string;
  maxDuration?: number; sortBy?: string; sortOrder?: string; page?: number; size?: number;
}

/* ---------------------------------- Seats ---------------------------------------- */
export interface CabinClassRequest {
  name: CabinClassType; code: string; description?: string; aircraftId: number; displayOrder?: number;
  isActive?: boolean; isBookable?: boolean; typicalSeatPitch?: number; typicalSeatWidth?: number; seatType?: string;
}
export interface SeatResponse {
  id: number; seatNumber: string; seatRow: number; columnLetter?: string; seatType?: SeatType;
  isAvailable?: boolean; isBlocked?: boolean; isActive?: boolean; basePrice?: number | null; premiumSurcharge?: number | null;
  totalPrice?: number | null; hasExtraLegroom?: boolean; hasPowerOutlet?: boolean; hasTvScreen?: boolean;
  isWheelchairAccessible?: boolean; hasExtraWidth?: boolean; isPremiumSeat?: boolean; isBookable?: boolean; fullPosition?: string;
  seatMapId?: number; cabinClassId?: number; cabinClassName?: string;
}
export interface SeatMapRequest { name: string; totalRows: number; leftSeatsPerRow: number; rightSeatsPerRow: number; cabinClassId?: number }
export interface SeatMapResponse {
  id?: number; name?: string; totalRows?: number; airlineId?: number; cabinClassId?: number; cabinClassName?: string; cabinClassCode?: string;
  totalSeats?: number; availableSeats?: number; occupiedSeats?: number; seats?: SeatResponse[] | null;
  windowSeats?: number; aisleSeats?: number; middleSeats?: number; leftSeatsPerRow?: number; rightSeatsPerRow?: number;
}
export interface CabinClassResponse {
  id: number; name: CabinClassType | string; code: string; description?: string | null; aircraftId: number; displayOrder?: number;
  isActive?: boolean; isBookable?: boolean; typicalSeatPitch?: number | null; typicalSeatWidth?: number | null; seatType?: string | null;
  seatMap?: SeatMapResponse | null;
}
export interface SeatInstanceResponse {
  id: number; flightId?: number; seatId?: number; seatNumber?: string; seatType?: string; seatPosition?: string;
  seat?: SeatResponse | null; price?: number | null; status: SeatAvailabilityStatus; flightInstanceId?: number;
  isBooked?: boolean; flightCabinId?: number; isAvailable?: boolean; isOccupied?: boolean; fare?: number | null;
}
export interface FlightInstanceCabinRequest {
  flightId: number; flightInstanceId: number; cabinClassId: number; baseFare: number; taxesAndFees: number; airlineFees: number;
  currentPrice?: number; isActive?: boolean;
}
export interface FlightInstanceCabinResponse {
  id: number; flightInstanceId: number; cabinClassType?: CabinClassType; cabinClass?: CabinClassResponse | null;
  seats?: SeatInstanceResponse[] | null; seatMap?: SeatMapResponse | null; totalSeats?: number; bookedSeats?: number; availableSeats?: number;
}

/* ---------------------------------- Pricing -------------------------------------- */
export interface FareRequest {
  name: string; rbdCode: string; flightId: number; cabinClassId: number; baseFare: number; taxesAndFees: number; airlineFees: number;
  currentPrice: number; fareLabel?: string;
  extraSeatSpace?: boolean; preferredSeatChoice?: boolean; advanceSeatSelection?: boolean; guaranteedSeatTogether?: boolean;
  priorityBoarding?: boolean; priorityCheckin?: boolean; fastTrackSecurity?: boolean;
  complimentaryMeals?: boolean; premiumMealChoice?: boolean; inFlightInternet?: boolean; inFlightEntertainment?: boolean; complimentaryBeverages?: boolean;
  freeDateChange?: boolean; partialRefund?: boolean; fullRefund?: boolean; loungeAccess?: boolean; airportTransfer?: boolean;
}
export interface FareRulesResponse {
  id: number; ruleName: string; fareId: number; airlineId?: number | null; isRefundable?: boolean; changeFee?: number | null;
  cancellationFee?: number | null; refundDeadlineDays?: number | null; changeDeadlineHours?: number | null; isChangeable?: boolean;
}
export interface FareRulesRequest {
  ruleName: string; fareId: number; airlineId?: number; isRefundable?: boolean; changeFee?: number; cancellationFee?: number;
  refundDeadlineDays?: number; changeDeadlineHours?: number; isChangeable?: boolean;
}
export interface BaggagePolicyRequest {
  name: string; fareId: number; description?: string; cabinBaggageMaxWeight?: number; cabinBaggagePieces?: number;
  cabinBaggageWeightPerPiece?: number; cabinBaggageMaxDimension?: number; checkInBaggageMaxWeight?: number;
  checkInBaggagePieces?: number; checkInBaggageWeightPerPiece?: number; freeCheckedBagsAllowance?: number;
  priorityBaggage?: boolean; extraBaggageAllowance?: boolean;
}
export interface BaggagePolicyResponse {
  id: number; name: string; description?: string | null; cabinBaggageMaxWeight?: number | null; cabinBaggagePieces?: number | null;
  cabinBaggageWeightPerPiece?: number | null; cabinBaggageMaxDimension?: number | null; checkInBaggageMaxWeight?: number | null;
  checkInBaggagePieces?: number | null; checkInBaggageWeightPerPiece?: number | null; freeCheckedBagsAllowance?: number | null;
  priorityBaggage?: boolean; extraBaggageAllowance?: boolean; airlineId?: number | null; fareId?: number;
}
export interface FareResponse {
  id: number; name: string; rbdCode?: string; flightId: number; cabinClassId: number; cabinClass?: CabinClassType | null;
  baseFare: number; taxesAndFees?: number | null; airlineFees?: number | null; currentPrice?: number | null; totalPrice: number; fareLabel?: string | null;
  extraSeatSpace?: boolean; preferredSeatChoice?: boolean; advanceSeatSelection?: boolean; guaranteedSeatTogether?: boolean;
  priorityBoarding?: boolean; priorityCheckin?: boolean; fastTrackSecurity?: boolean;
  complimentaryMeals?: boolean; premiumMealChoice?: boolean; inFlightInternet?: boolean; inFlightEntertainment?: boolean; complimentaryBeverages?: boolean;
  freeDateChange?: boolean; partialRefund?: boolean; fullRefund?: boolean; loungeAccess?: boolean; airportTransfer?: boolean;
  fareRulesId?: number | null; fareRules?: FareRulesResponse | null; baggagePolicy?: BaggagePolicyResponse | null;
}

/* ---------------------------------- Ancillary ------------------------------------ */
export interface MealRequest {
  code: string; name: string; mealType: string; dietaryRestriction?: string; ingredients?: string; imageUrl?: string;
  requiresAdvanceBooking?: boolean; advanceBookingHours?: number; displayOrder?: number;
}
export interface MealResponse {
  id: number; code: string; name: string; description?: string | null; mealType: string; dietaryRestriction?: string | null;
  ingredients?: string | null; imageUrl?: string | null; available?: boolean; requiresAdvanceBooking?: boolean;
  advanceBookingHours?: number | null; displayOrder?: number | null; airlineId?: number;
}
export interface FlightMealRequest { flightId: number; mealId: number; available?: boolean; price?: number; displayOrder?: number }
export interface FlightMealResponse { id: number; flightId: number; meal: MealResponse; available?: boolean; price?: number | null; displayOrder?: number | null; notes?: string | null }

export interface BaggageMetadata { weight?: number; unit?: string; pieces?: number; category?: string }
export interface AncillaryMetadata { baggage?: BaggageMetadata; protectionSummary?: string; specialServiceDetails?: string; upgradeDetails?: string }
export interface AncillaryRequest {
  type: AncillaryType; subType?: string; rfisc?: string; name: string; description?: string; iconUrl?: string;
  metadata?: AncillaryMetadata; displayOrder?: number;
}
export interface InsuranceCoverageRequest {
  ancillaryId: number; coverageType: CoverageType; name: string; description?: string; coverageAmount: number; isFlat?: boolean;
  claimCondition?: string; emergencyContact?: string; displayOrder?: number; active?: boolean;
}
export interface InsuranceCoverageResponse {
  id: number; ancillaryId: number; ancillaryName?: string; coverageType: CoverageType; name: string; description?: string | null;
  coverageAmount: number; isFlat?: boolean; claimCondition?: string | null; emergencyContact?: string | null; displayOrder?: number | null; active?: boolean;
}
export interface AncillaryResponse {
  id: number; type: AncillaryType; subType?: string | null; rfisc?: string | null; name: string; description?: string | null;
  categoryDisplayName?: string | null; categoryIcon?: string | null; iconUrl?: string | null; metadata?: AncillaryMetadata | null;
  coverages?: InsuranceCoverageResponse[] | null; displayOrder?: number | null; airlineId?: number;
}
export interface FlightCabinAncillaryRequest {
  flightId: number; cabinClassId: number; ancillaryId: number; available: boolean; maxQuantity?: number; price?: number; includedInFare: boolean;
}
export interface FlightCabinAncillaryResponse {
  id: number; flightId: number; cabinClassId: number; ancillary: AncillaryResponse; available?: boolean; maxQuantity?: number | null;
  price?: number | null; includedInFare?: boolean;
}

/* ---------------------------------- Booking & payment ---------------------------- */
export interface ContactInfo { email?: string; phone?: string }
export interface PassengerRequest {
  firstName: string; lastName: string; email: string; phone: string; dateOfBirth: string; gender: Gender; seatInstanceId: number; nationality?: string;
}
export interface BookingRequest {
  flightId: number; flightInstanceId: number; cabinClass: CabinClassType; fareId: number; passengers: PassengerRequest[];
  contactInfo?: ContactInfo; ancillaryIds: number[]; mealIds: number[]; seatNumbers: string[];
}
export interface PaymentInitiateResponse {
  paymentId: number; gateway: PaymentGateway; transactionId: string; razorpayOrderId?: string | null; amount: number;
  description?: string; checkoutUrl?: string | null; message?: string; success?: boolean;
}
export interface PaymentInitiateRequest { userId: number; bookingId: number; gateway: PaymentGateway; amount: number; description?: string }
export interface PaymentVerifyRequest { razorpayPaymentId?: string; stripePaymentIntentId?: string }
export interface PaymentDTO {
  id: number; userId?: number; bookingId?: number; status: PaymentStatus; gateway?: PaymentGateway; amount?: number;
  transactionId?: string; gatewayPaymentId?: string | null; failureReason?: string | null; initiatedAt?: string | null; completedAt?: string | null;
}
export interface PassengerResponse {
  id: number; firstName: string; lastName: string; email?: string; phone?: string; dateOfBirth?: string; gender?: Gender;
  nationality?: string | null; fullName?: string; age?: number; isAdult?: boolean;
}
export interface TicketResponse {
  id: number; ticketNumber: string; status: TicketStatus; issuedAt?: string; bookingId?: number; bookingReference?: string;
  passengerId?: number; passengerFirstName?: string; passengerLastName?: string; passengerEmail?: string;
}
export interface BookingResponse {
  id: number; bookingReference: string; userId?: number; userName?: string; userEmail?: string;
  /** NOTE: backend puts the FLIGHT INSTANCE id here. */
  flightId?: number; flightNumber?: string | null; flightName?: string | null; departureAirport?: string | null; arrivalAirport?: string | null;
  departureTime?: string | null; arrivalTime?: string | null; status: BookingStatus; bookingDate?: string; lastModified?: string;
  passengers?: PassengerResponse[] | null; seatInstances?: SeatInstanceResponse[] | null; payment?: unknown;
  ancillaries?: FlightCabinAncillaryResponse[] | null; meals?: FlightMealResponse[] | null; tickets?: TicketResponse[] | null;
  paymentStatus?: PaymentStatus | null; paymentLink?: string | null; fareId?: number | null; fareName?: string | null;
  fareBaseFare?: number | null; fareTaxesAndFees?: number | null; fareAirlineFees?: number | null; totalPassengers?: number;
  totalAmount?: number | null; flightDuration?: string | null; isUpcoming?: boolean; isPast?: boolean; contactInfo?: ContactInfo | null;
}
