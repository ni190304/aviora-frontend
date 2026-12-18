import { SiteShell } from "@/components/layout/site-shell";
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell transparentHeader>{children}</SiteShell>;
}
