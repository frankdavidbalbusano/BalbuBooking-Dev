import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "./useAuth";
import { queryClient } from "@/lib/queryClient";
import { useState, useEffect } from "react";
import { useWebSocket } from "./useWebSocket";

// Custom hook to manage unread message count across the app
export function useChatUnreadCount() {
  const { isAuthenticated, user } = useAuth();
  const [localUnreadCount, setLocalUnreadCount] = useState(0);
  const { isConnected } = useWebSocket();

  // Initial query for getting real unread count from the database
  const { data: serverUnreadCount = 0, isLoading, refetch } = useQuery<number>({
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
    refetchInterval: isConnected ? false : 30000, // Only poll if WebSocket disconnected
    staleTime: 30 * 1000, // Cache for 30 seconds
  });

  // Sync local state with server data
  useEffect(() => {
    if (serverUnreadCount !== undefined) {
      setLocalUnreadCount(serverUnreadCount);
    }
  }, [serverUnreadCount]);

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

  // Listen for real-time updates via custom events
  useEffect(() => {
    const handleMessageReceived = (event: CustomEvent) => {
      const { senderId } = event.detail;
      // Only increment if the message is from someone else
      if (senderId !== user?.id) {
        setLocalUnreadCount(prev => prev + 1);
      }
    };

    const handleMessagesRead = (event: CustomEvent) => {
      const { userId } = event.detail;
      // Reset unread count when current user reads messages
      if (userId === user?.id) {
        refetch(); // Get fresh count from server
      }
    };

    if (user?.id) {
      window.addEventListener('chat-message-received', handleMessageReceived as EventListener);
      window.addEventListener('chat-messages-read', handleMessagesRead as EventListener);
      
      return () => {
        window.removeEventListener('chat-message-received', handleMessageReceived as EventListener);
        window.removeEventListener('chat-messages-read', handleMessagesRead as EventListener);
      };
    }
  }, [user?.id, refetch]);

  return {
    unreadCount: localUnreadCount,
    isLoading,
    refetch,
    markMessagesAsRead: markMessagesAsReadMutation.mutate,
    incrementUnreadCount: () => setLocalUnreadCount(prev => prev + 1),
    decrementUnreadCount: () => setLocalUnreadCount(prev => Math.max(0, prev - 1)),
    setUnreadCount: setLocalUnreadCount
  };
}