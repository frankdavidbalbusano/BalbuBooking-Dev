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
        console.error('Failed to fetch unread count:', response.status);
        return 0; // Default to 0 instead of throwing error
      }
      const data = await response.json();
      console.log('📊 Unread count raw response:', data);
      
      // Handle case where server returns array instead of object (cache issue)
      if (Array.isArray(data)) {
        console.log('⚠️ Server returned array instead of object, using 0');
        return 0;
      }
      
      if (typeof data === 'object' && data !== null && 'unreadCount' in data) {
        const count = Number(data.unreadCount) || 0;
        console.log('✅ Valid unread count from server:', count);
        return count;
      }
      
      console.log('⚠️ Invalid response format, using 0');
      return 0;
    },
    enabled: isAuthenticated && !!user?.id,
    refetchInterval: false, // Disable automatic polling - rely on WebSocket updates
    staleTime: 0, // Always refetch for accuracy
    gcTime: 0, // Don't cache unread counts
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
      // IMMEDIATE reset when marking messages as read
      console.log("✅ Mark as read successful - resetting counter to 0");
      setLocalUnreadCount(0);
      // Also refetch to stay in sync
      refetch();
    }
  });

  // Listen for real-time updates via custom events (DEDUPLICATED)
  useEffect(() => {
    let messageHistory = new Set<string>(); // Track processed messages
    
    const handleMessageReceived = (event: CustomEvent) => {
      const { senderId, messageId } = event.detail;
      
      // PREVENT DUPLICATES - check if we already processed this message
      if (messageHistory.has(messageId)) {
        console.log("🚫 Duplicate message ignored:", messageId);
        return;
      }
      
      messageHistory.add(messageId);
      console.log("📨 Custom event: New message received", { 
        senderId, 
        messageId,
        currentUserId: user?.id 
      });
      
      // Only increment if the message is from another user
      if (senderId !== user?.id) {
        setLocalUnreadCount(prev => {
          const newCount = prev + 1;
          console.log("📊 SINGLE increment (deduplicated):", prev, "→", newCount);
          return newCount;
        });
      }
      
      // Clean up old message IDs to prevent memory leak (keep last 100)
      if (messageHistory.size > 100) {
        const firstItem = messageHistory.values().next().value;
        messageHistory.delete(firstItem);
      }
    };

    const handleMessagesRead = (event: CustomEvent) => {
      const { userId, immediate } = event.detail;
      console.log("📖 Custom event: Messages marked as read", { 
        userId, 
        currentUserId: user?.id, 
        immediate 
      });
      
      // ALWAYS reset immediately when current user reads messages
      if (userId === user?.id) {
        console.log("🔄 IMMEDIATE reset: unread count → 0");
        setLocalUnreadCount(0); // Immediate reset
        
        // Also refresh from server to stay in sync
        setTimeout(() => {
          refetch();
        }, 100);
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