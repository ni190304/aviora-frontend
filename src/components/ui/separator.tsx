import { cn } from "@/lib/utils/cn";
export const Separator = ({ className, vertical, ...p }: React.ComponentProps<"div"> & { vertical?: boolean }) => (
  <div role="separator" className={cn("shrink-0 bg-border", vertical ? "h-full w-px" : "h-px w-full", className)} {...p} />
);
