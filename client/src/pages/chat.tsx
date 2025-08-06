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
  Plus
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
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

  // Mock data - replace with real data
  const [mockChatRooms, setMockChatRooms] = useState<ChatRoom[]>([
    {
      id: "1",
      partnerId: "user1",
      partnerName: "Ana García",
      partnerAvatar: "/avatars/ana.jpg",
      partnerRole: "barbero",
      lastMessage: "¡Perfecto! Te veo mañana a las 3pm",
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 30),
      unreadCount: 0,
      isActive: true
    },
    {
      id: "2", 
      partnerId: "user2",
      partnerName: "Carlos Mendez",
      partnerAvatar: "/avatars/carlos.jpg",
      partnerRole: "cliente",
      lastMessage: "¿Tienes disponibilidad para el viernes?",
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 2),
      unreadCount: 2,
      isActive: false
    }
  ]);

  const [mockChatRequests, setMockChatRequests] = useState<ChatRequest[]>([
    {
      id: "req1",
      fromUserId: "user3",
      fromUserName: "María López", 
      fromUserAvatar: "/avatars/maria.jpg",
      fromUserRole: "cliente",
      message: "Hola! Me gustaría agendar una cita contigo",
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      status: 'pending'
    }
  ]);

  const pendingRequestsCount = mockChatRequests.filter(req => req.status === 'pending').length;

  // Fetch followers for new chat
  const { data: followers = [] } = useQuery({
    queryKey: [`/api/users/${user?.id}/followers`],
    enabled: !!user?.id
  });

  const handleChatRequestAction = (requestId: string, action: 'accept' | 'reject') => {
    const request = mockChatRequests.find(r => r.id === requestId);
    if (!request) return;

    if (action === 'accept') {
      // Add to active chats
      const newChatRoom: ChatRoom = {
        id: `chat-${Date.now()}`,
        partnerId: request.fromUserId,
        partnerName: request.fromUserName,
        partnerAvatar: request.fromUserAvatar,
        partnerRole: request.fromUserRole,
        lastMessage: request.message,
        lastMessageTime: new Date(),
        unreadCount: 1,
        isActive: true
      };
      
      setMockChatRooms(prev => [newChatRoom, ...prev]);
    }
    
    // Remove from requests
    setMockChatRequests(prev => prev.filter(req => req.id !== requestId));
  };

  const handleStartChat = (userId: string, userName: string) => {
    // Check if chat already exists
    const existingChat = mockChatRooms.find(room => room.partnerId === userId);
    if (existingChat) {
      setLocation(`/chat/${userId}`);
      setShowNewChatModal(false);
      return;
    }

    // Create new chat room
    const newChatRoom: ChatRoom = {
      id: `chat-${Date.now()}`,
      partnerId: userId,
      partnerName: userName,
      partnerAvatar: undefined,
      partnerRole: "follower",
      lastMessage: "Chat iniciado",
      lastMessageTime: new Date(),
      unreadCount: 0,
      isActive: true
    };
    
    setMockChatRooms(prev => [newChatRoom, ...prev]);
    setLocation(`/chat/${userId}`);
    setShowNewChatModal(false);
    setNewChatSearch("");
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

  const filteredChatRooms = mockChatRooms.filter(room =>
    room.partnerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFollowers = (followers as any[]).filter((follower: any) =>
    follower.nombre.toLowerCase().includes(newChatSearch.toLowerCase())
  );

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
                className={`flex-1 py-3 px-4 text-center font-medium border-b-2 transition-colors ${
                  activeTab === "messages"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <MessageCircle className="w-4 h-4" />
                  <span>Mensajes</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab("requests")}
                className={`flex-1 py-3 px-4 text-center font-medium border-b-2 transition-colors relative ${
                  activeTab === "requests"
                    ? "border-blue-600 text-blue-600 dark:text-blue-400"
                    : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>Solicitudes</span>
                  {pendingRequestsCount > 0 && (
                    <Badge variant="destructive" className="h-5 min-w-5 text-xs">
                      {pendingRequestsCount}
                    </Badge>
                  )}
                </div>
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <div className="p-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder={activeTab === "messages" ? "Buscar conversaciones..." : "Buscar solicitudes..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-full bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
            </div>
          </div>

          {/* Content based on active tab */}
          {activeTab === "messages" ? (
            /* Chat Messages List */
            <div className="bg-white dark:bg-gray-800">
              {filteredChatRooms.length === 0 ? (
                <div className="text-center py-12">
                  <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No hay conversaciones</h3>
                  <p className="text-gray-500 dark:text-gray-400">Inicia un chat nuevo para comenzar</p>
                </div>
              ) : (
                filteredChatRooms.map((room) => (
                  <div
                    key={room.id}
                    onClick={() => setLocation(`/chat/${room.partnerId}`)}
                    className="px-4 py-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={room.partnerAvatar} alt={room.partnerName} />
                          <AvatarFallback className="bg-blue-100 dark:bg-blue-900">
                            <User className="w-5 h-5" />
                          </AvatarFallback>
                        </Avatar>
                        {room.isActive && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium text-gray-900 dark:text-gray-100 truncate">{room.partnerName}</h4>
                          <span className="text-xs text-gray-500">{formatTime(room.lastMessageTime)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{room.lastMessage}</p>
                          {room.unreadCount > 0 && (
                            <Badge variant="destructive" className="ml-2 h-5 min-w-5 text-xs">
                              {room.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 capitalize mt-1">{room.partnerRole}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            /* Chat Requests List */
            <div className="bg-white dark:bg-gray-800">
              {mockChatRequests.filter(req => req.status === 'pending').length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No hay solicitudes</h3>
                  <p className="text-gray-500 dark:text-gray-400">Las nuevas solicitudes aparecerán aquí</p>
                </div>
              ) : (
                mockChatRequests
                  .filter(req => req.status === 'pending')
                  .filter(req => req.fromUserName.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map((request) => (
                    <Card key={request.id} className="m-4 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600">
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3">
                          <Avatar className="w-12 h-12">
                            <AvatarImage src={request.fromUserAvatar} alt={request.fromUserName} />
                            <AvatarFallback className="bg-blue-100 dark:bg-blue-900">
                              <User className="w-5 h-5" />
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-medium text-gray-900 dark:text-gray-100">{request.fromUserName}</h4>
                              <span className="text-xs text-gray-500">{formatTime(request.timestamp)}</span>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize mb-2">{request.fromUserRole}</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">{request.message}</p>
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                onClick={() => handleChatRequestAction(request.id, 'accept')}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2"
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Aceptar
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleChatRequestAction(request.id, 'reject')}
                                className="border-red-200 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 px-4 py-2"
                              >
                                <X className="w-4 h-4 mr-1" />
                                Rechazar
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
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
        <DialogContent className="max-w-md bg-white dark:bg-gray-800">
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
                placeholder="Buscar en tus seguidores..."
                value={newChatSearch}
                onChange={(e) => setNewChatSearch(e.target.value)}
                className="pl-10 pr-4 py-2 w-full bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
            </div>
            <div className="max-h-60 overflow-y-auto space-y-2">
              {filteredFollowers.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  {newChatSearch ? "No se encontraron seguidores" : "No tienes seguidores"}
                </p>
              ) : (
                filteredFollowers.map((follower) => (
                  <div
                    key={follower.id}
                    onClick={() => handleStartChat(follower.id, follower.nombre)}
                    className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors"
                  >
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={follower.profileImageUrl} alt={follower.nombre} />
                      <AvatarFallback className="bg-blue-100 dark:bg-blue-900">
                        <User className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">{follower.nombre}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{follower.rol}</p>
                    </div>
                    <MessageCircle className="w-5 h-5 text-blue-600" />
                  </div>
                ))
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}