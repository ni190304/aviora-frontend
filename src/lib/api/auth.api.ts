import { post } from "./axios";
import type { AuthResponse, LoginRequest, UserDTO } from "@/types/api";

export const authApi = {
  login: (body: LoginRequest) => post<AuthResponse>("/auth/login", body, { skipAuthRedirect: true }),
  signup: (body: Pick<UserDTO, "email" | "password" | "fullName" | "phone" | "role">) =>
    post<AuthResponse>("/auth/signup", body, { skipAuthRedirect: true }),
};
