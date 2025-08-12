import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';

interface WebSocketMessage {
  type: string;
  data: any;
}

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const queryClient = useQueryClient();

  const connectWebSocket = () => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.hostname;
    const port = window.location.port || (window.location.protocol === "https:" ? "443" : "80");
    const wsUrl = `${protocol}//${host}:${port}/ws`;
    
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      reconnectAttemptsRef.current = 0; // Reset reconnection attempts on successful connection
      
      // Send ping to maintain connection
      ws.send(JSON.stringify({ type: 'ping' }));
    };

    ws.onmessage = (event) => {
      try {
        const message: WebSocketMessage = JSON.parse(event.data);
        
        // Temporarily log all WebSocket messages for debugging
        if (message.type !== 'pong') {
          console.log('🔥 WebSocket message received:', message.type, message.data);
        }
        
        // Handle different message types for real-time updates
        switch (message.type) {
          case 'post_liked':
          case 'post_unliked':
            console.log('❤️ Processing like event:', message.type, 'PostID:', message.data.postId);
            // Update the specific post cache directly for instant feedback
            queryClient.setQueryData(['/api/posts'], (oldData: any) => {
              if (!oldData?.posts) return oldData;
              
              const updatedPosts = oldData.posts.map((post: any) => 
                post.id === message.data.postId 
                  ? { 
                      ...post, 
                      likesCount: message.data.post?.likesCount || post.likesCount, 
                      isLiked: message.data.isLiked 
                    }
                  : post
              );
              
              return { ...oldData, posts: updatedPosts };
            });
            // Also invalidate to get fresh data from server
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            break;
            
          case 'post_commented':
            console.log("🔥 Processing post_commented WebSocket message:", message.data);
            
            // Add comment directly to cache for instant display
            if (message.data.postId && message.data.comment) {
              const commentsQueryKey = [`/api/posts/${message.data.postId}/comments`];
              
              queryClient.setQueryData(commentsQueryKey, (oldData: any[] | undefined) => {
                if (!oldData) return [message.data.comment];
                
                // Check if comment already exists to avoid duplicates
                const commentExists = oldData.some(c => c.id === message.data.comment.id);
                if (commentExists) return oldData;
                
                return [...oldData, message.data.comment];
              });
            }
            
            // Also invalidate posts queries to refresh comment counts
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            break;

          case 'post_created':
          case 'comment_replied':
            // Immediately invalidate comments for real-time update
            if (message.data.postId) {
              queryClient.invalidateQueries({ queryKey: [`/api/posts/${message.data.postId}/comments`] });
            }
            // Also invalidate posts queries to refresh comment counts
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            break;

          case 'comment_liked':
          case 'comment_unliked':

            // Real-time comment like updates - refresh comments for the post
            if (message.data.postId) {
              queryClient.invalidateQueries({ queryKey: [`/api/posts/${message.data.postId}/comments`] });
            }
            // Also refresh posts to update comment counts if needed
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            break;

          case 'comment_updated':
          case 'comment_deleted':
            // Refresh comments when they are updated or deleted
            if (message.data.postId) {
              queryClient.invalidateQueries({ queryKey: [`/api/posts/${message.data.postId}/comments`] });
            }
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
            
          case 'user_blocked':
          case 'user_unblocked':
            // Update posts feed immediately when user is blocked/unblocked
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            queryClient.invalidateQueries({ queryKey: ['/api/moderation/blocks'] });
            queryClient.invalidateQueries({ queryKey: ['/api/moderation/restrictions'] });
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
              
              // ONLY trigger counter increment for messages from OTHER users
              if (message.data.senderId !== currentUserId) {
                // Create unique event ID to prevent duplicates
                const eventId = `${message.data.id}-${Date.now()}`;
                
                // Message from other user - increment unread count
                
                // Single event for new messages - NO DUPLICATES with unique ID
                window.dispatchEvent(new CustomEvent('chat-message-received', {
                  detail: {
                    senderId: message.data.senderId,
                    conversationId: message.data.conversationId,
                    messageId: message.data.id,
                    eventId // Add unique event identifier
                  }
                }));
              }
              
              // Single conversation update (debounced)
              setTimeout(() => {
                queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
              }, 200);
            }
            break;
            
          case 'conversation_created':
            queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
            break;
            
          case 'conversations_updated':
            // Debounced conversation updates to prevent spam
            setTimeout(() => {
              queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
            }, 200);
            break;
            
          case 'chat_request_accepted':
            // When a chat request is accepted, refresh conversations and requests for both users
            queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
            queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations-with-unread'] });
            queryClient.invalidateQueries({ queryKey: ['/api/messages/pending-requests'] });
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
              
              // IMMEDIATE counter reset via event
              window.dispatchEvent(new CustomEvent('chat-messages-read', {
                detail: {
                  userId: message.data.userId,
                  conversationId: message.data.conversationId,
                  source: 'websocket'
                }
              }));
            }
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
            // Unknown message type - silently ignore
            break;
        }
      } catch (error) {
        // WebSocket message parsing error - silently handle
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      // Auto-reconnect after 5 seconds
      setTimeout(() => {
        if (reconnectAttemptsRef.current < 5) {
          reconnectAttemptsRef.current++;
          connectWebSocket();
        }
      }, 5000);
    };

    ws.onerror = (error) => {
      setIsConnected(false);
      // Auto-reconnect on error after 3 seconds
      setTimeout(() => {
        if (reconnectAttemptsRef.current < 5) {
          reconnectAttemptsRef.current++;
          connectWebSocket();
        }
      }, 3000);
    };

  };

  useEffect(() => {
    connectWebSocket();
    
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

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