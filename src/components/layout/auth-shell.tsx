import * as React from "react";
import { Plane } from "lucide-react";
import { Logo } from "./logo";
import { site } from "@/config/site";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="hero-sky relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-end">
        <div className="absolute left-12 top-8"><Logo light /></div>
        <div className="cloud -left-10 top-20 h-56 w-[26rem] opacity-70" /><div className="cloud right-0 top-1/2 h-48 w-96 opacity-50" />
        <Plane className="absolute right-16 top-24 size-40 -rotate-45 text-white/10" />
        <div className="relative max-w-md">
          <h2 className="text-4xl font-extrabold leading-tight">Fly smarter with {site.name}.</h2>
          <p className="mt-3 text-white/75">One account for searching, booking and managing every journey — or running your airline.</p>
        </div>
      </aside>
      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <div className="mb-7"><h1 className="text-3xl font-extrabold tracking-tight">{title}</h1><p className="mt-1.5 text-muted-foreground">{subtitle}</p></div>
          {children}
        </div>
      </main>
    </div>
  );
}
