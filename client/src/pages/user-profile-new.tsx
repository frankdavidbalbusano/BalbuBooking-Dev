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
  descripcion: string;
  telefono: string;
  tipoServicio: string;
  ofreceServicioDomicilio: boolean;
  radioDomicilio: number;
  imagen?: string;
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
  telefono: string;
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
  useAuthRequired();
  const { userId } = useParams<{ userId: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: userProfile, isLoading, error } = useQuery<UserProfile>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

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
    const phone = userProfile.telefono || userProfile.business?.telefono;
    if (phone) {
      window.location.href = `tel:${phone}`;
    }
  };

  const handleMessage = () => {
    setLocation(`/chat/${userId}`);
  };

  const handleBookAppointment = () => {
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
      {/* Header */}
      <div className="glass-card border-b border-white/20 px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="text-white hover:bg-white/10"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Avatar className="w-10 h-10 border-2 border-white/20">
            <AvatarImage 
              src={userProfile.profileImageUrl} 
              alt={userProfile.nombre} 
              className="object-cover"
            />
            <AvatarFallback className="bg-white/20 text-white font-bold">
              {userProfile.nombre?.charAt(0)?.toUpperCase() || 'U'}
            </AvatarFallback>
          </Avatar>
          <h1 className="font-semibold text-lg text-white">
            {userProfile.nombre}
          </h1>
        </div>
        <div className="flex items-center space-x-2">
          {canEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/business-profile-edit")}
              className="text-white hover:bg-white/10"
            >
              <Edit className="w-5 h-5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="text-white hover:bg-white/10"
          >
            <Share className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="pb-20">
        {/* Business Info Header */}
        {userProfile.business && (
          <div className="px-4 py-6">
            <div className="glass-card p-6">
              <div className="flex items-start space-x-4 mb-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage 
                    src={userProfile.business.imagen} 
                    alt={userProfile.business.nombre} 
                    className="object-cover"
                  />
                  <AvatarFallback className="bg-white/20 text-white text-xl font-bold">
                    {userProfile.business.nombre?.substring(0, 2)?.toUpperCase() || 'B'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-white mb-1">
                    {userProfile.business.nombre}
                  </h2>
                  {userProfile.rol !== "cliente" && (
                    <Badge variant="secondary" className="mb-3">
                      {userProfile.rol === "barbero" ? "Barbero" : "Dueño"}
                    </Badge>
                  )}
                  <div className="flex items-center space-x-1 mb-2">
                    {renderStars(Math.floor(userProfile.rating || 4.5))}
                    <span className="ml-2 text-sm font-medium text-white/80">
                      {userProfile.rating || "4.5"} ({userProfile.reviewsCount || 2} reseñas)
                    </span>
                  </div>
                  <div className="flex items-center text-sm text-white/70">
                    <MapPin className="w-4 h-4 mr-1" />
                    <span>{userProfile.business.direccion}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* About Section */}
        <div className="px-4 pb-6">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-3">Acerca de</h3>
            <p className="text-white/80 leading-relaxed">
              {userProfile.business?.descripcion || 
               userProfile.especialidades || 
               `Especializado en cortes clásicos y estilos modernos con ${userProfile.experiencia || "más de 10"} años de experiencia.`}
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

        {/* Action Buttons */}
        <div className="px-4 pb-6">
          <div className="space-y-3">
            {canBookAppointment && (
              <Button 
                onClick={handleBookAppointment}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-4 text-base font-medium"
              >
                Reservar Cita
              </Button>
            )}
            
            <div className="grid grid-cols-2 gap-3">
              <Button 
                onClick={handleCall}
                variant="outline"
                className="flex items-center justify-center py-3 border-white/20 text-white hover:bg-white/10"
              >
                <Phone className="w-4 h-4 mr-2" />
                Llamar
              </Button>
              <Button 
                onClick={handleMessage}
                variant="outline"
                className="flex items-center justify-center py-3 border-white/20 text-white hover:bg-white/10"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Mensaje
              </Button>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="px-4 pb-6">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">
                Reseñas ({userProfile.reviewsCount || 2})
              </h3>
              {!isOwnProfile && (
                <Button variant="outline" size="sm" className="border-white/20 text-white hover:bg-white/10">
                  Agregar Reseña
                </Button>
              )}
            </div>
            
            {/* Sample Reviews */}
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-white/20 text-white">C1</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-medium text-white">Carlos M.</span>
                    <div className="flex">
                      {renderStars(5)}
                    </div>
                  </div>
                  <p className="text-sm text-white/70">
                    Excelente servicio, muy profesional y el corte quedó perfecto. Lo recomiendo.
                  </p>
                  <span className="text-xs text-white/50">Hace 2 días</span>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-white/20 text-white">M2</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-medium text-white">María G.</span>
                    <div className="flex">
                      {renderStars(4)}
                    </div>
                  </div>
                  <p className="text-sm text-white/70">
                    Muy buena atención, ambiente agradable y precio justo.
                  </p>
                  <span className="text-xs text-white/50">Hace 1 semana</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}