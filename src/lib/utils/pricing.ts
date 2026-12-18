import { env } from "@/config/env";
import type { FareResponse } from "@/types/api";

/** What the booking service charges for the fare part: base + taxes + airline fees (NOT currentPrice). */
export const fareUnit = (f: Pick<FareResponse, "baseFare" | "taxesAndFees" | "airlineFees">) =>
  (f.baseFare ?? 0) + (f.taxesAndFees ?? 0) + (f.airlineFees ?? 0);

/** Mirrors BookingServiceImpl: fare × 1 today; × passengers when NEXT_PUBLIC_FARE_PER_PASSENGER=true (after backend fix A4). */
export const fareTotal = (f: Pick<FareResponse, "baseFare" | "taxesAndFees" | "airlineFees">, passengers: number) =>
  fareUnit(f) * (env.farePerPassenger ? Math.max(passengers, 1) : 1);
