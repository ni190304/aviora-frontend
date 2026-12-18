"use client";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { flightsApi } from "@/lib/api/flights.api";
import { qk } from "./keys";
import type { FlightSearchParams } from "@/types/api";

export const useFlightSearch = (params: FlightSearchParams | null) =>
  useQuery({
    queryKey: qk.search(params),
    queryFn: () => flightsApi.search(params!, { skipAuthRedirect: false }),
    enabled: !!params,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
