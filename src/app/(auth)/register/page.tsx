"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field } from "@/components/forms/field";
import { AuthShell } from "@/components/layout/auth-shell";
import { registerSchema, type RegisterForm } from "@/lib/validations/auth";
import { useRegister } from "@/lib/hooks/use-auth";
import { roleHome } from "@/store/auth-store";
import { errorMessage } from "@/lib/api/errors";
import { cn } from "@/lib/utils/cn";
import { toast } from "sonner";

function RegisterInner() {
  const router = useRouter();
  const sp = useSearchParams();
  const reg = useRegister();
  const { register, control, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", phone: "", password: "", confirmPassword: "", role: sp.get("role") === "airline" ? "ROLE_AIRLINE_OWNER" : "ROLE_USER" },
  });
  const onSubmit = handleSubmit((v) =>
    reg.mutate({ fullName: v.fullName, email: v.email, phone: v.phone || undefined, password: v.password, role: v.role }, {
      onSuccess: (res) => { toast.success(res.title || "Welcome aboard!"); router.replace(roleHome(res.user.role)); },
    }));

  return (
    <AuthShell title="Create your account" subtitle="Join to book flights or to manage your airline.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <Controller control={control} name="role" render={({ field }) => (
          <div role="radiogroup" aria-label="Account type" className="grid grid-cols-2 gap-2">
            {([["ROLE_USER", "Traveller", "Book & manage trips", Plane], ["ROLE_AIRLINE_OWNER", "Airline operator", "Manage an airline", Building2]] as const).map(([v, t, d, Icon]) => (
              <button key={v} type="button" role="radio" aria-checked={field.value === v} onClick={() => field.onChange(v)}
                className={cn("rounded-xl border p-3 text-left transition", field.value === v ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:bg-muted")}>
                <Icon className={cn("mb-1.5 size-5", field.value === v ? "text-primary" : "text-muted-foreground")} /><p className="text-sm font-bold">{t}</p><p className="text-xs text-muted-foreground">{d}</p>
              </button>
            ))}
          </div>
        )} />
        <Field label="Full name" htmlFor="fullName" error={errors.fullName?.message}><Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} /></Field>
        <Field label="Email" htmlFor="email" error={errors.email?.message}><Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register("email")} /></Field>
        <Field label="Phone (optional)" htmlFor="phone" error={errors.phone?.message}><Input id="phone" type="tel" autoComplete="tel" placeholder="+919876543210" aria-invalid={!!errors.phone} {...register("phone")} /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters"><Input id="password" type="password" autoComplete="new-password" aria-invalid={!!errors.password} {...register("password")} /></Field>
          <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}><Input id="confirmPassword" type="password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} /></Field>
        </div>
        {reg.isError && <p role="alert" className="rounded-lg bg-destructive/8 px-3 py-2 text-sm font-medium text-destructive">{errorMessage(reg.error)}</p>}
        <Button type="submit" size="lg" className="w-full" loading={reg.isPending}>Create account</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link href="/login" className="font-semibold text-primary hover:underline">Sign in</Link></p>
    </AuthShell>
  );
}
export default function RegisterPage() { return <React.Suspense><RegisterInner /></React.Suspense>; }
