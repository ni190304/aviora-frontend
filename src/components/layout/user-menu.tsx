"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutDashboard, LogOut, Ticket, User } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useAuthStore, roleHome } from "@/store/auth-store";
import { initials } from "@/lib/utils/format";
import { useQueryClient } from "@tanstack/react-query";
import { humanize } from "@/lib/utils/format";

export function UserMenu({ light }: { light?: boolean }) {
  const router = useRouter();
  const qc = useQueryClient();
  const { user, clear } = useAuthStore();
  if (!user) return null;
  const logout = () => { clear(); qc.clear(); router.replace("/login"); };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={`flex items-center gap-2 rounded-full p-1 pr-3 outline-none transition ${light ? "hover:bg-white/10" : "hover:bg-muted"}`} aria-label="Account menu">
        <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-white">{initials(user.fullName)}</span>
        <span className={`hidden text-sm font-semibold sm:block ${light ? "text-white" : ""}`}>{user.fullName.split(" ")[0]}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>{user.email}<span className="block font-normal">{humanize(user.role.replace("ROLE_", ""))}</span></DropdownMenuLabel>
        <DropdownMenuSeparator />
        {user.role === "ROLE_USER" ? (
          <>
            <DropdownMenuItem asChild><Link href="/bookings"><Ticket /> My bookings</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/profile"><User /> Profile</Link></DropdownMenuItem>
          </>
        ) : (
          <DropdownMenuItem asChild><Link href={roleHome(user.role)}><LayoutDashboard /> Open dashboard</Link></DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem destructive onSelect={logout}><LogOut /> Sign out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
