import Link from "next/link";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center px-6 text-center">
      <div className="space-y-4">
        <p className="text-sm font-bold uppercase tracking-widest text-primary">404</p>
        <h1 className="text-3xl font-bold">This flight path doesn&apos;t exist</h1>
        <p className="text-muted-foreground">The page you&apos;re looking for has moved or never existed.</p>
        <Button asChild><Link href="/">Back to home</Link></Button>
      </div>
    </main>
  );
}
