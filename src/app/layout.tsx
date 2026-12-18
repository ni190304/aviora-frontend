import type { Metadata, Viewport } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { Providers } from "./providers";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
  description: "Search, compare and book flights, or manage your airline operations.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#071a3d" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh antialiased"><Providers>{children}</Providers></body>
    </html>
  );
}
