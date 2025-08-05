import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Send, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export default function Chat() {
  const [, setLocation] = useLocation();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const queryClient = useQueryClient();

  // Fetch conversations
  const { data: conversations = [], isLoading } = useQuery({
    queryKey: ["/api/chat/conversations"],
  });

  // Fetch messages for selected conversation
  const { data: messages = [] } = useQuery({
    queryKey: ["/api/chat/conversations", selectedConversation, "messages"],
    enabled: !!selectedConversation,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { conversationId: string; message: string }) => {
      return apiRequest("POST", `/api/chat/conversations/${data.conversationId}/messages`, {
        message: data.message,
        messageType: "text"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ 
        queryKey: ["/api/chat/conversations", selectedConversation, "messages"] 
      });
      setMessageText("");
    },
  });

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedConversation) return;
    
    sendMessageMutation.mutate({
      conversationId: selectedConversation,
      message: messageText
    });
  };

  // Separate conversations by type
  const appointmentConversations = conversations.filter((conv: any) => conv.appointmentId);
  const requestConversations = conversations.filter((conv: any) => !conv.appointmentId);

  if (selectedConversation) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Chat Header */}
        <div className="bg-blue-600 text-white px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedConversation(null)}
              className="p-2 text-white hover:bg-blue-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center space-x-3">
              <Avatar className="w-8 h-8">
                <AvatarImage src="/api/placeholder/32/32" />
                <AvatarFallback>BR</AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-lg font-semibold">Barbero Name</h1>
                <p className="text-sm text-blue-100">En línea</p>
              </div>
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message: any) => (
            <div
              key={message.id}
              className={`flex ${message.senderId === "user-1" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.senderId === "user-1"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-900 shadow-sm"
                }`}
              >
                <p className="text-sm">{message.message}</p>
                <p className={`text-xs mt-1 ${
                  message.senderId === "user-1" ? "text-blue-100" : "text-gray-500"
                }`}>
                  {new Date(message.creadoEn).toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Message Input */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <Input
              placeholder="Escribe un mensaje..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
              className="flex-1"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!messageText.trim() || sendMessageMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="p-2 text-white hover:bg-blue-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">Mensajes</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" className="p-2 text-white hover:bg-blue-700">
            <Search className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="sm" className="p-2 text-white hover:bg-blue-700">
            <Filter className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Chat Tabs */}
      <div className="px-4 pt-4">
        <Tabs defaultValue="citas" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="citas">Citas ({appointmentConversations.length})</TabsTrigger>
            <TabsTrigger value="solicitudes">Solicitudes ({requestConversations.length})</TabsTrigger>
          </TabsList>
          
          <TabsContent value="citas" className="mt-4">
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full"></div>
                </div>
              ) : appointmentConversations.length > 0 ? (
                appointmentConversations.map((conversation: any) => (
                  <div
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation.id)}
                    className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src="/api/placeholder/48/48" />
                        <AvatarFallback>BR</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-gray-900">Barbero Name</h3>
                          <span className="text-xs text-gray-500">
                            {new Date(conversation.lastMessageAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">Cita confirmada para mañana</p>
                        <div className="flex items-center justify-between mt-2">
                          <Badge variant="outline" className="text-xs">Cita directa</Badge>
                          <span className="text-xs text-blue-600 font-medium">2 mensajes nuevos</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No hay mensajes de citas</h3>
                  <p className="text-gray-600">Los mensajes relacionados con tus citas aparecerán aquí</p>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="solicitudes" className="mt-4">
            <div className="space-y-3">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full"></div>
                </div>
              ) : requestConversations.length > 0 ? (
                requestConversations.map((conversation: any) => (
                  <div
                    key={conversation.id}
                    onClick={() => setSelectedConversation(conversation.id)}
                    className="bg-white rounded-lg p-4 shadow-sm border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-12 h-12">
                        <AvatarImage src="/api/placeholder/48/48" />
                        <AvatarFallback>BR</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold text-gray-900">Cliente Name</h3>
                          <span className="text-xs text-gray-500">
                            {new Date(conversation.lastMessageAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">Solicitud de consulta</p>
                        <div className="flex items-center justify-between mt-2">
                          <Badge variant="secondary" className="text-xs">Solicitud pendiente</Badge>
                          <span className="text-xs text-blue-600 font-medium">1 mensaje nuevo</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No hay solicitudes</h3>
                  <p className="text-gray-600">Las solicitudes de mensajes aparecerán aquí</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}