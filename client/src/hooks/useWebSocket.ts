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
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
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
          case 'post_commented':
          case 'post_created':
          case 'user_followed':
          case 'user_unfollowed':
            // Invalidate posts queries to refresh data
            queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
            break;
            
          case 'message_sent':
            // Invalidate chat queries
            queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
            queryClient.invalidateQueries({ queryKey: ['/api/chat/unread-count'] });
            if (message.data.conversationId) {
              queryClient.invalidateQueries({ 
                queryKey: ['/api/chat/conversations', message.data.conversationId, 'messages'] 
              });
            }
            break;
            
          case 'conversation_created':
            queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations'] });
            break;
            
          case 'appointment_created':
          case 'appointment_confirmed':
          case 'appointment_cancelled':
            queryClient.invalidateQueries({ queryKey: ['/api/appointments'] });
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