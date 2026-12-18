"use client";
import { Badge } from "@/components/ui/badge";
import { DataTable, type Column } from "@/components/tables/data-table";
import { PageHeader } from "@/components/common/page-header";
import { useAllUsers } from "@/lib/hooks/use-admin";
import { fmtInstant, humanize, initials } from "@/lib/utils/format";
import type { UserDTO } from "@/types/api";

export default function AdminUsersPage() {
  const q = useAllUsers();
  const cols: Column<UserDTO>[] = [
    { key: "n", header: "User", cell: (u) => <div className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-full bg-secondary text-xs font-bold text-primary">{initials(u.fullName)}</span><div><p className="font-bold">{u.fullName}</p><p className="text-xs text-muted-foreground">{u.email}</p></div></div> },
    { key: "r", header: "Role", cell: (u) => <Badge variant={u.role === "ROLE_SYSTEM_ADMIN" ? "destructive" : u.role === "ROLE_AIRLINE_OWNER" ? "info" : "neutral"}>{humanize(u.role.replace("ROLE_", ""))}</Badge> },
    { key: "p", header: "Phone", cell: (u) => u.phone || "—", hideOnMobile: true }, { key: "l", header: "Last sign-in", cell: (u) => <span className="text-xs">{u.lastLogin ? fmtInstant(u.lastLogin) : "—"}</span>, hideOnMobile: true },
  ];
  return (
    <>
      <PageHeader eyebrow="Administration" title="Users" description="All registered accounts (read-only)." />
      <DataTable columns={cols} rows={q.data} rowKey={(u) => u.id ?? u.email} loading={q.isLoading} error={q.error} onRetry={() => q.refetch()} searchable searchPlaceholder="Search name, email, role…" searchText={(u) => `${u.fullName} ${u.email} ${u.role}`} empty={{ title: "No users" }} />
    </>
  );
}
