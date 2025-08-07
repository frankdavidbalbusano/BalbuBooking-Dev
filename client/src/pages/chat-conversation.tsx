import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Send, User, MessageCircle, Check, CheckCheck, Calendar } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useChatUnreadCount } from "@/hooks/useChatUnreadCount";

interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  message: string;
  messageType: string;
  isRead: boolean;
  creadoEn: string;
}

interface ChatConversation {
  id: string;
  senderId: string;
  receiverId: string;
  clienteId?: string; // Keep for backwards compatibility
  barberId?: string; // Keep for backwards compatibility
  status: string;
  lastMessageAt: string;
}

export default function ChatConversation() {
  const [, setLocation] = useLocation();
  const { userId } = useParams();
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { sendMessage: sendWebSocketMessage } = useWebSocket();
  const { markMessagesAsRead } = useChatUnreadCount();

  // Get chat partner info
  const { data: chatPartner } = useQuery({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
    staleTime: 0, // Always refetch to get latest user data
  });

  // Get or create conversation between users
  const { data: conversation, isLoading: conversationLoading } = useQuery<ChatConversation>({
    queryKey: [`/api/chat/conversations/${userId}`],
    enabled: !!userId && !!user,
  });

  console.log("🔄 Conversation state:", { 
    conversation, 
    conversationLoading, 
    userId, 
    userLoggedIn: !!user 
  });

  console.log("💬 Processing conversation:", {
    convId: conversation?.id,
    isUserSender: user?.id === conversation?.senderId,
    isUserReceiver: user?.id === conversation?.receiverId,
    partnerId: userId,
    partnerName: (chatPartner as any)?.nombre,
    userId: user?.id,
    partnerData: {
      partnerName: (chatPartner as any)?.nombre,
      partnerAvatar: (chatPartner as any)?.profileImageUrl,
      partnerRole: (chatPartner as any)?.rol
    },
    originalConv: conversation
  });

  // Get messages for the conversation - ALWAYS fetch full history
  const { data: messages = [], refetch: refetchMessages } = useQuery<ChatMessage[]>({
    queryKey: [`/api/chat/conversations/${conversation?.id}/messages`],
    enabled: !!conversation?.id,
    refetchOnWindowFocus: false, // Don't refetch on focus to avoid spam
    staleTime: 30 * 1000, // Cache for 30 seconds to prevent API spam
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { message: string }) => {
      // Check if conversation exists before sending
      if (!conversation?.id) {
        throw new Error("No conversation available");
      }
      
      const sessionId = localStorage.getItem("sessionId") || localStorage.getItem("session_id");
      
      console.log("🚀 Attempting to send message:", {
        conversationId: conversation.id,
        message: messageData.message,
        sessionId: sessionId ? `Present (${sessionId.substring(0, 8)}...)` : "Missing",
        url: `/api/chat/conversations/${conversation.id}/messages`
      });

      const response = await fetch(`/api/chat/conversations/${conversation.id}/messages`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": sessionId || "",
        },
        body: JSON.stringify({
          message: messageData.message,
          messageType: "text"
        }),
      });
      
      console.log("📡 Response received:", {
        status: response.status,
        ok: response.ok,
        statusText: response.statusText
      });
      
      if (!response.ok) {
        const error = await response.text();
        console.error("❌ Failed to send message:", error);
        throw new Error(`Failed to send message: ${response.status} - ${error}`);
      }
      
      const result = await response.json();
      console.log("✅ Message sent successfully:", result);
      return result;
    },
    onSuccess: (newMessage) => {
      console.log("🎉 Message sent and processed successfully:", newMessage);
      
      // Add message directly to cache for instant display
      const messagesQueryKey = [`/api/chat/conversations/${conversation?.id}/messages`];
      queryClient.setQueryData(messagesQueryKey, (oldData: any[] | undefined) => {
        if (!oldData) return [newMessage];
        
        // Check if message already exists to avoid duplicates
        const messageExists = oldData.some(msg => msg.id === newMessage.id);
        if (messageExists) return oldData;
        
        return [...oldData, newMessage];
      });
      
      // Clear the input immediately
      setMessage("");
      
      // Scroll to bottom
      setTimeout(scrollToBottom, 100);
      
      // Minimal invalidation to prevent API spam
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: [`/api/chat/conversations`] });
      }, 500);
    },
    onError: (error) => {
      console.error("💥 Error sending message:", error);
    },
  });

  const sendMessage = () => {
    // Prevent sending if already sending
    if (sendMessageMutation.isPending) {
      console.log("⏳ Message already being sent, skipping...");
      return;
    }
    
    // Try both possible session key names
    const sessionId = localStorage.getItem("sessionId") || localStorage.getItem("session_id");
    
    console.log("🔍 Send message debug:", {
      messageEmpty: !message.trim(),
      conversationExists: !!conversation,
      sessionId: sessionId ? `Present (${sessionId.substring(0, 8)}...)` : "Missing",
      userAuthenticated: !!user,
      isPending: sendMessageMutation.isPending,
      localStorage: {
        sessionId: localStorage.getItem("sessionId") ? "✅" : "❌",
        session_id: localStorage.getItem("session_id") ? "✅" : "❌",
        allKeys: Object.keys(localStorage)
      }
    });
    
    if (!message.trim()) {
      console.log("❌ Empty message");
      return;
    }
    
    if (!conversation) {
      console.log("❌ No conversation:", { 
        conversationLoading,
        userId,
        user: !!user,
        sessionId: sessionId ? "Present" : "Missing"
      });
      return;
    }
    
    // Try without session ID check first - let the server handle it
    console.log("📤 Sending message:", { 
      message: message.trim(), 
      conversationId: conversation.id,
      sessionPresent: !!sessionId
    });
    
    sendMessageMutation.mutate({
      message: message.trim(),
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mark messages as read when entering conversation 
  useEffect(() => {
    if (conversation?.id && user) {
      console.log("🔴 Chat opened - marking messages as read for conversation:", conversation.id);
      markMessagesAsRead(conversation.id);
      
      // IMMEDIATE unread count reset when user opens chat
      console.log("🔄 Immediately resetting unread count to 0 - user opened chat");
      window.dispatchEvent(new CustomEvent('chat-messages-read', {
        detail: {
          userId: user.id,
          conversationId: conversation.id,
          immediate: true // Flag for immediate reset
        }
      }));
    }
  }, [conversation?.id, user, markMessagesAsRead]);

  // Don't auto-mark here - let WebSocket handle it for proper sender/receiver logic

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 max-w-md mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10 safe-area-top">
        <div className="px-3 py-3 sm:px-4 sm:py-4 flex items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/chat")}
            className="mr-3 p-0 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="ghost" 
            className="flex-1 p-0 h-auto justify-start hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg"
            onClick={() => setLocation(`/user-profile/${userId}`)}
          >
            <Avatar className="w-9 h-9 sm:w-10 sm:h-10 mr-3">
              <AvatarImage src={(chatPartner as any)?.profileImageUrl} />
              <AvatarFallback className="bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400">
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 text-left">
              <h3 className="font-medium text-gray-900 dark:text-gray-100 text-sm sm:text-base truncate">
                {(chatPartner as any)?.nombre || "Usuario"}
              </h3>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 capitalize truncate">
                {(chatPartner as any)?.rol || "usuario"}
              </p>
            </div>
          </Button>
          
          {/* Book Now Button - Only show if chat partner is barbero or duenno */}
          {((chatPartner as any)?.rol === "barbero" || (chatPartner as any)?.rol === "duenno") && (
            <Button
              size="sm"
              variant="ghost"
              className="p-2 ml-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-colors"
              onClick={() => {
                console.log("🗓️ Booking button clicked!");
                console.log("Chat partner rol:", (chatPartner as any)?.rol);
                console.log("User ID:", userId);
                
                if ((chatPartner as any)?.rol === "barbero") {
                  console.log("Navigating to user profile for barbero:", userId);
                  setLocation(`/user/${userId}`);
                } else if ((chatPartner as any)?.rol === "duenno") {
                  console.log("Navigating to business profile with userId:", userId);
                  setLocation(`/business/${userId}`);
                }
              }}
            >
              <Calendar className="w-5 h-5 text-red-600" />
            </Button>
          )}
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3 pb-32">
        {!messages || messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mb-4">
              <MessageCircle className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              Inicia la conversación
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Envía un mensaje para comenzar a chatear con {(chatPartner as any)?.nombre}
            </p>
          </div>
        ) : (
          messages?.map((msg: ChatMessage) => {
            const isOwn = msg.senderId === user?.id;
            return (
              <div
                key={msg.id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[75%] sm:max-w-xs lg:max-w-md ${isOwn ? 'flex-row-reverse' : 'flex-row'}`}>
                  {!isOwn && (
                    <div className="flex flex-col items-center mr-2">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={(chatPartner as any)?.profileImageUrl} />
                        <AvatarFallback className="bg-gray-200 dark:bg-gray-600">
                          <User className="w-4 h-4" />
                        </AvatarFallback>
                      </Avatar>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        {formatTime(msg.creadoEn)}
                      </p>
                    </div>
                  )}
                  <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                    <div className={`px-3 py-2 rounded-2xl max-w-full break-words ${
                      isOwn 
                        ? 'bg-red-500 text-white rounded-br-md' 
                        : 'bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-gray-100 rounded-bl-md'
                    }`}>
                      <p className="text-sm leading-relaxed">{msg.message}</p>
                    </div>
                    {isOwn && (
                      <div className="flex items-center space-x-1 mt-1">
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                          {formatTime(msg.creadoEn)}
                        </p>
                        <div className="flex items-center">
                          {msg.isRead ? (
                            <CheckCheck className="w-3 h-3 text-red-400" />
                          ) : (msg as any).isDelivered ? (
                            <Check className="w-3 h-3 text-gray-400" />
                          ) : (
                            <Check className="w-3 h-3 text-gray-300" />
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input - Fixed at bottom above navigation */}
      <div className="fixed bottom-20 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-3 py-3 z-50 safe-area-pb">
        <div className="max-w-md mx-auto flex space-x-2 items-end">
          <div className="flex-1 bg-gray-100 dark:bg-gray-700 rounded-full px-3 py-2 flex items-center min-h-[40px]">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe un mensaje..."
              className="flex-1 bg-transparent border-none p-0 text-sm focus:ring-0 focus:outline-none text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 resize-none"
              style={{ minHeight: '20px', maxHeight: '80px' }}
            />
          </div>
          <Button 
            onClick={sendMessage}
            disabled={!message.trim() || sendMessageMutation.isPending}
            size="sm"
            className="bg-red-600 hover:bg-red-700 text-white rounded-full w-10 h-10 p-0 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sendMessageMutation.isPending ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}