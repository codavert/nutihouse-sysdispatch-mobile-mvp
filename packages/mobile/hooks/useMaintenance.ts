import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";

export function useMaintenanceRequests(status?: string) {
  return useQuery({
    queryKey: ["maintenance", status],
    queryFn: () => api.getMaintenanceRequests(status),
    staleTime: 2 * 60 * 1000,
  });
}

export function useMaintenanceRequest(id: string) {
  return useQuery({
    queryKey: ["maintenance", id],
    queryFn: () => api.getMaintenanceRequest(id),
    enabled: !!id,
  });
}

export function useCreateMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.createMaintenanceRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["maintenance"] });
    },
  });
}

export function useCancelMaintenance() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: api.cancelMaintenanceRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["maintenance"] });
    },
  });
}
