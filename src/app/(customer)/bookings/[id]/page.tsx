"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/common/states";
import { BookingDetails } from "@/components/booking/booking-details";
import { useBookingDetail } from "@/lib/hooks/use-my-bookings";

export default function BookingDetailPage() {
  const id = Number(useParams<{ id: string }>().id);
  const { booking, instance, payment } = useBookingDetail(Number.isFinite(id) ? id : undefined);
  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-10 sm:px-6">
      <Button asChild variant="ghost" size="sm"><Link href="/bookings"><ArrowLeft /> All bookings</Link></Button>
      {booking.isLoading ? <><Skeleton className="h-44" /><Skeleton className="h-56" /></> : booking.isError ? <ErrorState error={booking.error} onRetry={() => booking.refetch()} title="We couldn't load this booking" />
        : booking.data && <BookingDetails booking={booking.data} instance={instance.data} instanceLoading={instance.isLoading} payment={payment.data} />}
    </div>
  );
}
