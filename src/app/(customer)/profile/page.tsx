"use client";
import { LogOut, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/lib/api/users.api";
import { qk } from "@/lib/hooks/keys";
import { useLogout } from "@/lib/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState, Notice } from "@/components/common/states";
import { PageHeader } from "@/components/common/page-header";
import { fmtInstant, humanize, initials } from "@/lib/utils/format";

export default function ProfilePage() {
  const q = useQuery({ queryKey: qk.profile, queryFn: usersApi.profile });
  const logout = useLogout();
  const u = q.data;
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <PageHeader eyebrow="Account" title="Your profile" />
      {q.isLoading ? <Skeleton className="h-64 rounded-xl" /> : q.isError ? <ErrorState error={q.error} onRetry={() => q.refetch()} /> : u && (
        <div className="space-y-5">
          <Card><CardContent className="flex flex-col items-center gap-5 p-6 sm:flex-row">
            <span className="grid size-20 shrink-0 place-items-center rounded-full bg-gradient-to-br from-primary to-sky text-2xl font-extrabold text-white">{initials(u.fullName)}</span>
            <div className="text-center sm:text-left"><h2 className="text-2xl font-bold">{u.fullName}</h2><p className="text-sm text-muted-foreground">{humanize(u.role.replace("ROLE_", ""))}</p></div>
          </CardContent></Card>
          <Card><CardHeader className="pb-2"><CardTitle>Account details</CardTitle></CardHeader><CardContent>
            <dl className="divide-y text-sm">
              {[[UserRound, "Full name", u.fullName], [Mail, "Email", u.email], [Phone, "Phone", u.phone || "Not provided"], [ShieldCheck, "Role", humanize(u.role.replace("ROLE_", ""))], [UserRound, "Last sign-in", u.lastLogin ? fmtInstant(u.lastLogin) : "—"]].map(([I, l, v]) => {
                const Icon = I as typeof Mail; return <div key={l as string} className="flex items-center justify-between gap-4 py-3"><dt className="flex items-center gap-2 text-muted-foreground"><Icon className="size-4" />{l as string}</dt><dd className="font-semibold">{v as string}</dd></div>;
              })}
            </dl></CardContent></Card>
          <Notice title="Editing your profile">Profile editing isn&apos;t available yet — the platform doesn&apos;t expose an update endpoint for user details.</Notice>
          <Button variant="outline" onClick={logout}><LogOut /> Sign out</Button>
        </div>
      )}
    </div>
  );
}
