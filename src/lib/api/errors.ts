import { isAxiosError } from "axios";

export class ApiError extends Error {
  status: number;
  kind: "network" | "timeout" | "http";
  details: string[];
  constructor(message: string, status: number, kind: ApiError["kind"], details: string[] = []) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.kind = kind;
    this.details = details;
  }
}

const FALLBACK: Record<number, string> = {
  400: "Some of the information provided is invalid. Please review and try again.",
  401: "Your session has expired or you are not signed in.",
  403: "You don't have permission to do that.",
  404: "We couldn't find what you were looking for.",
  405: "That action isn't supported.",
  409: "This conflicts with existing data.",
  422: "Some of the information provided is invalid.",
  429: "Too many requests. Please slow down and try again.",
  500: "Something went wrong on our side. Please try again.",
  502: "The service is temporarily unavailable. Please try again shortly.",
  503: "The service is temporarily unavailable. Please try again shortly.",
  504: "The service took too long to respond. Please try again.",
};

/** Accept only short, human-readable server text; never stack traces or class names. */
function safeText(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  if (!t || t.length > 200) return null;
  if (/(exception|\bat [\w.$]+\(|\.java|com\.project|org\.springframework|sql|jdbc|stack)/i.test(t)) return null;
  if (/^(bad request|internal server error|not found|unauthorized|forbidden|conflict)$/i.test(t)) return null;
  return t;
}

export function normalizeError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  if (isAxiosError(err)) {
    if (!err.response) {
      if (err.code === "ECONNABORTED") return new ApiError("The request timed out. Please try again.", 0, "timeout");
      return new ApiError("Can't reach the server. Check your connection or that the backend is running.", 0, "network");
    }
    const { status, data } = err.response;
    const details: string[] = [];
    if (data && typeof data === "object") {
      const d = data as Record<string, unknown>;
      if (Array.isArray(d.errors)) {
        for (const e of d.errors) {
          const m = safeText((e as Record<string, unknown>)?.defaultMessage) ?? safeText(e);
          if (m) details.push(m);
        }
      }
      const m = safeText(d.message);
      if (m) return new ApiError(m, status, "http", details);
    }
    return new ApiError(details[0] ?? FALLBACK[status] ?? "Unexpected error. Please try again.", status, "http", details);
  }
  return new ApiError(err instanceof Error ? err.message : "Unexpected error.", 0, "http");
}

export const errorMessage = (e: unknown) => normalizeError(e).message;
