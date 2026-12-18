"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api/auth.api";
import { useAuthStore, roleHome } from "@/store/auth-store";
import type { LoginRequest, UserDTO } from "@/types/api";
import { ApiError } from "@/lib/api/errors";

/** Login failures from the backend are bare 500s (wrong password / unknown email) – map them to something meaningful. */
function loginError(e: unknown): never {
  const err = e as ApiError;
  if (err.status === 500 || err.status === 400 || err.status === 401 || err.status === 404)
    throw new ApiError("Incorrect email or password.", err.status, "http");
  throw err;
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    meta: { silent: true },
    mutationFn: (b: LoginRequest) => authApi.login(b).catch(loginError),
    onSuccess: (res) => setSession(res.jwt, res.user),
  });
}

export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  return useMutation({
    meta: { silent: true },
    mutationFn: async (b: Pick<UserDTO, "email" | "password" | "fullName" | "phone" | "role">) => {
      try { await authApi.signup(b); } catch (e) {
        const err = e as ApiError;
        if (err.status === 500 || err.status === 400 || err.status === 409)
          throw new ApiError("We couldn't create your account. This email may already be registered.", err.status, "http");
        throw err;
      }
      // Backend bug: the signup JWT carries no roles. Sign in right away to get a proper token.
      return authApi.login({ email: b.email, password: b.password! });
    },
    onSuccess: (res) => setSession(res.jwt, res.user),
  });
}

export function useLogout() {
  const clear = useAuthStore((s) => s.clear);
  const qc = useQueryClient();
  const router = useRouter();
  return () => { clear(); qc.clear(); router.replace("/login"); };
}
export { roleHome };
