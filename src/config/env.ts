export const env = {
  apiBaseUrl: (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000").replace(/\/+$/, ""),
  useProxy: (process.env.NEXT_PUBLIC_USE_PROXY ?? "true") !== "false",
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "Aviora",
  farePerPassenger: process.env.NEXT_PUBLIC_FARE_PER_PASSENGER === "true",
  airlineInitialStatus: (process.env.NEXT_PUBLIC_AIRLINE_INITIAL_STATUS === "ACTIVE" ? "ACTIVE" : "INACTIVE") as "ACTIVE" | "INACTIVE",
};
/** Base URL the browser actually calls. */
export const clientBaseUrl = env.useProxy ? "/gateway" : env.apiBaseUrl;
