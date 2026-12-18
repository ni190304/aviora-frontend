import axios, { type AxiosRequestConfig } from "axios";
import { clientBaseUrl } from "@/config/env";
import { useAuthStore } from "@/store/auth-store";
import { normalizeError } from "./errors";

declare module "axios" {
  interface AxiosRequestConfig {
    /** Don't treat a 401 as "session expired" (used for login & anonymous probes). */
    skipAuthRedirect?: boolean;
  }
}

export const api = axios.create({
  baseURL: clientBaseUrl,
  timeout: 30_000,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  // airlines=1&airlines=2 (Spring binds repeated keys to List<Long>)
  paramsSerializer: { indexes: null },
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) config.headers.set("Authorization", `Bearer ${token}`);
  return config;
});

let redirecting = false;
api.interceptors.response.use(
  (r) => r,
  (error) => {
    const status = error?.response?.status;
    const { token, clear } = useAuthStore.getState();
    if (status === 401 && token && !error.config?.skipAuthRedirect) {
      clear();
      if (typeof window !== "undefined" && !redirecting) {
        redirecting = true;
        const next = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.assign(`/login?expired=1&redirect=${next}`);
      }
    }
    return Promise.reject(normalizeError(error));
  },
);

export async function get<T>(url: string, config?: AxiosRequestConfig) { return (await api.get<T>(url, config)).data; }
export async function post<T>(url: string, body?: unknown, config?: AxiosRequestConfig) { return (await api.post<T>(url, body, config)).data; }
export async function put<T>(url: string, body?: unknown, config?: AxiosRequestConfig) { return (await api.put<T>(url, body, config)).data; }
export async function patch<T>(url: string, body?: unknown, config?: AxiosRequestConfig) { return (await api.patch<T>(url, body, config)).data; }
export async function del<T = void>(url: string, config?: AxiosRequestConfig) { return (await api.delete<T>(url, config)).data; }
