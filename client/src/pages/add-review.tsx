import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRequired } from "@/hooks/useAuthRequired";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function AddReview() {
  const { userId } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { requireAuth } = useAuthRequired();
  const { toast } = useToast();
  
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: userProfile, isLoading } = useQuery({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  const handleSubmitReview = async () => {
    if (!user) {
      requireAuth(() => {}, "Necesitas una cuenta para escribir reviews");
      return;
    }

    if (rating === 0) {
      toast({
        title: "Calificación requerida",
        description: "Por favor selecciona una calificación",
        variant: "destructive",
      });
      return;
    }

    if (!comment.trim()) {
      toast({
        title: "Comentario requerido",
        description: "Por favor escribe un comentario",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiRequest("POST", `/api/barbers/${userId}/reviews`, {
        rating,
        comment: comment.trim(),
        clientId: user.id,
        clientName: user.nombre,
      });

      if (response.ok) {
        toast({
          title: "Review enviada",
          description: "Tu review ha sido publicada exitosamente",
        });
        
        // Invalidate reviews query
        queryClient.invalidateQueries({ queryKey: ["/api/barbers", userId, "reviews"] });
        
        // Go back to user profile
        setLocation(`/user/${userId}`);
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      toast({
        title: "Error al enviar review",
        description: "No se pudo publicar tu review. Intenta de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Usuario no encontrado</h2>
          <Button onClick={() => setLocation("/")}>Volver al inicio</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white px-6 py-4 flex items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation(`/user/${userId}`)}
          className="mr-3 p-0 text-white hover:bg-blue-700"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-semibold text-lg">Escribir Review</h1>
      </div>

      <div className="px-6 py-6">
        {/* User Info */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center overflow-hidden">
                {userProfile.profileImageUrl ? (
                  <img 
                    src={userProfile.profileImageUrl} 
                    alt={userProfile.nombre} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xl font-bold text-gray-600">
                    {userProfile.nombre.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{userProfile.nombre}</h2>
                <p className="text-gray-600">
                  {userProfile.rol === "barbero" ? "Barbero" : "Dueño"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Rating Section */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tu Calificación</h3>
            <div className="flex items-center space-x-2 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => setRating(star)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`w-8 h-8 transition-colors ${
                      star <= rating 
                        ? "text-yellow-400 fill-current" 
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <p className="text-sm text-gray-600">
              {rating === 0 && "Selecciona una calificación"}
              {rating === 1 && "Malo"}
              {rating === 2 && "Regular"}
              {rating === 3 && "Bueno"}
              {rating === 4 && "Muy bueno"}
              {rating === 5 && "Excelente"}
            </p>
          </CardContent>
        </Card>

        {/* Comment Section */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tu Comentario</h3>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Comparte tu experiencia con este barbero..."
              rows={4}
              className="w-full"
            />
            <p className="text-sm text-gray-500 mt-2">
              {comment.length}/500 caracteres
            </p>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <Button
          onClick={handleSubmitReview}
          disabled={isSubmitting || rating === 0 || !comment.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
        >
          {isSubmitting ? "Enviando..." : "Publicar Review"}
        </Button>
      </div>
    </div>
  );
}