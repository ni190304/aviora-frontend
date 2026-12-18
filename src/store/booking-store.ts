"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CabinClassType } from "@/types/enums";
import type { PassengerForm } from "@/lib/validations/booking";

export interface BookingDraft {
  instanceId?: number;
  cabin?: CabinClassType;
  paxCount: number;
  step: number;
  fareId?: number;
  passengers: PassengerForm[];
  contactEmail: string;
  contactPhone: string;
  /** passenger index → seat-instance id */
  seatByPax: Record<number, number>;
  /** seat-instance id → display label (e.g. "12A") */
  seatLabel: Record<number, string>;
  mealIds: number[];
  ancillaryIds: number[];
}
interface Store extends BookingDraft {
  start: (instanceId: number, cabin: CabinClassType, pax: number) => void;
  patch: (p: Partial<BookingDraft>) => void;
  reset: () => void;
}
const empty: BookingDraft = { paxCount: 1, step: 0, passengers: [], contactEmail: "", contactPhone: "", seatByPax: {}, seatLabel: {}, mealIds: [], ancillaryIds: [] };

export const useBookingStore = create<Store>()(
  persist(
    (set, get) => ({
      ...empty,
      start: (instanceId, cabin, pax) => {
        const s = get();
        // keep progress only when resuming the very same selection
        if (s.instanceId === instanceId && s.cabin === cabin && s.paxCount === pax) return;
        set({ ...empty, instanceId, cabin, paxCount: pax });
      },
      patch: (p) => set(p),
      reset: () => set({ ...empty }),
    }),
    { name: "aviora-booking-draft", storage: createJSONStorage(() => sessionStorage) },
  ),
);

/** Remember the last payment link we created so a user who comes back can be told what happened. */
export interface PendingCheckout { paymentId: number; transactionId: string; amount: number; instanceId?: number; createdAt: number; checkoutUrl: string }
const KEY = "aviora-pending-checkout";
export const pendingCheckout = {
  get: (): PendingCheckout | null => { try { return JSON.parse(sessionStorage.getItem(KEY) ?? "null"); } catch { return null; } },
  set: (v: PendingCheckout) => sessionStorage.setItem(KEY, JSON.stringify(v)),
  clear: () => sessionStorage.removeItem(KEY),
};
