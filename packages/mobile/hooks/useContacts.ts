import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api";

export function useContacts() {
  return useQuery({
    queryKey: ["contacts"],
    queryFn: api.getContacts,
    staleTime: 10 * 60 * 1000,
  });
}
