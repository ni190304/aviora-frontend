import { get } from "./axios";
import type { UserDTO } from "@/types/api";
export const usersApi = {
  profile: () => get<UserDTO>("/api/users/profile"),
  byId: (id: number) => get<UserDTO>(`/api/users/${id}`),
  all: () => get<UserDTO[]>("/api/users"),
};
