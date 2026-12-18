"use client";
import * as React from "react";
import { Switch as S } from "radix-ui";
import { cn } from "@/lib/utils/cn";
export const Switch = ({ className, ...p }: React.ComponentProps<typeof S.Root>) => (
  <S.Root className={cn("peer inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent bg-input transition-colors data-[state=checked]:bg-primary disabled:opacity-50", className)} {...p}>
    <S.Thumb className="pointer-events-none block size-5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-5" />
  </S.Root>
);
