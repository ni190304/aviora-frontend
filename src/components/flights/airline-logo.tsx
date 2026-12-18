"use client";
import * as React from "react";
import { cn } from "@/lib/utils/cn";
import { initials } from "@/lib/utils/format";
export function AirlineLogo({ name, src, className }: { name?: string | null; src?: string | null; className?: string }) {
  const [bad, setBad] = React.useState(false);
  if (src && !bad) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={`${name ?? "Airline"} logo`} onError={() => setBad(true)} className={cn("size-11 rounded-lg border bg-white object-contain p-1", className)} />;
  }
  return <span aria-hidden className={cn("grid size-11 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-navy-2 to-primary text-sm font-extrabold text-white", className)}>{initials(name)}</span>;
}
