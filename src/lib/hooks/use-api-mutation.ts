"use client";
import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { toast } from "sonner";

/** Mutation + automatic cache invalidation + success toast. Errors are toasted globally (see providers.tsx). */
export function useApiMutation<TVars, TData>(
  fn: (v: TVars) => Promise<TData>,
  opts: { invalidate?: QueryKey[]; success?: string | ((d: TData, v: TVars) => string | undefined); errorTitle?: string; silent?: boolean; onSuccess?: (d: TData, v: TVars) => void } = {},
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    meta: { errorTitle: opts.errorTitle, silent: opts.silent },
    onSuccess: async (d, v) => {
      await Promise.all((opts.invalidate ?? []).map((k) => qc.invalidateQueries({ queryKey: k })));
      const msg = typeof opts.success === "function" ? opts.success(d, v) : opts.success;
      if (msg) toast.success(msg);
      opts.onSuccess?.(d, v);
    },
  });
}
