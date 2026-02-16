import { useQuery } from "@tanstack/react-query";
import * as api from "@/lib/api";

export function useConsumption(period: string = "1m") {
  return useQuery({
    queryKey: ["consumption", period],
    queryFn: () => api.getConsumption(period),
    staleTime: 5 * 60 * 1000,
  });
}

export function useConsumptionSummary(period: string = "1m") {
  return useQuery({
    queryKey: ["consumption-summary", period],
    queryFn: () => api.getConsumptionSummary(period),
    staleTime: 5 * 60 * 1000,
  });
}

export function useRealtimeConsumption() {
  return useQuery({
    queryKey: ["consumption-realtime"],
    queryFn: api.getRealtimeConsumption,
    refetchInterval: 60 * 1000,
    staleTime: 30 * 1000,
  });
}
