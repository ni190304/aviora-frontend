export interface JwtPayload { email?: string; authorities?: string; userId?: number; exp?: number; iat?: number }

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=");
    const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch { return null; }
}
export const tokenExpiryMs = (token: string) => { const p = decodeJwt(token); return p?.exp ? p.exp * 1000 : null; };
export const isTokenExpired = (token: string, skewMs = 5000) => { const e = tokenExpiryMs(token); return e !== null && e - skewMs <= Date.now(); };
