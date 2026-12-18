"use client";
import * as React from "react";
import { CalendarDays } from "lucide-react";
import { fieldBase } from "@/components/ui/input";
import { cn } from "@/lib/utils/cn";

/** Native, accessible date picker (yyyy-MM-dd). Works with the OS calendar on every device. */
export const DatePicker = React.forwardRef<HTMLInputElement, Omit<React.ComponentProps<"input">, "type">>(({ className, ...p }, ref) => (
  <div className="relative">
    <input ref={ref} type="date" className={cn(fieldBase, "h-10 pr-9 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:cursor-pointer", className)} {...p} />
    <CalendarDays className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
  </div>
));
DatePicker.displayName = "DatePicker";
