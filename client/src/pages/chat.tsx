import { useState, useEffect, useRef } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Send } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import MobileContainer from "@/components/mobile-container";

export default function Chat() {
  const [, setLocation] = useLocation();
  const { userId } = useParams();
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get chat partner info
  const { data: chatPartner } = useQuery({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  // Simple mock messages for now - in production this would use real chat backend
  const [messages, setMessages] = useState([
    {
      id: "1",
      senderId: userId,
      content: "¡Hola! Gracias por contactarme. ¿En qué puedo ayudarte?",
      timestamp: new Date(Date.now() - 10000).toISOString(),
      senderName: (chatPartner as any)?.nombre || "Barbero"
    }
  ]);

  const sendMessage = () => {
    if (!message.trim()) return;

    const newMessage = {
      id: Date.now().toString(),
      senderId: user?.id || "",
      content: message.trim(),
      timestamp: new Date().toISOString(),
      senderName: user?.nombre || "You"
    };

    setMessages(prev => [...prev, newMessage]);
    setMessage("");
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <MobileContainer>
      <div className="flex flex-col h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-md mx-auto px-4 py-4 flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="mr-3 p-0 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <Avatar className="w-10 h-10 mr-3">
              <AvatarImage src={(chatPartner as any)?.profileImageUrl} />
              <AvatarFallback>
                {(chatPartner as any)?.nombre?.charAt(0).toUpperCase() || "B"}
            </AvatarFallback>
          </Avatar>
          <div>
            <h1 className="font-semibold text-gray-900">
              {(chatPartner as any)?.business?.nombre || (chatPartner as any)?.nombre || "Chat"}
            </h1>
            <p className="text-sm text-gray-600">
              {(chatPartner as any)?.rol === "barbero" ? "Barbero" : "Business Owner"}
            </p>
          </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto space-y-4">
          <div className="max-w-md mx-auto px-4 py-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.senderId === user?.id ? "justify-end" : "justify-start"
                } mb-4`}
              >
                <div
                  className={`max-w-[70%] px-4 py-2 rounded-lg ${
                    msg.senderId === user?.id
                      ? "bg-primary text-white"
                      : "bg-white text-gray-900 border border-gray-200"
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  <p className="text-xs mt-1 opacity-70">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Message Input */}
        <div className="border-t border-gray-200 bg-white">
          <div className="max-w-md mx-auto p-4">
            <div className="flex space-x-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Escribe un mensaje..."
                className="flex-1"
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    sendMessage();
                  }
                }}
              />
              <Button 
                onClick={sendMessage}
                disabled={!message.trim()}
                className="bg-primary text-white hover:bg-primary/90"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </MobileContainer>
  );
}