"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";
import { cn } from "@/lib/utils/cn";

export interface NavItem { href: string; label: string; icon: React.ComponentType<{ className?: string }>; group?: string }

export function DashboardShell({ nav, title, homeHref, children }: { nav: NavItem[]; title: string; homeHref: string; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => setOpen(false), [path]);
  const groups = nav.reduce<Record<string, NavItem[]>>((a, i) => { (a[i.group ?? ""] ||= []).push(i); return a; }, {});

  const Sidebar = (
    <div className="flex h-full flex-col bg-navy text-white/80">
      <div className="flex h-16 shrink-0 items-center justify-between px-5"><Logo light href={homeHref} /></div>
      <p className="px-5 pb-2 text-[11px] font-bold uppercase tracking-widest text-white/40">{title}</p>
      <nav className="flex-1 space-y-4 overflow-y-auto px-3 pb-6" aria-label={title}>
        {Object.entries(groups).map(([g, items]) => (
          <div key={g} className="space-y-1">
            {g && <p className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-white/35">{g}</p>}
            {items.map((i) => {
              const active = path === i.href || path.startsWith(i.href + "/");
              return (
                <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined}
                  className={cn("flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition", active ? "bg-primary text-white shadow-soft" : "hover:bg-white/8 hover:text-white")}>
                  <i.icon className="size-[18px]" />{i.label}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh lg:block">{Sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-navy/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 shadow-lift">{Sidebar}</div>
        </div>
      )}
      <div className="min-w-0">
        <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 sm:px-6">
          <button className="rounded-lg p-2 hover:bg-muted lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
          <span className="hidden text-sm font-semibold text-muted-foreground lg:block">{title}</span>
          <UserMenu />
        </header>
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
