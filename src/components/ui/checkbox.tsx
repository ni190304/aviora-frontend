"use client";
import * as React from "react";
import { Checkbox as C } from "radix-ui";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
export const Checkbox = ({ className, ...p }: React.ComponentProps<typeof C.Root>) => (
  <C.Root className={cn("flex size-5 shrink-0 items-center justify-center rounded-md border border-input bg-card transition data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-white disabled:opacity-50", className)} {...p}>
    <C.Indicator><Check className="size-3.5" strokeWidth={3} /></C.Indicator>
  </C.Root>
);
