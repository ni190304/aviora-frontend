"use client";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { airlinesApi } from "@/lib/api/airlines.api";
import { usersApi } from "@/lib/api/users.api";
import { useApiMutation } from "./use-api-mutation";
import { qk } from "./keys";

export const useAdminAirlines = (p: { page: number; size: number }) =>
  useQuery({ queryKey: qk.airlines(p), queryFn: () => airlinesApi.list({ ...p, sort: "id,desc" }), placeholderData: keepPreviousData });
export const useAirlineById = (id?: number) => useQuery({ queryKey: ["airline", id], queryFn: () => airlinesApi.byId(id!), enabled: !!id });
export const useAirlineStatusMutations = () => {
  const inv = [["airlines"], ["airline"]];
  return {
    approve: useApiMutation((id: number) => airlinesApi.approve(id), { invalidate: inv, success: "Airline approved", errorTitle: "Couldn't approve airline" }),
    suspend: useApiMutation((id: number) => airlinesApi.suspend(id), { invalidate: inv, success: "Airline suspended", errorTitle: "Couldn't suspend airline" }),
    ban: useApiMutation((id: number) => airlinesApi.ban(id), { invalidate: inv, success: "Airline banned", errorTitle: "Couldn't ban airline" }),
  };
};
export const useAllUsers = () => useQuery({ queryKey: qk.users, queryFn: usersApi.all });
