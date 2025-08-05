import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ChatButtonProps {
  barberId: string;
  barberName: string;
  appointmentId?: string;
  disabled?: boolean;
  className?: string;
}

export default function ChatButton({ 
  barberId, 
  barberName, 
  appointmentId, 
  disabled = false,
  className 
}: ChatButtonProps) {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);

  const createConversationMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/chat/conversations", {
        barberId,
        appointmentId
      });
      return response.json();
    },
    onSuccess: (data) => {
      setLocation(`/chat?conversation=${data.conversationId}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo iniciar la conversación",
        variant: "destructive",
      });
    }
  });

  const handleStartChat = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Inicia sesión",
        description: "Debes iniciar sesión para enviar mensajes",
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }

    if (user?.rol !== "cliente") {
      toast({
        title: "No autorizado",
        description: "Solo los clientes pueden iniciar conversaciones",
        variant: "destructive",
      });
      return;
    }

    // Check if user has an appointment with this barber
    if (!appointmentId) {
      toast({
        title: "Reserva requerida",
        description: `Necesitas tener una cita con ${barberName} para poder enviar mensajes`,
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    try {
      await createConversationMutation.mutateAsync();
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Button
      onClick={handleStartChat}
      disabled={disabled || isCreating || createConversationMutation.isPending}
      variant="outline"
      size="sm"
      className={`flex items-center space-x-2 ${className}`}
    >
      <MessageCircle className="w-4 h-4" />
      <span>
        {isCreating || createConversationMutation.isPending 
          ? "Iniciando..." 
          : "Mensaje"
        }
      </span>
    </Button>
  );
}