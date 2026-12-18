"use client";
import { SiteShell } from "@/components/layout/site-shell";
import { AuthGuard } from "@/components/layout/auth-guard";
export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell><AuthGuard roles={["ROLE_USER"]}>{children}</AuthGuard></SiteShell>;
}
