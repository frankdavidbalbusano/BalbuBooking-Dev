import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Search,
  MessageCircle,
  Clock,
  Users,
  User,
  Check,
  X
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";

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
  const [activeTab, setActiveTab] = useState<"messages" | "requests">("messages");
  const [searchQuery, setSearchQuery] = useState("");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pageTitle = usePageTitle();

  // Fetch followers for starting new chats
  const { data: followers = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "followers"],
    enabled: !!user?.id
  }) as { data: any[] };

  const { data: following = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id
  }) as { data: any[] };

  // Mock data for chat rooms - in production this would come from a real chat service
  const mockChatRooms: ChatRoom[] = [
    {
      id: "1",
      partnerId: "partner1",
      partnerName: "Miguel Rodriguez",
      partnerAvatar: undefined,
      partnerRole: "barbero",
      lastMessage: "Perfecto, nos vemos mañana a las 2pm",
      lastMessageTime: new Date(Date.now() - 3600000), // 1 hour ago
      unreadCount: 2,
      isActive: true
    },
    {
      id: "2", 
      partnerId: "partner2",
      partnerName: "Carlos Mendez",
      partnerAvatar: undefined,
      partnerRole: "duenno",
      lastMessage: "Gracias por tu interés en nuestros servicios",
      lastMessageTime: new Date(Date.now() - 86400000), // 1 day ago
      unreadCount: 0,
      isActive: true
    }
  ];

  // Mock data for chat requests
  const mockChatRequests: ChatRequest[] = [
    {
      id: "req1",
      fromUserId: "user1",
      fromUserName: "Ana Martinez",
      fromUserAvatar: undefined,
      fromUserRole: "cliente",
      message: "Hola! Me gustaría agendar una cita contigo",
      timestamp: new Date(Date.now() - 1800000), // 30 min ago
      status: 'pending'
    },
    {
      id: "req2",
      fromUserId: "user2", 
      fromUserName: "Pedro Silva",
      fromUserAvatar: undefined,
      fromUserRole: "cliente",
      message: "¿Tienes disponibilidad para el fin de semana?",
      timestamp: new Date(Date.now() - 7200000), // 2 hours ago
      status: 'pending'
    }
  ];

  // Mutations for handling chat requests
  const acceptRequestMutation = useMutation({
    mutationFn: async (requestId: string) => {
      // In production, this would accept the chat request
      return { success: true };
    },
    onSuccess: () => {
      // Refresh chat data
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
    }
  });

  const rejectRequestMutation = useMutation({
    mutationFn: async (requestId: string) => {
      // In production, this would reject the chat request
      return { success: true };
    },
    onSuccess: () => {
      // Refresh chat data
      queryClient.invalidateQueries({ queryKey: ["/api/chats"] });
    }
  });

  const handleStartChat = (userId: string, userName: string) => {
    // For followers, start chat directly
    // For following users, send chat request
    const isFollower = followers.some(f => f.id === userId);
    
    if (isFollower) {
      // Start chat directly
      setLocation(`/chat/${userId}`);
    } else {
      // Send chat request (this would be a real API call)
      console.log(`Sending chat request to ${userName}`);
      // In production: sendChatRequestMutation.mutate(userId);
    }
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

  const filteredFollowers = followers.filter(follower =>
    follower.nombre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFollowing = following.filter(followed =>
    followed.nombre.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <DynamicHeader title={pageTitle} scrollContainerRef={scrollContainerRef} />
      <div ref={scrollContainerRef} className="min-h-screen bg-gray-50 pb-20 pt-16">
        <div className="max-w-md mx-auto">
          {/* Search Bar */}
          <div className="p-4 bg-white border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Buscar conversaciones..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 w-full"
              />
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={(value: any) => setActiveTab(value)} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white border-b border-gray-200 rounded-none">
              <TabsTrigger value="messages" className="relative">
                <MessageCircle className="w-4 h-4 mr-2" />
                Mensajes
                {mockChatRooms.filter(room => room.unreadCount > 0).length > 0 && (
                  <Badge variant="destructive" className="ml-2 h-5 min-w-5 text-xs">
                    {mockChatRooms.reduce((total, room) => total + room.unreadCount, 0)}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="requests" className="relative">
                <Clock className="w-4 h-4 mr-2" />
                Solicitudes
                {mockChatRequests.filter(req => req.status === 'pending').length > 0 && (
                  <Badge variant="destructive" className="ml-2 h-5 min-w-5 text-xs">
                    {mockChatRequests.filter(req => req.status === 'pending').length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Messages Tab */}
            <TabsContent value="messages" className="mt-0">
              <div className="space-y-0">
                {/* Active Chats */}
                {mockChatRooms.length > 0 && (
                  <div className="bg-white">
                    <div className="px-4 py-3 border-b border-gray-100">
                      <h3 className="font-medium text-gray-900">Conversaciones activas</h3>
                    </div>
                    {mockChatRooms.map((room) => (
                      <div
                        key={room.id}
                        onClick={() => setLocation(`/chat/${room.partnerId}`)}
                        className="px-4 py-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <Avatar className="w-12 h-12">
                              <AvatarImage src={room.partnerAvatar} alt={room.partnerName} />
                              <AvatarFallback className="bg-blue-100 text-blue-600">
                                <User className="w-5 h-5" />
                              </AvatarFallback>
                            </Avatar>
                            {room.isActive && (
                              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-medium text-gray-900 truncate">{room.partnerName}</h4>
                              <span className="text-xs text-gray-500">{formatTime(room.lastMessageTime)}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-gray-600 truncate">{room.lastMessage}</p>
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
                    ))}
                  </div>
                )}

                {/* Start New Chat Section */}
                <div className="bg-white mt-4">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <h3 className="font-medium text-gray-900 flex items-center">
                      <Users className="w-4 h-4 mr-2 text-blue-600" />
                      Iniciar nueva conversación
                    </h3>
                  </div>

                  {/* Followers - can chat directly */}
                  {filteredFollowers.length > 0 && (
                    <div>
                      <div className="px-4 py-2 bg-gray-50">
                        <h4 className="text-sm font-medium text-gray-700">Tus seguidores</h4>
                      </div>
                      {filteredFollowers.map((follower) => (
                        <div
                          key={follower.id}
                          onClick={() => handleStartChat(follower.id, follower.nombre)}
                          className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={follower.profileImageUrl} alt={follower.nombre} />
                              <AvatarFallback className="bg-green-100 text-green-600">
                                <User className="w-4 h-4" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{follower.nombre}</h4>
                              <p className="text-sm text-gray-500 capitalize">{follower.rol}</p>
                            </div>
                            <MessageCircle className="w-5 h-5 text-blue-600" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Following - send chat request */}
                  {filteredFollowing.length > 0 && (
                    <div>
                      <div className="px-4 py-2 bg-gray-50">
                        <h4 className="text-sm font-medium text-gray-700">Usuarios que sigues</h4>
                        <p className="text-xs text-gray-500">Se enviará como solicitud</p>
                      </div>
                      {filteredFollowing.map((followed) => (
                        <div
                          key={followed.id}
                          onClick={() => handleStartChat(followed.id, followed.nombre)}
                          className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors"
                        >
                          <div className="flex items-center space-x-3">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={followed.profileImageUrl} alt={followed.nombre} />
                              <AvatarFallback className="bg-purple-100 text-purple-600">
                                <User className="w-4 h-4" />
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h4 className="font-medium text-gray-900">{followed.nombre}</h4>
                              <p className="text-sm text-gray-500 capitalize">{followed.rol}</p>
                            </div>
                            <Clock className="w-5 h-5 text-purple-600" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {filteredFollowers.length === 0 && filteredFollowing.length === 0 && (
                    <div className="px-4 py-8 text-center">
                      <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">No hay usuarios disponibles para chat</p>
                      <p className="text-sm text-gray-400 mt-1">Sigue a otros usuarios para poder chatear</p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Requests Tab */}
            <TabsContent value="requests" className="mt-0">
              <div className="bg-white">
                {mockChatRequests.length > 0 ? (
                  mockChatRequests.map((request) => (
                    <div key={request.id} className="px-4 py-4 border-b border-gray-100">
                      <div className="flex items-start space-x-3">
                        <Avatar className="w-12 h-12">
                          <AvatarImage src={request.fromUserAvatar} alt={request.fromUserName} />
                          <AvatarFallback className="bg-orange-100 text-orange-600">
                            <User className="w-5 h-5" />
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-2">
                            <h4 className="font-medium text-gray-900">{request.fromUserName}</h4>
                            <span className="text-xs text-gray-500">{formatTime(request.timestamp)}</span>
                          </div>
                          <p className="text-sm text-gray-500 capitalize mb-2">{request.fromUserRole}</p>
                          <p className="text-sm text-gray-700 mb-3">{request.message}</p>
                          
                          {request.status === 'pending' && (
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                onClick={() => acceptRequestMutation.mutate(request.id)}
                                disabled={acceptRequestMutation.isPending}
                                className="bg-green-600 hover:bg-green-700 text-white"
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Aceptar
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => rejectRequestMutation.mutate(request.id)}
                                disabled={rejectRequestMutation.isPending}
                                className="border-red-300 text-red-600 hover:bg-red-50"
                              >
                                <X className="w-4 h-4 mr-1" />
                                Rechazar
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-8 text-center">
                    <Clock className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No tienes solicitudes de chat</p>
                    <p className="text-sm text-gray-400 mt-1">Las solicitudes aparecerán aquí</p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}