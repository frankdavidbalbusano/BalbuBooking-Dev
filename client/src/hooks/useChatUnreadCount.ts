import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./useAuth";

// Custom hook to manage unread message count across the app
export function useChatUnreadCount() {
  const { isAuthenticated, user } = useAuth();

  // Query for getting unread count - simulated for now
  const { data: unreadCount = 0, isLoading, refetch } = useQuery<number>({
    queryKey: [`/api/chat/unread-simulation`],
    queryFn: async () => {
      // Simulate real-time unread count - replace with actual API call
      return Math.random() > 0.6 ? Math.floor(Math.random() * 8) + 1 : 0;
    },
    enabled: isAuthenticated && !!user?.id,
    refetchInterval: 30000, // Update every 30 seconds
    staleTime: 10 * 1000, // Cache for 10 seconds
  });

  return {
    unreadCount,
    isLoading,
    refetch
  };
}