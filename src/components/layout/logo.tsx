import Link from "next/link";
import { Plane } from "lucide-react";
import { site } from "@/config/site";
import { cn } from "@/lib/utils/cn";
export function Logo({ className, light, href = "/" }: { className?: string; light?: boolean; href?: string }) {
  return (
    <Link href={href} className={cn("inline-flex items-center gap-2 font-extrabold tracking-tight", light ? "text-white" : "text-navy", className)} aria-label={`${site.name} home`}>
      <span className="grid size-8 place-items-center rounded-lg bg-gradient-to-br from-primary to-sky text-white shadow-soft"><Plane className="size-4 -rotate-45" /></span>
      <span className="text-lg">{site.name}</span>
    </Link>
  );
}
