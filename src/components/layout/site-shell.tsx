"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Plane, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";
import { useAuthStore, roleHome } from "@/store/auth-store";
import { site } from "@/config/site";
import { cn } from "@/lib/utils/cn";

export function SiteHeader({ transparent }: { transparent?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const path = usePathname();
  const { user, hydrated } = useAuthStore();
  React.useEffect(() => { const f = () => setScrolled(window.scrollY > 12); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  React.useEffect(() => setOpen(false), [path]);
  const solid = !transparent || scrolled || open;
  const links = [{ href: "/", label: "Home" }, ...(user?.role === "ROLE_USER" ? [{ href: "/bookings", label: "My bookings" }] : [])];
  return (
    <header className={cn("fixed inset-x-0 top-0 z-40 transition-all", solid ? "glass border-b shadow-soft" : "bg-transparent")}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo light={!solid} />
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className={cn("rounded-lg px-3 py-2 text-sm font-semibold transition", solid ? "text-foreground/80 hover:bg-muted" : "text-white/85 hover:bg-white/10", path === l.href && "text-primary")}>{l.label}</Link>
            ))}
          </nav>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          {!hydrated ? null : user ? (
            <>
              {user.role !== "ROLE_USER" && <Button asChild size="sm" variant={solid ? "default" : "glass"}><Link href={roleHome(user.role)}>Dashboard</Link></Button>}
              <UserMenu light={!solid} />
            </>
          ) : (
            <>
              <Button asChild variant={solid ? "ghost" : "glass"} size="sm"><Link href="/login">Sign in</Link></Button>
              <Button asChild variant="accent" size="sm"><Link href="/register">Create account</Link></Button>
            </>
          )}
        </div>
        <button className={cn("rounded-lg p-2 md:hidden", solid ? "hover:bg-muted" : "text-white hover:bg-white/10")} onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="space-y-1 border-t bg-card px-4 pb-4 pt-2 md:hidden">
          {links.map((l) => <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-muted">{l.label}</Link>)}
          {hydrated && (user ? (
            <>
              {user.role === "ROLE_USER" && <Link href="/profile" className="block rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-muted">Profile</Link>}
              {user.role !== "ROLE_USER" && <Link href={roleHome(user.role)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-muted">Dashboard</Link>}
              <div className="pt-2"><UserMenu /></div>
            </>
          ) : (
            <div className="flex gap-2 pt-2"><Button asChild variant="outline" className="flex-1"><Link href="/login">Sign in</Link></Button><Button asChild variant="accent" className="flex-1"><Link href="/register">Register</Link></Button></div>
          ))}
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  const cols = [
    { title: "Travel", links: [{ href: "/", label: "Search flights" }, { href: "/bookings", label: "My bookings" }, { href: "/profile", label: "Profile" }] },
    { title: "Account", links: [{ href: "/login", label: "Sign in" }, { href: "/register", label: "Create account" }] },
    { title: "Airlines", links: [{ href: "/register?role=airline", label: "Register your airline" }, { href: "/login", label: "Operator sign in" }] },
  ];
  return (
    <footer className="mt-auto bg-navy text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Logo light />
          <p className="max-w-xs text-sm text-white/60">A modern way to search, compare and book flights — and for airlines to run their operations.</p>
        </div>
        {cols.map((c) => (
          <nav key={c.title} aria-label={c.title} className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">{c.title}</p>
            <ul className="space-y-2 text-sm">{c.links.map((l) => <li key={l.label}><Link href={l.href} className="transition hover:text-white">{l.label}</Link></li>)}</ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50"><Plane className="mr-1 inline size-3 -rotate-45" />© {new Date().getFullYear()} {site.name}. All rights reserved.</div>
    </footer>
  );
}

export function SiteShell({ children, transparentHeader }: { children: React.ReactNode; transparentHeader?: boolean }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader transparent={transparentHeader} />
      <main className={cn("flex-1", !transparentHeader && "pt-16")}>{children}</main>
      <SiteFooter />
    </div>
  );
}
