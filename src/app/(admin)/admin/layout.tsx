"use client";
import { Building2, Globe2, LayoutDashboard, MapPin, Users } from "lucide-react";
import { AuthGuard } from "@/components/layout/auth-guard";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";

const nav: NavItem[] = [
  { href: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/airlines", label: "Airlines", icon: Building2, group: "Administration" },
  { href: "/admin/users", label: "Users", icon: Users, group: "Administration" },
  { href: "/admin/cities", label: "Cities", icon: Globe2, group: "Locations" },
  { href: "/admin/airports", label: "Airports", icon: MapPin, group: "Locations" },
];
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard roles={["ROLE_SYSTEM_ADMIN"]}><DashboardShell nav={nav} title="Administration" homeHref="/admin/dashboard">{children}</DashboardShell></AuthGuard>;
}

