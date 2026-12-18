import { post } from "./axios";
import type { PaymentDTO, PaymentInitiateRequest, PaymentInitiateResponse, PaymentVerifyRequest } from "@/types/api";

export const paymentsApi = {
  verify: (b: PaymentVerifyRequest) => post<PaymentDTO>("/api/payments/verify", b),
  /** Backend keys this map by PAYMENT id; we re-key by bookingId. */
  forBookings: async (bookingIds: number[]): Promise<Record<number, PaymentDTO>> => {
    if (!bookingIds.length) return {};
    const raw = await post<Record<string, PaymentDTO>>("/api/payments/batch/bookings", bookingIds);
    const out: Record<number, PaymentDTO> = {};
    for (const p of Object.values(raw ?? {})) {
      if (p.bookingId == null) continue;
      const prev = out[p.bookingId];
      if (!prev || (p.id ?? 0) > (prev.id ?? 0)) out[p.bookingId] = p; // keep latest attempt
    }
    return out;
  },
  initiate: (b: PaymentInitiateRequest) => post<PaymentInitiateResponse>("/api/payments/initiate", b),
};
