import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { humanize } from "@/lib/utils/format";

const MAP: Record<string, BadgeVariant> = {
  ACTIVE: "success", CONFIRMED: "success", SUCCESS: "success", SCHEDULED: "info", BOOKED: "success", AVAILABLE: "success", ARRIVED: "success", LANDED: "success", COMPLETED: "neutral",
  PENDING: "warning", PROCESSING: "warning", DELAYED: "warning", BOARDING: "info", IN_AIR: "info", DEPARTED: "info", INACTIVE: "warning", MAINTAINENCE: "warning",
  CANCELLED: "destructive", FAILED: "destructive", BANNED: "destructive", RETIRED: "neutral", REFUNDED: "info", DIVERTED: "warning", EXPIRED: "neutral", USED: "neutral",
  BLOCKED: "destructive", OCCUPIED: "neutral",
};
export function StatusBadge({ status, label }: { status?: string | null; label?: string }) {
  if (!status) return <Badge variant="neutral">—</Badge>;
  return <Badge variant={MAP[status] ?? "neutral"}>{label ?? humanize(status)}</Badge>;
}
