"use client";
import { BarChart3, Building2, Plane, CalendarRange, Layers, Armchair, Tag, Utensils, Briefcase, Ticket, PlaneTakeoff } from "lucide-react";
import { AuthGuard } from "@/components/layout/auth-guard";
import { DashboardShell, type NavItem } from "@/components/layout/dashboard-shell";
import { AirlineGate } from "@/components/layout/airline-gate";

const nav: NavItem[] = [
  { href: "/airline/dashboard", label: "Overview", icon: BarChart3 },
  { href: "/airline/profile", label: "Airline profile", icon: Building2 },
  { href: "/airline/aircraft", label: "Aircraft", icon: Plane, group: "Fleet" },
  { href: "/airline/seats", label: "Cabins & seats", icon: Armchair, group: "Fleet" },
  { href: "/airline/flights", label: "Flights", icon: PlaneTakeoff, group: "Operations" },
  { href: "/airline/schedules", label: "Schedules", icon: CalendarRange, group: "Operations" },
  { href: "/airline/flight-instances", label: "Flight instances", icon: Layers, group: "Operations" },
  { href: "/airline/pricing", label: "Fares & policies", icon: Tag, group: "Commercial" },
  { href: "/airline/meals", label: "Meals", icon: Utensils, group: "Commercial" },
  { href: "/airline/ancillaries", label: "Ancillaries", icon: Briefcase, group: "Commercial" },
  { href: "/airline/bookings", label: "Bookings", icon: Ticket, group: "Sales" },
];
export default function AirlineLayout({ children }: { children: React.ReactNode }) {
  return <AuthGuard roles={["ROLE_AIRLINE_OWNER"]}><DashboardShell nav={nav} title="Airline portal" homeHref="/airline/dashboard"><AirlineGate>{children}</AirlineGate></DashboardShell></AuthGuard>;
}
