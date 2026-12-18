import * as React from "react";
import { Label as L } from "radix-ui";
import { cn } from "@/lib/utils/cn";
export function Label({ className, ...p }: React.ComponentProps<typeof L.Root>) {
  return <L.Root className={cn("text-sm font-medium leading-none", className)} {...p} />;
}
