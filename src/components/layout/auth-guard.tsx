"use client";
import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore, roleHome } from "@/store/auth-store";
import type { UserRole } from "@/types/enums";
import { isTokenExpired } from "@/lib/auth/jwt";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Client-side route protection (UX only – the backend remains the source of truth).
 * - not signed in → /login?redirect=…
 * - signed in with the wrong role → that role's home
 */
export function AuthGuard({ roles, children }: { roles: UserRole[]; children: React.ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const { hydrated, token, user } = useAuthStore();
  const valid = !!token && !isTokenExpired(token) && !!user;
  const allowed = valid && roles.includes(user!.role);

  React.useEffect(() => {
    if (!hydrated) return;
    if (!valid) router.replace(`/login?redirect=${encodeURIComponent(path)}`);
    else if (!allowed) router.replace(roleHome(user!.role));
  }, [hydrated, valid, allowed, path, router, user]);

  if (!hydrated || !allowed) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-8" aria-busy="true" aria-label="Checking your session">
        <Skeleton className="h-10 w-64" /><Skeleton className="h-40 w-full" /><Skeleton className="h-40 w-full" />
      </div>
    );
  }
  return <>{children}</>;
}
