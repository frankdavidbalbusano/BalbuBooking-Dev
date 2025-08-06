import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

interface WebSocketMessage {
  type: string;
  data: any;
}

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.hostname;
    const port = window.location.port || (window.location.protocol === "https:" ? "443" : "80");
    const wsUrl = `${protocol}//${host}:${port}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      
      // Send ping to maintain connection
      ws.send(JSON.stringify({ type: 'ping' }));
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        console.log('WebSocket message received:', message);
        
        // Handle different message types for real-time updates
        switch (message.type) {
          case 'post_liked':
          case 'post_unliked':
            // Update the specific post cache directly for instant feedback
            queryClient.setQueryData(['/api/posts'], (oldData: any[] | undefined) => {
              if (!oldData || !message.data.post) return oldData;
              
              return oldData.map(post => {
                if (post.id === message.data.postId) {
                  return {
                    ...post,
                    likesCount: message.data.post.likesCount,
                    isLikedByUser: message.data.post.isLikedByUser
                  };
                }
                return post;
              });
            });
            // Also invalidate to get fresh data from server
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            break;
            
          case 'post_commented':
          case 'post_created':
            // Invalidate posts queries to refresh data
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            break;
            
          case 'user_followed':
          case 'user_unfollowed':
            // Update user profile cache and invalidate related queries
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            queryClient.invalidateQueries({ queryKey: ['/api/users'] });
            if (message.data.followerId) {
              queryClient.invalidateQueries({ queryKey: ['/api/users', message.data.followerId] });
              queryClient.invalidateQueries({ queryKey: ['/api/users', message.data.followerId, 'followers'] });
              queryClient.invalidateQueries({ queryKey: ['/api/users', message.data.followerId, 'following'] });
            }
            if (message.data.followingId) {
              queryClient.invalidateQueries({ queryKey: ['/api/users', message.data.followingId] });
              queryClient.invalidateQueries({ queryKey: ['/api/users', message.data.followingId, 'followers'] });
              queryClient.invalidateQueries({ queryKey: ['/api/users', message.data.followingId, 'following'] });
              queryClient.invalidateQueries({ queryKey: ['/api/users', message.data.followingId, 'is-following'] });
            }
            break;
            
          case 'message_sent':
            // Add new message directly to cache for instant display
            if (message.data.conversationId) {
              const messagesQueryKey = [`/api/chat/conversations/${message.data.conversationId}/messages`];
              
              queryClient.setQueryData(messagesQueryKey, (oldData: any[] | undefined) => {
                if (!oldData) return [message.data];
                
                // Check if message already exists to avoid duplicates
                const messageExists = oldData.some(msg => msg.id === message.data.id);
                if (messageExists) return oldData;
                
                return [...oldData, message.data];
              });
              
              // Update conversation last message time
              queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
              
              // Check if this conversation is currently open and auto-mark as read
              // ONLY if the message is from ANOTHER user (not the current user)
              const currentPath = window.location.pathname;
              const isInChatConversation = currentPath.includes('/chat/');
              const openConversationUserId = currentPath.split('/chat/')[1];
              
              // Get current user from localStorage
              const userDataString = localStorage.getItem('user');
              let currentUserId = null;
              if (userDataString) {
                try {
                  const userData = JSON.parse(userDataString);
                  currentUserId = userData.id;
                } catch (e) {
                  console.error('Error parsing user data:', e);
                }
              }
              
              // Only auto-mark as read if:
              // 1. User is in a chat conversation
              // 2. The message is from someone else (not current user)
              // 3. The conversation is the one currently open
              if (isInChatConversation && 
                  message.data.conversationId && 
                  message.data.senderId !== currentUserId) {
                
                console.log("📖 Auto-marking message as read - recipient has chat open:", {
                  conversationId: message.data.conversationId,
                  senderId: message.data.senderId,
                  currentUserId
                });
                
                // Auto-mark messages as read for real-time experience
                fetch(`/api/chat/conversations/${message.data.conversationId}/mark-read`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    'x-session-id': localStorage.getItem('sessionId') || ''
                  }
                }).then(() => {
                  console.log("✅ Messages auto-marked as read by recipient");
                  
                  // Update the message in cache to show as read immediately
                  queryClient.setQueryData(messagesQueryKey, (oldData: any[] | undefined) => {
                    if (!oldData) return oldData;
                    
                    return oldData.map(msg => {
                      if (msg.id === message.data.id) {
                        return { ...msg, isRead: true };
                      }
                      return msg;
                    });
                  });
                  
                  // Invalidate unread count to refresh notifications
                  queryClient.invalidateQueries({ queryKey: ['/api/chat/unread-count'] });
                }).catch(err => {
                  console.error("❌ Failed to auto-mark messages as read:", err);
                });
              } else {
                console.log("🔕 Not auto-marking - either sender's own message or chat not open:", {
                  isInChat: isInChatConversation,
                  senderId: message.data.senderId,
                  currentUserId,
                  isSenderMessage: message.data.senderId === currentUserId
                });
              }
              
              // Trigger unread count update via custom event for instant notification
              // Only dispatch if this is a NEW message from someone else
              if (message.data.senderId !== currentUserId) {
                window.dispatchEvent(new CustomEvent('chat-message-received', {
                  detail: {
                    senderId: message.data.senderId,
                    conversationId: message.data.conversationId,
                    autoMarkedAsRead: isInChatConversation && message.data.senderId !== currentUserId
                  }
                }));
              }
            }
            break;
            
          case 'conversation_created':
            queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
            break;
            
          case 'conversations_updated':
            queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
            break;
            
          case 'messages_read':
            // Update messages in cache to show as read immediately
            if (message.data.conversationId) {
              const messagesQueryKey = [`/api/chat/conversations/${message.data.conversationId}/messages`];
              
              queryClient.setQueryData(messagesQueryKey, (oldData: any[] | undefined) => {
                if (!oldData) return oldData;
                
                // Mark all messages from OTHER users as read
                return oldData.map(msg => {
                  if (msg.senderId !== message.data.userId) {
                    return { ...msg, isRead: true };
                  }
                  return msg;
                });
              });
            }
            
            // Trigger unread count update when messages are marked as read
            window.dispatchEvent(new CustomEvent('chat-messages-read', {
              detail: {
                userId: message.data.userId,
                conversationId: message.data.conversationId
              }
            }));
            break;
            
          case 'appointment_created':
          case 'appointment_confirmed':
          case 'appointment_cancelled':
            queryClient.invalidateQueries({ queryKey: ['/api/appointments'] });
            // Invalidate barber appointments to update availability in real-time
            if (message.data.barberId) {
              queryClient.invalidateQueries({ queryKey: ['/api/appointments/barber', message.data.barberId] });
            }
            break;
            
          case 'pong':
            // Connection is alive
            break;
            
          default:
            console.log('Unknown WebSocket message type:', message.type);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    ws.onerror = (error) => {
      console.warn('WebSocket connection issue, continuing without real-time updates');
      setIsConnected(false);
    };

    // Cleanup on unmount
    return () => {
      ws.close();
    };
  }, [queryClient]);

  // Send message through WebSocket
  const sendMessage = (message: WebSocketMessage) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  };

  return {
    isConnected,
    sendMessage
  };
}