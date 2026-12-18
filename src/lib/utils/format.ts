import { format, isValid, parseISO, differenceInMinutes } from "date-fns";
import { site } from "@/config/site";

export const money = (n?: number | null, opts: { decimals?: number } = {}) =>
  n == null || Number.isNaN(n)
    ? "—"
    : new Intl.NumberFormat(site.locale, {
        style: "currency", currency: site.currency,
        minimumFractionDigits: opts.decimals ?? 0, maximumFractionDigits: opts.decimals ?? 0,
      }).format(n);

/** Backend sends LocalDateTime without zone ("2026-12-05T10:30:00"); show it as written. */
export const parseLocal = (s?: string | null) => { if (!s) return null; const d = parseISO(s); return isValid(d) ? d : null; };
export const fmtDate = (s?: string | null, f = "EEE, d MMM yyyy") => { const d = parseLocal(s); return d ? format(d, f) : "—"; };
export const fmtTime = (s?: string | null) => { const d = parseLocal(s); return d ? format(d, "HH:mm") : "—"; };
export const fmtDateTime = (s?: string | null) => { const d = parseLocal(s); return d ? format(d, "d MMM yyyy, HH:mm") : "—"; };
export const fmtInstant = (s?: string | null) => { if (!s) return "—"; const d = new Date(s); return isNaN(+d) ? "—" : format(d, "d MMM yyyy, HH:mm"); };
export const durationLabel = (a?: string | null, b?: string | null) => {
  const x = parseLocal(a), y = parseLocal(b); if (!x || !y) return "—";
  const m = differenceInMinutes(y, x); return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
};
export const todayISO = () => format(new Date(), "yyyy-MM-dd");
export const toDateTimeLocal = (s?: string | null) => (s ? s.slice(0, 16) : "");
/** `<input type=datetime-local>` → backend LocalDateTime */
export const fromDateTimeLocal = (v: string) => (v.length === 16 ? `${v}:00` : v);
export const humanize = (s?: string | null) =>
  s ? s.toLowerCase().replace(/_/g, " ").replace(/^\w|\s\w/g, (c) => c.toUpperCase()) : "—";
export const initials = (name?: string | null) =>
  (name ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("") || "?";

/** LocalTime "HH:mm:ss" → "HH:mm" (and back) for <input type="time">. */
export const fmtLocalTime = (t?: string | null) => (t ? t.slice(0, 5) : "—");
export const toLocalTime = (v: string) => (v.length === 5 ? `${v}:00` : v);
