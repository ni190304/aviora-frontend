"use client";
import * as React from "react";
import { Popover as P } from "radix-ui";
import { cn } from "@/lib/utils/cn";
export const Popover = P.Root;
export const PopoverTrigger = P.Trigger;
export const PopoverAnchor = P.Anchor;
export const PopoverContent = ({ className, align = "start", sideOffset = 6, ...p }: React.ComponentProps<typeof P.Content>) => (
  <P.Portal>
    <P.Content align={align} sideOffset={sideOffset} className={cn("z-50 w-72 rounded-xl border bg-popover p-2 shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95", className)} {...p} />
  </P.Portal>
);
