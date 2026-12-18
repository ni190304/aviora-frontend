"use client";
import * as React from "react";
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/** Standard modal wrapper for create/edit forms (RHF `onSubmit` is passed in). */
export function FormDialog({ open, onOpenChange, title, description, onSubmit, submitting, submitLabel = "Save", size = "md", children }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; onSubmit: (e: React.FormEvent) => void; submitting?: boolean;
  submitLabel?: string; size?: "sm" | "md" | "lg" | "xl"; children: React.ReactNode;
}) {
  return (
    <Dialog open={open} onOpenChange={(o) => !submitting && onOpenChange(o)}>
      <DialogContent size={size}>
        <DialogHeader><DialogTitle>{title}</DialogTitle>{description && <DialogDescription>{description}</DialogDescription>}</DialogHeader>
        <form onSubmit={onSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
          <DialogBody className="space-y-4">{children}</DialogBody>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>Cancel</Button>
            <Button type="submit" loading={submitting}>{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
