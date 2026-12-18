"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserDTO } from "@/types/api";
import type { UserRole } from "@/types/enums";
import { isTokenExpired } from "@/lib/auth/jwt";

interface AuthState {
  token: string | null;
  user: UserDTO | null;
  hydrated: boolean;
  setSession: (token: string, user: UserDTO) => void;
  clear: () => void;
  isAuthenticated: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      hydrated: false,
      setSession: (token, user) => set({ token, user: { ...user, password: undefined } }),
      clear: () => set({ token: null, user: null }),
      isAuthenticated: () => { const t = get().token; return !!t && !isTokenExpired(t); },
    }),
    {
      name: "aviora-auth",
      partialize: (s) => ({ token: s.token, user: s.user }),
      // NOTE: do NOT touch `useAuthStore` in here - with synchronous storage this runs while the store is still being created.
      // `hydrated` is flipped from a client effect in <Providers/> (also avoids SSR hydration mismatches).
      onRehydrateStorage: () => (state) => {
        if (state?.token && isTokenExpired(state.token)) { state.token = null; state.user = null; }
      },
    },
  ),
);

export const roleHome = (role?: UserRole | null) =>
  role === "ROLE_SYSTEM_ADMIN" ? "/admin/dashboard" : role === "ROLE_AIRLINE_OWNER" ? "/airline/dashboard" : "/";
