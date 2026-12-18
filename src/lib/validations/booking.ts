import { z } from "zod";
import { email, intlPhone, req } from "./common";
import { GENDERS } from "@/types/enums";

export const passengerSchema = z.object({
  firstName: req("First name is required"),
  lastName: req("Last name is required"),
  email,
  phone: intlPhone,
  dateOfBirth: z.string().min(1, "Date of birth is required").refine((v) => new Date(v) < new Date(), "Date of birth must be in the past"),
  gender: z.enum(GENDERS, { message: "Select a gender" }),
  nationality: z.string().trim().optional(),
});
export type PassengerForm = z.infer<typeof passengerSchema>;

export const passengersFormSchema = z.object({
  passengers: z.array(passengerSchema).min(1),
  // Optional: falls back to Passenger 1's details when left blank.
  contactEmail: z.string().trim().refine((v) => v === "" || /^\S+@\S+\.\S+$/.test(v), "Enter a valid email address"),
  contactPhone: z.string().trim().refine((v) => v === "" || /^\+[0-9]{1,3}[0-9]{4,14}$/.test(v), "Use international format, e.g. +919876543210"),
});
export type PassengersFormValues = z.infer<typeof passengersFormSchema>;
