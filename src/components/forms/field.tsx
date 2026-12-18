import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils/cn";

/** Label + control + hint/error wrapper used by every form. */
export function Field({ label, htmlFor, error, hint, required, className, children }: {
  label?: string; htmlFor?: string; error?: string; hint?: string; required?: boolean; className?: string; children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && <Label htmlFor={htmlFor}>{label}{required && <span className="ml-0.5 text-destructive" aria-hidden>*</span>}</Label>}
      {children}
      {error ? <p role="alert" className="text-xs font-medium text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}
export const FormGrid = ({ className, ...p }: React.ComponentProps<"div">) => <div className={cn("grid gap-4 sm:grid-cols-2", className)} {...p} />;
export const SectionTitle = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <h4 className={cn("border-b pb-1.5 pt-2 text-xs font-bold uppercase tracking-wider text-muted-foreground", className)}>{children}</h4>
);
