import type { NextConfig } from "next";

/**
 * The API Gateway (Spring Cloud Gateway, port 5000) has no CORS configuration, so a browser cannot call it
 * cross-origin. In "proxy mode" (default) the browser calls /gateway/* on THIS origin and Next forwards the
 * request - headers, body and all - to the gateway. All traffic still goes through the gateway.
 * Set NEXT_PUBLIC_USE_PROXY=false once the gateway allows this origin via CORS.
 */
const GATEWAY = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    return [{ source: "/gateway/:path*", destination: `${GATEWAY}/:path*` }];
  },
};

export default nextConfig;
