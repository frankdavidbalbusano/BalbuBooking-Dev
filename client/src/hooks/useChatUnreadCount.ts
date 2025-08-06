import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "./useAuth";
import { queryClient } from "@/lib/queryClient";

// Custom hook to manage unread message count across the app
export function useChatUnreadCount() {
  const { isAuthenticated, user } = useAuth();

  // Query for getting real unread count from the database
  const { data: unreadCount = 0, isLoading, refetch } = useQuery<number>({
    queryKey: [`/api/chat/unread-count`],
    queryFn: async () => {
      const sessionId = localStorage.getItem("sessionId") || localStorage.getItem("session_id");
      const response = await fetch('/api/chat/unread-count', {
        credentials: 'include',
        headers: {
          'x-session-id': sessionId || '',
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch unread count');
      }
      const data = await response.json();
      return data.unreadCount;
    },
    enabled: isAuthenticated && !!user?.id,
    refetchInterval: 10000, // Update every 10 seconds for real-time feel
    staleTime: 5 * 1000, // Cache for 5 seconds
  });

  // Mutation to mark messages as read
  const markMessagesAsReadMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      const sessionId = localStorage.getItem("sessionId") || localStorage.getItem("session_id");
      const response = await fetch(`/api/chat/conversations/${conversationId}/mark-read`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'x-session-id': sessionId || '',
          'Content-Type': 'application/json'
        }
      });
      if (!response.ok) {
        throw new Error('Failed to mark messages as read');
      }
      return response.json();
    },
    onSuccess: () => {
      // Refetch unread count after marking messages as read
      refetch();
    }
  });

  return {
    unreadCount,
    isLoading,
    refetch,
    markMessagesAsRead: markMessagesAsReadMutation.mutate
  };
}