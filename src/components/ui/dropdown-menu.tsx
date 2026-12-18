"use client";
import * as React from "react";
import { DropdownMenu as M } from "radix-ui";
import { cn } from "@/lib/utils/cn";
export const DropdownMenu = M.Root;
export const DropdownMenuTrigger = M.Trigger;
export const DropdownMenuContent = ({ className, sideOffset = 6, align = "end", ...p }: React.ComponentProps<typeof M.Content>) => (
  <M.Portal><M.Content sideOffset={sideOffset} align={align} className={cn("z-50 min-w-48 rounded-xl border bg-popover p-1.5 shadow-lift data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95", className)} {...p} /></M.Portal>
);
export const DropdownMenuItem = ({ className, destructive, ...p }: React.ComponentProps<typeof M.Item> & { destructive?: boolean }) => (
  <M.Item className={cn("flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm outline-none transition data-[highlighted]:bg-muted [&_svg]:size-4", destructive && "text-destructive data-[highlighted]:bg-destructive/10", className)} {...p} />
);
export const DropdownMenuLabel = ({ className, ...p }: React.ComponentProps<typeof M.Label>) => <M.Label className={cn("px-2.5 py-1.5 text-xs font-semibold text-muted-foreground", className)} {...p} />;
export const DropdownMenuSeparator = ({ className, ...p }: React.ComponentProps<typeof M.Separator>) => <M.Separator className={cn("my-1 h-px bg-border", className)} {...p} />;
