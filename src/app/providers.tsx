"use client";
import * as React from "react";
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster, toast } from "sonner";
import { normalizeError } from "@/lib/api/errors";
import { useAuthStore } from "@/store/auth-store";
import { tokenExpiryMs } from "@/lib/auth/jwt";

declare module "@tanstack/react-query" {
  interface Register { mutationMeta: { silent?: boolean; errorTitle?: string } }
}

function makeClient() {
  return new QueryClient({
    queryCache: new QueryCache(),
    mutationCache: new MutationCache({
      // Global API error handling: every failed mutation surfaces a clean toast unless it opts out.
      onError: (error, _v, _c, mutation) => {
        if (mutation.meta?.silent) return;
        const e = normalizeError(error);
        if (e.status === 401 && !useAuthStore.getState().token) return;
        toast.error(mutation.meta?.errorTitle ?? "Action failed", { description: e.message });
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60_000, refetchOnWindowFocus: false,
        retry: (count, err) => { const e = normalizeError(err); return count < 1 && (e.kind === "network" || e.status >= 502); },
      },
      mutations: { retry: false },
    },
  });
}

/** Signs the user out the moment their 24h JWT expires (backend has no refresh endpoint). */
function SessionWatcher() {
  const token = useAuthStore((s) => s.token);
  React.useEffect(() => {
    if (!token) return;
    const exp = tokenExpiryMs(token);
    if (!exp) return;
    const ms = Math.max(exp - Date.now(), 0);
    if (ms > 2 ** 31 - 1) return;
    const t = setTimeout(() => {
      useAuthStore.getState().clear();
      toast.warning("Your session has expired", { description: "Please sign in again." });
      window.location.assign("/login?expired=1&redirect=" + encodeURIComponent(window.location.pathname));
    }, ms);
    return () => clearTimeout(t);
  }, [token]);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(makeClient);
  React.useEffect(() => {
    const done = () => useAuthStore.setState({ hydrated: true });
    if (useAuthStore.persist.hasHydrated()) done(); else return useAuthStore.persist.onFinishHydration(done);
  }, []);
  return (
    <QueryClientProvider client={client}>
      {children}
      <SessionWatcher />
      <Toaster position="top-right" richColors closeButton toastOptions={{ classNames: { toast: "font-sans" } }} />
    </QueryClientProvider>
  );
}
