"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/field";
import { Notice } from "@/components/common/states";
import { AuthShell } from "@/components/layout/auth-shell";
import { loginSchema, type LoginForm } from "@/lib/validations/auth";
import { useLogin } from "@/lib/hooks/use-auth";
import { roleHome, useAuthStore } from "@/store/auth-store";
import { errorMessage } from "@/lib/api/errors";
import type { UserRole } from "@/types/enums";

/** Only allow redirects that make sense for the role that just signed in. */
function safeRedirect(path: string | null, role: UserRole) {
  if (!path || !path.startsWith("/") || path.startsWith("//")) return roleHome(role);
  if (role === "ROLE_SYSTEM_ADMIN" && !path.startsWith("/admin")) return roleHome(role);
  if (role === "ROLE_AIRLINE_OWNER" && !path.startsWith("/airline")) return roleHome(role);
  if (role === "ROLE_USER" && (path.startsWith("/admin") || path.startsWith("/airline"))) return "/";
  return path;
}

function LoginInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const login = useLogin();
  const [show, setShow] = React.useState(false);
  const { hydrated, token, user } = useAuthStore();
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  React.useEffect(() => { if (hydrated && token && user && !login.isPending && !login.isSuccess) router.replace(safeRedirect(sp.get("redirect"), user.role)); }, [hydrated, token, user, router, sp, login.isPending, login.isSuccess]);

  const onSubmit = handleSubmit((v) =>
    login.mutate(v, { onSuccess: (res) => router.replace(safeRedirect(sp.get("redirect"), res.user.role)) }));

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to search, book and manage your trips.">
      {sp.get("expired") && <Notice tone="warning" className="mb-4" title="Session expired">For your security you were signed out. Please sign in again.</Notice>}
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="email" error={errors.email?.message}>
          <div className="relative"><Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="pl-9" aria-invalid={!!errors.email} {...register("email")} /></div>
        </Field>
        <Field label="Password" htmlFor="password" error={errors.password?.message}>
          <div className="relative"><Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" className="px-9" aria-invalid={!!errors.password} {...register("password")} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground hover:bg-muted" aria-label={show ? "Hide password" : "Show password"}>{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
        </Field>
        {login.isError && <p role="alert" className="rounded-lg bg-destructive/8 px-3 py-2 text-sm font-medium text-destructive">{errorMessage(login.error)}</p>}
        <Button type="submit" size="lg" className="w-full" loading={login.isPending}>Sign in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">New here? <Link href="/register" className="font-semibold text-primary hover:underline">Create an account</Link></p>
    </AuthShell>
  );
}
export default function LoginPage() { return <React.Suspense><LoginInner /></React.Suspense>; }
