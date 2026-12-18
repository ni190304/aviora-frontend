import { z } from "zod";
import { email, optPhone, req } from "./common";

export const loginSchema = z.object({ email, password: req("Password is required") });
export type LoginForm = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  fullName: req("Full name is required").min(2, "Enter your full name"),
  email,
  phone: optPhone,
  password: z.string().min(8, "Use at least 8 characters"),
  confirmPassword: z.string().min(1, "Confirm your password"),
  role: z.enum(["ROLE_USER", "ROLE_AIRLINE_OWNER"]),
}).refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });
export type RegisterForm = z.infer<typeof registerSchema>;
