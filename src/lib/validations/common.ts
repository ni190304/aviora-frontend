import { z } from "zod";

export const req = (m = "This field is required") => z.string().trim().min(1, m);
export const optStr = () => z.string().trim().optional();
/** numeric text input: required positive number */
export const posNum = (m = "Enter a number greater than 0") =>
  z.string().trim().min(1, m).refine((v) => !Number.isNaN(Number(v)) && Number(v) > 0, m);
export const posInt = (m = "Enter a whole number greater than 0") =>
  z.string().trim().min(1, m).refine((v) => /^\d+$/.test(v) && Number(v) > 0, m);
export const nonNegNum = (m = "Must be 0 or more") =>
  z.string().trim().min(1, m).refine((v) => !Number.isNaN(Number(v)) && Number(v) >= 0, m);
export const optNonNeg = (m = "Must be 0 or more") =>
  z.string().trim().refine((v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= 0), m).optional();
export const optPosInt = (m = "Must be a whole number greater than 0") =>
  z.string().trim().refine((v) => v === "" || (/^\d+$/.test(v) && Number(v) > 0), m).optional();
export const idStr = (m = "Please choose an option") => z.string().min(1, m);
export const email = z.string().trim().min(1, "Email is required").email("Enter a valid email address");
/** Backend PassengerRequest: ^\+[0-9]{1,3}[0-9]{4,14}$ */
export const intlPhone = z.string().trim().min(1, "Phone number is required")
  .regex(/^\+[0-9]{1,3}[0-9]{4,14}$/, "Use international format, e.g. +919876543210");
export const optPhone = z.string().trim().refine((v) => v === "" || /^\+?[0-9 ()-]{6,20}$/.test(v), "Enter a valid phone number").optional();
