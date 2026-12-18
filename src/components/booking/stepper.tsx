import { Check } from "lucide-react";
import { cn } from "@/lib/utils/cn";
export function Stepper({ steps, current, onJump }: { steps: string[]; current: number; onJump?: (i: number) => void }) {
  return (
    <ol className="flex items-center gap-1 overflow-x-auto pb-1" aria-label="Booking progress">
      {steps.map((s, i) => {
        const done = i < current, active = i === current;
        return (
          <li key={s} className="flex flex-1 items-center gap-1 last:flex-none">
            <button type="button" disabled={!done} onClick={() => onJump?.(i)} aria-current={active ? "step" : undefined}
              className={cn("flex items-center gap-2 whitespace-nowrap rounded-full py-1 pl-1 pr-3 text-xs font-bold transition", active ? "bg-primary text-white" : done ? "bg-success/12 text-success hover:bg-success/20" : "text-muted-foreground")}>
              <span className={cn("grid size-6 place-items-center rounded-full text-[11px]", active ? "bg-white/20" : done ? "bg-success text-white" : "bg-muted")}>{done ? <Check className="size-3.5" strokeWidth={3} /> : i + 1}</span>
              <span className={cn(!active && "hidden sm:inline")}>{s}</span>
            </button>
            {i < steps.length - 1 && <span className={cn("h-px min-w-3 flex-1", done ? "bg-success/50" : "bg-border")} />}
          </li>
        );
      })}
    </ol>
  );
}
