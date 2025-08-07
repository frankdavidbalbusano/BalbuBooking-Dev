import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Search,
  MessageCircle,
  Clock,
  User,
  Check,
  X,
  Plus,
  Trash2
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useChatUnreadCount } from "@/hooks/useChatUnreadCount";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";
import { useLanguage } from "@/contexts/LanguageContext";

interface ChatRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar?: string;
  fromUserRole: string;
  message: string;
  timestamp: Date;
  status: 'pending' | 'accepted' | 'rejected';
}

interface ChatRoom {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerAvatar?: string;
  partnerRole: string;
  lastMessage: string;
  lastMessageTime: Date;
  unreadCount: number;
  isActive: boolean;
}

// Swipeable Card Component for swipe-to-delete functionality
interface SwipeableCardProps {
  children: React.ReactNode;
  onDelete: () => void;
  isDeleting?: boolean;
}

function SwipeableCard({ children, onDelete, isDeleting = false }: SwipeableCardProps) {
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const startX = useRef(0);
  const currentX = useRef(0);

  const handleTouchStart = (e: React.TouchEvent) => {
    startX.current = e.touches[0].clientX;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    
    currentX.current = e.touches[0].clientX;
    const diffX = currentX.current - startX.current;
    
    // Only allow left swipe (negative values)
    if (diffX < 0) {
      setDragX(Math.max(diffX, -120)); // Max swipe of 120px
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
    
    // If swiped more than 60px to the left, show delete button
    if (dragX < -60) {
      setDragX(-120); // Snap to show delete button
    } else {
      setDragX(0); // Snap back to original position
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    startX.current = e.clientX;
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    currentX.current = e.clientX;
    const diffX = currentX.current - startX.current;
    
    // Only allow left swipe (negative values)
    if (diffX < 0) {
      setDragX(Math.max(diffX, -120)); // Max swipe of 120px
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    
    // If swiped more than 60px to the left, show delete button
    if (dragX < -60) {
      setDragX(-120); // Snap to show delete button
    } else {
      setDragX(0); // Snap back to original position
    }
  };

  const resetSwipe = () => {
    setDragX(0);
  };

  return (
    <div className="relative overflow-hidden premium-post-card rounded-lg">
      {/* Delete button background */}
      <div 
        className="absolute right-0 top-0 h-full w-32 bg-red-500 flex items-center justify-center"
        style={{ transform: `translateX(${Math.max(0, 120 + dragX)}px)` }}
      >
        <Button
          variant="ghost"
          size="sm"
          onClick={onDelete}
          disabled={isDeleting}
          className="text-white hover:text-white hover:bg-red-600 h-full w-full rounded-none"
        >
          <Trash2 className="h-5 w-5" />
        </Button>
      </div>
      
      {/* Main content */}
      <div
        className="relative bg-white transition-transform duration-200 ease-out"
        style={{ transform: `translateX(${dragX}px)` }}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          if (isDragging) {
            setIsDragging(false);
            if (dragX < -60) {
              setDragX(-120);
            } else {
              setDragX(0);
            }
          }
        }}
        onClick={() => {
          if (dragX < 0) {
            resetSwipe();
          }
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default function Chat() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatSearch, setNewChatSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"messages" | "requests">("messages");
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const pageTitle = t("nav.chats") || "Chats";
  // Set page title dynamically
  useEffect(() => {
    document.title = pageTitle;
  }, [pageTitle]);

  // Force fresh fetch
  const [forceRefresh, setForceRefresh] = useState(0);
  
  // Use the production endpoint with enhanced conversation data
  const { data: conversations = [], isLoading: conversationsLoading, error: conversationsError, refetch: refetchConversations } = useQuery({
    queryKey: [`/api/chat/conversations`], // Production endpoint with enhanced data
    enabled: !!user?.id,
    refetchInterval: 30000, // Refresh every 30 seconds for real-time updates
    staleTime: 10 * 1000, // 10 seconds cache 
    retry: 2
  });
  
  console.log('🔍 Conversations data:', { 
    conversations, 
    conversationsLength: Array.isArray(conversations) ? conversations.length : 0,
    loading: conversationsLoading, 
    error: conversationsError,
    userId: user?.id,
    errorMessage: conversationsError instanceof Error ? conversationsError.message : String(conversationsError)
  });
  
  // Debug the conversation fetching with authentication
  useEffect(() => {
    if (conversationsError) {
      console.error('❌ Error fetching conversations:', conversationsError);
    }
  }, [conversationsError]);

  // Fetch real chat requests using PRODUCTION endpoint (avoiding "chat" routing conflicts)
  const { data: chatRequests = [], isLoading: requestsLoading, refetch: refetchRequests } = useQuery({
    queryKey: [`/api/messages/pending-requests`],
    enabled: !!user?.id,
    refetchInterval: 30000, // Refresh every 30 seconds for real-time updates
    staleTime: 10 * 1000, // 10 seconds cache 
    retry: 2
  });

  const pendingRequestsCount = Array.isArray(chatRequests) ? chatRequests.filter((req: any) => req.status === 'pending').length : 0;

  // Fetch followers for new chat (users who follow the current user can receive direct messages)
  const { data: followers = [] } = useQuery({
    queryKey: [`/api/users/${user?.id}/followers`],
    enabled: !!user?.id
  });

  // Fetch all users to show with proper access indicators
  const { data: allUsers = [] } = useQuery({
    queryKey: [`/api/users`],
    enabled: !!user?.id
  });

  // State to track chat relationships for modal display
  const [chatRelationships, setChatRelationships] = useState<Set<string>>(new Set());

  // Function to check chat relationships when modal opens
  useEffect(() => {
    console.log('🔗 useEffect triggered:', { 
      showNewChatModal, 
      allUsersLength: Array.isArray(allUsers) ? allUsers.length : 0,
      userIdExists: !!user?.id 
    });
    
    if (showNewChatModal && Array.isArray(allUsers) && allUsers.length > 0) {
      console.log('🔗 Starting chat relationships check for', allUsers.length, 'users');
      console.log('🔗 Current user ID:', user?.id);
      
      const checkRelationships = async () => {
        const relationships = new Set<string>();
        
        // Check relationships for all users concurrently
        const usersToCheck = (allUsers as any[]).filter((u: any) => u.id !== user?.id);
        console.log('🔗 Users to check relationships with:', usersToCheck.map(u => ({ id: u.id, nombre: u.nombre })));
        
        const promises = usersToCheck.map(async (targetUser: any) => {
          try {
            console.log('🔗 Checking relationship with user:', targetUser.id, targetUser.nombre);
            
            const sessionId = localStorage.getItem('sessionId') || 'default-session';
            const response = await fetch(`/api/chat/relationships/${targetUser.id}`, {
              method: 'GET',
              credentials: 'include',
              headers: {
                'x-session-id': sessionId,
              },
            });
            
            if (!response.ok) {
              throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('🔗 Response for user', targetUser.nombre, ':', data);
            
            if (data.hasRelationship) {
              relationships.add(targetUser.id);
              console.log('✅ Found chat relationship with user:', targetUser.nombre, targetUser.id);
            } else {
              console.log('❌ No relationship with user:', targetUser.nombre, targetUser.id);
            }
          } catch (error) {
            console.error('❌ Error checking relationship for user:', targetUser.nombre, targetUser.id, error);
          }
        });
        
        await Promise.all(promises);
        console.log('🔗 Final chat relationships loaded:', Array.from(relationships));
        setChatRelationships(relationships);
      };
      
      checkRelationships();
    } else {
      console.log('🔗 Conditions not met for relationship check');
    }
  }, [showNewChatModal, allUsers, user?.id]);

  // Mutations for handling chat requests using PRODUCTION endpoints
  const acceptRequestMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      const response = await fetch(`/api/messages/requests/${conversationId}/accept`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": localStorage.getItem("sessionId") || localStorage.getItem("session_id") || "",
        },
      });
      if (!response.ok) throw new Error("Failed to accept request");
      return response.json();
    },
    onSuccess: () => {
      refetchRequests();
      refetchConversations();
      queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations-with-unread'] });
    }
  });

  const rejectRequestMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      const response = await fetch(`/api/messages/requests/${conversationId}/reject`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": localStorage.getItem("sessionId") || localStorage.getItem("session_id") || "",
        },
      });
      if (!response.ok) throw new Error("Failed to reject request");
      return response.json();
    },
    onSuccess: () => {
      refetchRequests();
      refetchConversations();
      queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations-with-unread'] });
    }
  });

  // Mutation for deleting conversations (swipe-to-delete)
  const deleteConversationMutation = useMutation({
    mutationFn: async (conversationId: string) => {
      console.log('🗑️ FRONTEND: Deleting conversation:', conversationId);
      const response = await fetch(`/api/messages/conversations/${conversationId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": localStorage.getItem("sessionId") || localStorage.getItem("session_id") || "",
        },
      });
      if (!response.ok) throw new Error("Failed to delete conversation");
      return response.json();
    },
    onSuccess: () => {
      console.log('🗑️ FRONTEND: Conversation deleted, refetching...');
      refetchConversations();
      queryClient.invalidateQueries({ queryKey: ['/api/chat/conversations-with-unread'] });
      queryClient.invalidateQueries({ queryKey: ['unread-count'] });
    },
    onError: (error) => {
      console.error('🗑️ FRONTEND ERROR:', error);
    }
  });

  const handleChatRequestAction = (requestId: string, action: 'accept' | 'reject') => {
    if (action === 'accept') {
      acceptRequestMutation.mutate(requestId);
    } else {
      rejectRequestMutation.mutate(requestId);
    }
  };

  const { markMessagesAsRead } = useChatUnreadCount();

  const handleStartChat = (userId: string, userName: string, isFollower: boolean) => {
    if (isFollower) {
      // User follows you - go directly to chat
      setLocation(`/chat/${userId}`);
    } else {
      // User doesn't follow you - create a chat request/solicitud
      // For now, we'll still navigate to chat but this will be enhanced later for requests
      setLocation(`/chat/${userId}`);
    }
    setShowNewChatModal(false);
    setNewChatSearch("");
  };

  const handleConversationClick = (conversationId: string, partnerId: string) => {
    // Mark messages as read when clicking on a conversation
    markMessagesAsRead(conversationId);
    // Navigate to chat
    setLocation(`/chat/${partnerId}`);
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Hace un momento';
    if (diffInHours < 24) return `Hace ${diffInHours}h`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return 'Ayer';
    if (diffInDays < 7) return `Hace ${diffInDays}d`;
    return date.toLocaleDateString();
  };

  // Extract conversations array directly - backend now returns the correct format
  const conversationArray = Array.isArray(conversations) ? conversations : [];
  
  // Transform conversations to match ChatRoom interface with proper data mapping from backend
  const chatRooms: ChatRoom[] = Array.isArray(conversationArray) ? conversationArray.map((conv: any) => {
    // Handle both old structure (clienteId/barberId) and new structure (senderId/receiverId)
    let partnerId: string;
    let isUserSender: boolean;
    
    if (conv.senderId && conv.receiverId) {
      // New structure
      isUserSender = conv.senderId === user?.id;
      partnerId = isUserSender ? conv.receiverId : conv.senderId;
    } else {
      // Old structure fallback
      const isUserClient = conv.clienteId === user?.id;
      partnerId = isUserClient ? conv.barberId : conv.clienteId;
      isUserSender = conv.clienteId === user?.id;
    }
    
    // Use data from backend - the backend already calculates the correct "other user"
    const partnerName = conv.otherUserName || "Usuario";
    const partnerAvatar = conv.otherUserAvatar || null;
    const partnerRole = conv.otherUserRole || 'usuario';
    
    console.log('💬 Processing conversation:', {
      convId: conv.id,
      isUserSender,
      partnerId,
      partnerName,
      userId: user?.id,
      partnerData: { partnerName, partnerAvatar, partnerRole },
      originalConv: conv
    });
    
    return {
      id: conv.id,
      partnerId,
      partnerName,
      partnerAvatar,
      partnerRole,
      lastMessage: conv.lastMessage || "Nueva conversación",
      lastMessageTime: conv.lastMessageTime ? new Date(conv.lastMessageTime) : 
                      conv.lastMessageAt ? new Date(conv.lastMessageAt) : 
                      new Date(conv.creadoEn || conv.createdAt || Date.now()),
      unreadCount: conv.unreadCount || 0, // Real unread count from backend
      isActive: conv.status === 'active'
    };
  }) : [];

  const filteredChatRooms = chatRooms.filter(room =>
    room.partnerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Create follower ID set for quick lookup (these are users who follow the current user)
  const followersArray = Array.isArray(followers) ? followers : [];
  const allUsersArray = Array.isArray(allUsers) ? allUsers : [];
  const followerIds = new Set(followersArray.map((follower: any) => follower.id));

  // Filter users excluding current user and apply search
  const baseFilteredUsers = allUsersArray
    .filter((targetUser: any) => targetUser.id !== user?.id) // Exclude current user
    .filter((targetUser: any) => targetUser.nombre.toLowerCase().includes(newChatSearch.toLowerCase()));

  // Separate followers and non-followers, then combine with followers first
  const followersFiltered = baseFilteredUsers.filter((targetUser: any) => followerIds.has(targetUser.id));
  const nonFollowersFiltered = baseFilteredUsers.filter((targetUser: any) => !followerIds.has(targetUser.id));
  
  // Combine: followers first, then non-followers
  const filteredUsers = [...followersFiltered, ...nonFollowersFiltered];

  console.log('🔍 Chat Modal Debug:', {
    currentUserId: user?.id,
    followersCount: followersArray.length,
    followersList: followersArray,
    allUsersCount: allUsersArray.length,
    filteredUsersCount: filteredUsers.length,
    followersFilteredCount: followersFiltered.length,
    nonFollowersFilteredCount: nonFollowersFiltered.length
  });

  // Calculate total unread count for badge
  const totalUnreadCount = chatRooms.reduce((total, room) => total + room.unreadCount, 0);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DynamicHeader title={pageTitle} scrollContainerRef={scrollContainerRef} />

      <div ref={scrollContainerRef} className="pt-16 pb-20">
        <div className="max-w-md mx-auto">
          {/* Tabs */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="flex">
              <button
                onClick={() => setActiveTab("messages")}
                className={`flex-1 py-3 px-2 sm:px-4 text-center font-medium border-b-2 transition-colors ${
                  activeTab === "messages"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <div className="flex items-center justify-center space-x-1 sm:space-x-2">
                  <MessageCircle className="w-4 h-4" />
                  <span className="text-sm sm:text-base">Mensajes</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab("requests")}
                className={`flex-1 py-3 px-2 sm:px-4 text-center font-medium border-b-2 transition-colors relative ${
                  activeTab === "requests"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <div className="flex items-center justify-center space-x-1 sm:space-x-2">
                  <Clock className="w-4 h-4" />
                  <span className="text-sm sm:text-base">Solicitudes</span>
                  {pendingRequestsCount > 0 && (
                    <Badge variant="destructive" className="h-4 min-w-4 sm:h-5 sm:min-w-5 text-xs">
                      {pendingRequestsCount}
                    </Badge>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="p-3 sm:p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder={activeTab === "messages" ? "Buscar conversaciones..." : "Buscar solicitudes..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2.5 w-full bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-sm rounded-lg"
              />
            </div>

          </div>

          {/* Content based on active tab */}
          {activeTab === "messages" ? (
            /* Chat Messages List */
            <div className="bg-white dark:bg-gray-800">
              {conversationsLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-500 dark:text-gray-400">Cargando conversaciones...</p>
                </div>
              ) : conversationsError ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">Error de conexión</h3>
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No se pudieron cargar las conversaciones</p>
                  <p className="text-sm text-red-500">
                    {conversationsError?.message || "Error desconocido"}
                  </p>
                </div>
              ) : filteredChatRooms.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No hay conversaciones</h3>
                  <p className="text-gray-500 dark:text-gray-400">Inicia un chat nuevo para comenzar</p>
                </div>
              ) : (
                filteredChatRooms.map((room) => (
                  <SwipeableCard
                    key={room.id}
                    onDelete={() => deleteConversationMutation.mutate(room.id)}
                    isDeleting={deleteConversationMutation.isPending}
                  >
                    <div
                      onClick={() => handleConversationClick(room.id, room.partnerId)}
                      className="px-3 py-3 sm:px-4 sm:py-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors active:bg-gray-100 dark:active:bg-gray-600"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="relative flex-shrink-0">
                          <Avatar className="w-11 h-11 sm:w-12 sm:h-12">
                            <AvatarImage src={room.partnerAvatar} alt={room.partnerName} />
                            <AvatarFallback className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400">
                              <User className="w-4 h-4 sm:w-5 sm:h-5" />
                            </AvatarFallback>
                          </Avatar>
                          {room.isActive && (
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 sm:w-4 sm:h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 pr-2">
                          <div className="flex items-start justify-between mb-1">
                            <h4 className={`font-medium truncate pr-2 text-sm sm:text-base leading-tight ${room.unreadCount > 0 ? 'text-gray-900 dark:text-white font-bold' : 'text-gray-900 dark:text-gray-100'}`}>
                              {room.partnerName}
                            </h4>
                            <div className="flex items-center space-x-1 flex-shrink-0">
                              <span className="text-xs text-gray-500 whitespace-nowrap">{formatTime(room.lastMessageTime)}</span>
                              {room.unreadCount > 0 && (
                                <div className="bg-red-500 text-white rounded-full min-w-[16px] h-[16px] sm:min-w-[18px] sm:h-[18px] flex items-center justify-center text-xs font-bold px-1 animate-pulse border border-white dark:border-gray-800 ml-1">
                                  {room.unreadCount > 9 ? "9+" : room.unreadCount}
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <p className={`text-xs sm:text-sm truncate pr-2 leading-tight ${room.unreadCount > 0 ? 'text-gray-900 dark:text-white font-semibold' : 'text-gray-600 dark:text-gray-400'}`}>
                              {room.lastMessage}
                            </p>
                            {room.unreadCount > 0 && (
                              <div className="ml-2 w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 animate-pulse"></div>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 capitalize mt-0.5 truncate">{room.partnerRole}</p>
                        </div>
                      </div>
                    </div>
                  </SwipeableCard>
                ))
              )}
            </div>
          ) : (
            /* Chat Requests List */
            <div className="bg-white dark:bg-gray-800">
              {requestsLoading ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-500 dark:text-gray-400">Cargando solicitudes...</p>
                </div>
              ) : !Array.isArray(chatRequests) || chatRequests.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No hay solicitudes</h3>
                  <p className="text-gray-500 dark:text-gray-400">Las nuevas solicitudes aparecerán aquí</p>
                </div>
              ) : (
                chatRequests
                  .filter((request: any) => {
                    const displayName = request.isUserSender ? request.otherUserName : request.senderName;
                    return displayName?.toLowerCase().includes(searchQuery.toLowerCase());
                  })
                  .map((request: any) => {
                    const isUserSender = request.isUserSender;
                    const displayName = isUserSender ? request.otherUserName : request.senderName;
                    const displayAvatar = isUserSender ? request.otherUserAvatar : request.senderAvatar;
                    const displayRole = isUserSender ? request.otherUserRole : request.senderRole;
                    
                    return (
                      <Card 
                        key={request.id} 
                        className="m-4 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-600"
                        onClick={() => {
                          // Allow clicking to enter chat for pending requests
                          if (isUserSender) {
                            // User sent the request - can enter chat to see pending state
                            setLocation(`/chat/${request.otherUserId}`);
                          }
                          // If user received the request, don't auto-navigate (let them use accept/reject buttons)
                        }}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start space-x-3">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={displayAvatar} alt={displayName} />
                              <AvatarFallback className="bg-blue-100 dark:bg-blue-900">
                                <User className="w-5 h-5" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <h4 className="font-medium text-gray-900 dark:text-gray-100">{displayName}</h4>
                                <span className="text-xs text-gray-500">
                                  {formatTime(new Date(request.creadoEn || request.createdAt || Date.now()))}
                                </span>
                              </div>
                              <p className="text-sm text-gray-500 dark:text-gray-400 capitalize mb-2">{displayRole}</p>
                              <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                                {request.lastMessage || (isUserSender ? "Solicitud enviada" : "Quiere iniciar una conversación contigo")}
                              </p>
                              
                              {/* Show different UI based on whether user sent or received the request */}
                              {isUserSender ? (
                                /* User sent this request - show pending status and make clickable */
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center">
                                    <Clock className="w-4 h-4 text-yellow-500 mr-2" />
                                    <span className="text-sm text-yellow-600 font-medium">Pendiente</span>
                                  </div>
                                  <span className="text-xs text-gray-400">Toca para ver chat</span>
                                </div>
                              ) : (
                                /* User received this request - show accept/reject buttons */
                                <div className="flex space-x-2" onClick={(e) => e.stopPropagation()}>
                                  <Button
                                    size="sm"
                                    onClick={() => handleChatRequestAction(request.id, 'accept')}
                                    disabled={acceptRequestMutation.isPending}
                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2"
                                  >
                                    <Check className="w-4 h-4 mr-1" />
                                    {acceptRequestMutation.isPending ? "Aceptando..." : "Aceptar"}
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleChatRequestAction(request.id, 'reject')}
                                    disabled={rejectRequestMutation.isPending}
                                    className="border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-4 py-2"
                                  >
                                    <X className="w-4 h-4 mr-1" />
                                    {rejectRequestMutation.isPending ? "Rechazando..." : "Rechazar"}
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating New Chat Button */}
      <Dialog open={showNewChatModal} onOpenChange={setShowNewChatModal}>
        <DialogTrigger asChild>
          <Button
            size="lg"
            className="fixed bottom-24 right-6 w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 shadow-lg z-40 p-0"
          >
            <Plus className="w-6 h-6 text-white" />
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-md bg-white dark:bg-gray-800 animate-in slide-in-from-top-4 duration-300">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
              <MessageCircle className="w-5 h-5" />
              <span>Nuevo Chat</span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar usuarios..."
                value={newChatSearch}
                onChange={(e) => setNewChatSearch(e.target.value)}
                className="pl-10 pr-4 py-2 w-full bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
            </div>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {filteredUsers.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  {newChatSearch ? "No se encontraron usuarios" : "No hay usuarios disponibles"}
                </p>
              ) : (
                filteredUsers
                  // Sort users: Direct relationships first, then requests
                  .sort((a, b) => {
                    const aIsFollower = followerIds.has(a.id);
                    const aHasChatRelationship = chatRelationships.has(a.id);
                    const aIsDirect = aIsFollower || aHasChatRelationship;
                    
                    const bIsFollower = followerIds.has(b.id);
                    const bHasChatRelationship = chatRelationships.has(b.id);
                    const bIsDirect = bIsFollower || bHasChatRelationship;
                    
                    // Direct users first (return -1 if a is direct and b is not)
                    if (aIsDirect && !bIsDirect) return -1;
                    if (!aIsDirect && bIsDirect) return 1;
                    
                    // If both have same status, sort alphabetically
                    return a.nombre.localeCompare(b.nombre);
                  })
                  .map((targetUser) => {
                    const isFollower = followerIds.has(targetUser.id);
                    const hasChatRelationship = chatRelationships.has(targetUser.id);
                    const isDirect = isFollower || hasChatRelationship;
                    
                    return (
                      <div
                        key={targetUser.id}
                        onClick={() => handleStartChat(targetUser.id, targetUser.nombre, isDirect)}
                        className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors"
                      >
                        <Avatar className="w-10 h-10">
                          <AvatarImage src={targetUser.profileImageUrl} alt={targetUser.nombre} />
                          <AvatarFallback className="bg-blue-100 dark:bg-blue-900">
                            <User className="w-4 h-4" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 dark:text-gray-100">{targetUser.nombre}</h4>
                          <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{targetUser.rol}</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              isDirect 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' 
                                : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300'
                            }`}>
                              {isDirect ? 'Directo' : 'Solicitud'}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}