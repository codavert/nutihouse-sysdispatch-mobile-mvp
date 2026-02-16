import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "@/lib/api";

export function useAnnouncements(page: number = 1) {
  return useQuery({
    queryKey: ["announcements", page],
    queryFn: () => api.getAnnouncements(page),
    staleTime: 2 * 60 * 1000,
  });
}

export function useAnnouncement(id: string) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: ["announcement", id],
    queryFn: async () => {
      const data = await api.getAnnouncement(id);
      // Invalidate unread count and list since viewing marks as read
      queryClient.invalidateQueries({ queryKey: ["unread-count"] });
      queryClient.invalidateQueries({ queryKey: ["announcements"] });
      return data;
    },
    enabled: !!id,
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: ["unread-count"],
    queryFn: api.getUnreadCount,
    refetchInterval: 60 * 1000,
    staleTime: 30 * 1000,
  });
}
