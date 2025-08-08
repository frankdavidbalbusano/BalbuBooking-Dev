import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Clock, Star, Share, Edit, Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRequired } from "@/hooks/useAuthRequired";

interface Service {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  duracionMin: number;
  isActive: boolean;
}

interface Business {
  id: string;
  nombre: string;
  direccion: string;
  description: string;
  phone: string;
  tipoServicio: string;
  ofreceServicioDomicilio: boolean;
  radioCobertura: number;
  logoUrl?: string;
}

interface Review {
  id: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface UserProfile {
  id: string;
  nombre: string;
  email: string;
  phone: string;
  rol: "barbero" | "duenno" | "cliente";
  profileImageUrl?: string;
  especialidades?: string;
  experiencia?: string;
  tarifa?: number;
  business?: Business;
  services?: Service[];
  rating?: number;
  reviewsCount?: number;
  reviews?: Review[];
}

export default function UserProfile() {
  const { userId } = useParams<{ userId: string }>();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();

  const { data: userProfile, isLoading, error } = useQuery<UserProfile>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  // Add logging to see what data is coming from API
  console.log("User Profile Data:", userProfile);

  const handleShare = () => {
    if (!userProfile) return;
    
    if (navigator.share) {
      navigator.share({
        title: userProfile.business?.nombre || `${userProfile.nombre}'s Profile`,
        text: `Check out ${userProfile.nombre} on Balbu`,
        url: window.location.href
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href)
        .then(() => alert("Link copied to clipboard!"))
        .catch(() => alert("Could not copy link"));
    }
  };

  const handleCall = () => {
    if (!userProfile) return;
    const phone = userProfile.phone || userProfile.business?.phone;
    if (phone) {
      window.location.href = `tel:${phone}`;
    }
  };

  const handleMessage = () => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    // Redirect to chat with the specific user
    setLocation(`/chat/${userId}`);
  };

  const handleBookAppointment = () => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }
    // Redirect to book appointment with this barber/business
    setLocation(`/book/${userId}`);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "text-yellow-500 fill-current" : "text-gray-300"
        }`}
      />
    ));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--premium-gradient)' }}>
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--premium-gradient)' }}>
        <Card className="w-full max-w-md glass-card">
          <CardContent className="pt-6">
            <div className="text-center">
              <h2 className="text-xl font-semibold text-white mb-2">Perfil no encontrado</h2>
              <p className="text-white/80 mb-4">El perfil de usuario que buscas no existe.</p>
              <Button 
                onClick={() => setLocation("/")} 
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Volver al inicio
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isOwnProfile = user?.id === userProfile.id;
  const canEdit = isOwnProfile && (user?.rol === "barbero" || user?.rol === "duenno") && userProfile.business;
  const canBookAppointment = !isOwnProfile && (userProfile.rol === "barbero" || userProfile.rol === "duenno");

  return (
    <div className="min-h-screen" style={{ background: 'var(--premium-gradient)' }}>
      {/* Header with Back and Share */}
      <div className="glass-card border-b border-white/20 px-4 py-4 flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/")}
          className="text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleShare}
          className="text-white hover:bg-white/10"
        >
          <Share className="w-5 h-5" />
        </Button>
      </div>

      <div className="pb-32">
        {/* Main Profile Card */}
        <div className="px-4 py-6">
          <div className="glass-card p-6">
            {/* Header Section with Avatar and Info */}
            <div className="flex items-start space-x-4 mb-6">
              <Avatar className="w-16 h-16 border-2 border-white/20">
                <AvatarImage 
                  src={(userProfile as any)?.profileImageUrl || (userProfile as any)?.business?.logoUrl || (userProfile as any)?.logo_url} 
                  alt={(userProfile as any)?.nombre || (userProfile as any)?.name} 
                  className="object-cover"
                />
                <AvatarFallback className="bg-red-600 text-white text-xl font-bold">
                  {((userProfile as any)?.nombre || (userProfile as any)?.name || 'U')?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-xl font-bold text-white mb-1">
                  {(userProfile as any)?.nombre || (userProfile as any)?.name || "Usuario"}
                </h1>
                <p className="text-white/70 text-sm mb-3">
                  {(userProfile as any)?.email}
                </p>
                <div className="flex space-x-2">
                  {(userProfile as any)?.rol !== "cliente" && (
                    <Badge className="bg-red-600 hover:bg-red-700 text-white px-3 py-1">
                      {(userProfile as any)?.rol === "barbero" ? "Barbero" : "Dueño"}
                    </Badge>
                  )}
                  <Badge className="bg-green-600 hover:bg-green-700 text-white px-3 py-1">
                    Plan Gratis
                  </Badge>
                </div>
              </div>
            </div>

            {/* Stats Section */}
            <div className="flex justify-center space-x-12 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{(userProfile as any)?.followersCount || 0}</div>
                <div className="text-sm text-white/70">Seguidores</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{(userProfile as any)?.followingCount || 0}</div>
                <div className="text-sm text-white/70">Siguiendo</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">{(userProfile as any)?.reviewsCount || 0}</div>
                <div className="text-sm text-white/70">Reseñas</div>
              </div>
            </div>

            {/* Rating */}
            <div className="flex items-center justify-center space-x-1 mb-6">
              {renderStars(Math.floor((userProfile as any)?.rating || 4.5))}
              <span className="ml-2 text-lg font-medium text-white">
                {(userProfile as any)?.rating || "4.5"}
              </span>
            </div>

            {/* Description */}
            <p className="text-white/80 text-center leading-relaxed">
              {(userProfile as any)?.business?.description || 
               (userProfile as any)?.especialidades || 
               "Barbero profesional especializado en cortes clásicos y estilos modernos con años de experiencia."}
            </p>
          </div>
        </div>

        {/* About Section */}
        <div className="px-4 pb-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-3">Acerca de</h3>
            <p className="text-white/80 leading-relaxed">
              {userProfile.business?.description || 
               userProfile.especialidades || 
               `Especializado en cortes clásicos y estilos modernos con más de 10 años de experiencia.`}
            </p>
          </div>
        </div>

        {/* Services Section */}
        {userProfile.services && userProfile.services.length > 0 && (
          <div className="px-4 pb-6">
            <div className="glass-card p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Servicios</h3>
              <div className="space-y-4">
                {userProfile.services.filter(s => s.isActive).map((service) => (
                  <div key={service.id} className="flex items-center justify-between py-4 border-b border-white/10 last:border-b-0">
                    <div className="flex-1">
                      <h4 className="font-semibold text-white mb-1">{service.nombre}</h4>
                      <p className="text-sm text-white/70 mb-2">{service.descripcion}</p>
                      <div className="flex items-center text-sm text-white/60">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>{service.duracionMin} min</span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <span className="text-lg font-bold text-blue-400">${service.precio}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="px-4 pb-6">
          <div className="glass-card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <MessageCircle className="w-5 h-5 text-white/70" />
              <h3 className="text-lg font-semibold text-white">Reseñas</h3>
            </div>
            
            {/* No Reviews State */}
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-white/30 mx-auto mb-4" />
              <p className="text-white/60">No hay reseñas todavía</p>
            </div>
          </div>
        </div>

        {/* Schedule Section */}
        <div className="px-4 pb-6">
          <div className="glass-card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Clock className="w-5 h-5 text-white/70" />
              <h3 className="text-lg font-semibold text-white">Horarios</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-white/80">Lunes - Viernes</span>
                <span className="text-white font-medium">9:00 AM - 7:00 PM</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/80">Sábado</span>
                <span className="text-white font-medium">9:00 AM - 6:00 PM</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/80">Domingo</span>
                <span className="text-white font-medium">10:00 AM - 4:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons - Fixed Position at Bottom */}
        {canBookAppointment && (
          <div className="fixed bottom-20 left-0 right-0 p-4 z-10">
            <div className="flex space-x-3">
              <Button 
                onClick={handleBookAppointment}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 text-base font-medium rounded-lg flex items-center justify-center"
              >
                <span className="mr-2">📅</span>
                Reservar Cita
              </Button>
              <Button 
                onClick={handleMessage}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 text-base font-medium rounded-lg flex items-center justify-center"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Mensaje
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}