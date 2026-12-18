import { z } from "zod";
import { idStr, req } from "./common";

export const citySchema = z.object({
  name: req("City name is required").max(10, "Backend limit: 10 characters max"),
  cityCode: req("City code is required").max(10, "Max 10 characters"),
  countryCode: req("Country code is required").max(5, "Max 5 characters"),
  countryName: req("Country name is required").max(100, "Max 100 characters"),
  regionCode: z.string().trim().max(10, "Max 10 characters").optional(),
  timeZoneOffset: z.string().trim().max(10, "Max 10 characters").optional(),
});
export type CityForm = z.input<typeof citySchema>;

export const airportSchema = z.object({
  iataCode: z.string().trim().length(3, "IATA code must be exactly 3 characters").transform((v) => v.toUpperCase()),
  name: req("Airport name is required"), cityId: idStr("Choose a city"),
  timeZone: z.string().trim().optional(),
  latitude: z.string().trim().refine((v) => v === "" || (!isNaN(+v) && +v >= -90 && +v <= 90), "Latitude must be between -90 and 90").optional(),
  longitude: z.string().trim().refine((v) => v === "" || (!isNaN(+v) && +v >= -180 && +v <= 180), "Longitude must be between -180 and 180").optional(),
});
export type AirportForm = z.input<typeof airportSchema>;
