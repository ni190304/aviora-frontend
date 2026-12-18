/** Treat Spring's empty-body 200 (returns "" ) as null. */
export const orNull = <T,>(v: T | "" | undefined): T | null => (v === "" || v == null ? null : v);
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Some backend PUT endpoints silently don't apply changes (see docs/BACKEND_GAPS.md B2/B3).
 * Compare what we sent with what came back and return the keys that differ.
 */
export function unappliedKeys<T extends object>(sent: Partial<Record<string, unknown>>, got: T, keys: string[]): string[] {
  const g = got as Record<string, unknown>;
  return keys.filter((k) => {
    const a = sent[k], b = g[k];
    if (a === undefined || a === null || a === "") return false;
    if (b === undefined) return false; // not echoed back, can't judge
    return String(a) !== String(b);
  });
}
export const num = (v: unknown) => (v === "" || v == null || Number.isNaN(Number(v)) ? undefined : Number(v));
export const compact = <T extends Record<string, unknown>>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "" && v !== null && !Number.isNaN(v))) as Partial<T>;
