import { cn } from "@/lib/utils/cn";
export const Skeleton = ({ className, ...p }: React.ComponentProps<"div">) => <div className={cn("skeleton rounded-md", className)} {...p} />;
