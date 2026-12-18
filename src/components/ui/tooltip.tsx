"use client";
import * as React from "react";
import { Tooltip as T } from "radix-ui";
export function Tip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <T.Provider delayDuration={200}>
      <T.Root>
        <T.Trigger asChild>{children}</T.Trigger>
        <T.Portal><T.Content sideOffset={6} className="z-50 rounded-md bg-navy px-2.5 py-1.5 text-xs font-medium text-white shadow-lift">{label}</T.Content></T.Portal>
      </T.Root>
    </T.Provider>
  );
}
