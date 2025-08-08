import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Clock, Star, Share, Edit, Calendar, MessageCircle, Heart, Phone, UserPlus, UserMinus, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRequired } from "@/hooks/useAuthRequired";
import FollowButton from "@/components/follow-button";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMemo } from "react";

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
  logoUrl?: string;
}

interface UserProfile {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: "barbero" | "duenno" | "cliente";
  profileImageUrl?: string;
  // Barber specific
  especialidades?: string;
  experiencia?: string;
  tarifa?: number;
  business?: Business;
  services?: Service[];
  // Ratings
  rating?: number;
  reviewsCount?: number;
}

export default function UserProfile() {
  const { userId } = useParams();
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { requireAuth } = useAuthRequired();



  const { data: userProfile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  // Direct query to check if current user follows this profile user
  const { data: isFollowingData, refetch: refetchFollowing } = useQuery<boolean>({
    queryKey: ["/api/users", userId, "is-following"],
    queryFn: async () => {
      try {
        const sessionId = localStorage.getItem('sessionId') || 'default-session';
        const response = await fetch(`/api/users/${userId}/is-following`, {
          credentials: "include",
          headers: {
            'x-session-id': sessionId,
          },
        });
        
        if (!response.ok) {
          return false;
        }
        
        const data = await response.json();
        return data.isFollowing || false;
      } catch (error) {
        console.error('Error fetching is-following:', error);
        return false;
      }
    },
    enabled: !!userId && !!user?.id,
    staleTime: 0, // Always consider data stale to force refresh
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes (v5 syntax)
    refetchOnMount: "always", // Always refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window gains focus
  });



  // Get barber details to get barberId for availability status
  const { data: barberDetails } = useQuery<any>({
    queryKey: [`/api/barbers/user/${userId}`],
    enabled: !!userId && (userProfile?.rol === "barbero" || userProfile?.rol === "duenno"),
  });

  // Get user reviews
  const { data: userReviews } = useQuery<any[]>({
    queryKey: [`/api/users/${userId}/reviews`],
    enabled: !!userId && (userProfile?.rol === "barbero" || userProfile?.rol === "duenno"),
  });

  // Get followers and following data
  const { data: followersData } = useQuery<any[]>({
    queryKey: ["/api/users", userId, "followers"],
    enabled: !!userId
  });

  const { data: followingData } = useQuery<any[]>({
    queryKey: ["/api/users", userId, "following"],
    enabled: !!userId
  });

  // Get dynamic availability status
  const { data: availabilityStatus } = useQuery<{
    status: string;
    color: string;
    message: string;
    nextAvailable?: string;
    isAvailable: boolean;
  }>({
    queryKey: [`/api/barbers/${barberDetails?.id}/availability-status`],
    enabled: !!barberDetails?.id,
    refetchInterval: 60000, // Refresh every minute
  });

  // Follow/unfollow mutation with optimistic updates
  const followMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      const isCurrentlyFollowing = isFollowingData;
      const method = isCurrentlyFollowing ? "DELETE" : "POST";
      
      console.log('👥 Follow mutation starting:', { 
        targetUserId, 
        isCurrentlyFollowing, 
        method,
        currentUserId: user?.id 
      });
      
      return apiRequest(method, `/api/users/${targetUserId}/follow`);
    },
    onSuccess: (data, targetUserId) => {
      console.log('👥 Follow mutation successful, invalidating queries');
      
      // Update the cache directly with the new follow state
      const isCurrentlyFollowing = isFollowingData;
      const newFollowState = !isCurrentlyFollowing;
      
      // Update follow state immediately in cache
      queryClient.setQueryData(["/api/users", targetUserId, "is-following"], newFollowState);
      
      console.log('👥 Cache updated with new state:', newFollowState);
      
      // Invalidate ALL relevant queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] }); // Update main posts feed
      
      // Force immediate refetch of following state
      setTimeout(() => {
        console.log('👥 Forcing refetch of following state');
        refetchFollowing();
      }, 100);
    },
    onError: (error, targetUserId) => {
      console.error("👥 Error in follow mutation:", error);
    },
  });

  console.log('🔍 UserProfile Debug:', {
    currentUser: user?.id,
    profileUser: userProfile?.id,
    isOwnProfile: user?.id === userProfile?.id,
    shouldShowFollow: user && userProfile && user.id !== userProfile.id,
    isFollowing: isFollowingData
  });

  const handleBookAppointment = () => {
    requireAuth(() => {
      setLocation(`/book-appointment/${userId}`);
    }, "Para reservar citas necesitas una cuenta");
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${userProfile?.nombre} - Balbu`,
          text: `Conoce a ${userProfile?.nombre} en Balbu`,
          url: window.location.href,
        });
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.href);
      }
    } catch (error) {
      console.log("Error sharing:", error);
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(window.location.href);
      } catch (clipboardError) {
        console.log("Error copying to clipboard:", clipboardError);
      }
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
          <p className="text-gray-600 mb-4">No se pudo encontrar este perfil</p>
          <Button onClick={() => setLocation("/")}>Volver al inicio</Button>
        </div>
      </div>
    );
  }

  const isBarberOrOwner = userProfile.rol === "barbero" || userProfile.rol === "duenno";
  const canBook = user?.rol === "cliente" && isBarberOrOwner;

  return (
    <div className="min-h-screen bg-black">
      {/* Hero Section with Business Background */}
      <div className="relative h-80 overflow-hidden">
        {/* Business Background Image */}
        {isBarberOrOwner && (userProfile.business?.imagen || userProfile.business?.logoUrl) ? (
          <>
            <div className="absolute inset-0">
              <img 
                src={userProfile.business.imagen || userProfile.business.logoUrl} 
                alt={userProfile.business?.nombre}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/80"></div>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-b from-red-600 via-red-700 to-black"></div>
        )}

        {/* Header Controls */}
        <div className="absolute top-0 left-0 right-0 z-20 pt-12">
          <div className="flex items-center justify-between px-6 py-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="p-2 text-white hover:text-white/80 hover:bg-white/20 rounded-full backdrop-blur-sm"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            
            <div className="flex items-center space-x-2">
              {/* Follow Button - only show for other users when authenticated */}
              {user && userProfile && user.id !== userProfile.id && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    console.log('🔄 Follow button clicked:', { 
                      currentUser: user.id, 
                      profileUser: userProfile.id, 
                      isFollowing: isFollowingData 
                    });
                    try {
                      requireAuth(() => {
                        followMutation.mutate(userProfile.id);
                      });
                    } catch (error) {
                      console.log("Authentication required");
                    }
                  }}
                  disabled={followMutation.isPending}
                  className={`p-2 rounded-full backdrop-blur-sm transition-colors hover:bg-white/20 ${
                    isFollowingData 
                      ? 'text-blue-400 hover:text-blue-300' 
                      : 'text-white hover:text-white/80'
                  }`}
                >
                  {followMutation.isPending ? (
                    <div className="w-5 h-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  ) : isFollowingData ? (
                    <UserMinus className="w-5 h-5" />
                  ) : (
                    <UserPlus className="w-5 h-5" />
                  )}
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="p-2 text-white hover:text-white/80 hover:bg-white/20 rounded-full backdrop-blur-sm"
              >
                <Share className="w-5 h-5" />
              </Button>

              {/* Edit Icon - only for profile owner */}
              {user && userProfile && user.id === userProfile.id && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLocation("/business-profile-edit")}
                  className="p-2 text-white hover:text-white/80 hover:bg-white/20 rounded-full backdrop-blur-sm"
                >
                  <Edit className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Business Info Overlay */}
        {isBarberOrOwner && userProfile.business && (
          <div className="absolute bottom-6 left-6 right-6 z-10">
            <h3 className="text-white font-bold text-xl mb-1 drop-shadow-lg">
              {userProfile.business.nombre}
            </h3>
            {userProfile.business.direccion && (
              <div className="flex items-center text-white/90 text-sm">
                <MapPin className="w-4 h-4 mr-1" />
                <span className="drop-shadow-lg">{userProfile.business.direccion}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* User Profile Content */}
      <div className="relative -mt-20 z-10 px-6 pb-24">
        {/* Profile Card */}
        <div className="bg-black/90 backdrop-blur-xl rounded-3xl border border-white/10 p-6 mb-6">
          {/* Profile Avatar */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-4">
              <Avatar className="w-20 h-20 border-4 border-white/20 shadow-xl">
                <AvatarImage src={userProfile.profileImageUrl} alt={userProfile.nombre} />
                <AvatarFallback className="bg-gradient-to-br from-red-500 to-red-700 text-white text-2xl font-bold">
                  {userProfile.nombre.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-white mb-1">
                  {userProfile.nombre}
                </h1>
                <p className="text-white/70 text-sm mb-2">
                  {userProfile.email}
                </p>
                
                {/* Role Badge */}
                {userProfile.rol !== "cliente" && (
                  <div className="flex flex-wrap gap-2">
                    <Badge className="bg-gradient-to-r from-red-500 to-red-600 text-white px-3 py-1 text-xs font-medium">
                      {userProfile.rol === "barbero" ? "Barbero" : "Propietario"}
                    </Badge>
                    {userProfile.rol === "barbero" && (
                      <Badge className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-3 py-1 text-xs font-medium">
                        Plan Gratis
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {followersData?.length || 0}
              </div>
              <div className="text-sm text-white/70">Seguidores</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {followingData?.length || 0}
              </div>
              <div className="text-sm text-white/70">Siguiendo</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">
                {userProfile.reviewsCount || 0}
              </div>
              <div className="text-sm text-white/70">Reseñas</div>
            </div>
          </div>

          {/* Rating */}
          <div className="flex items-center justify-center mb-4">
            <div className="flex items-center bg-white/10 rounded-full px-4 py-2">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-4 h-4 ${i < Math.floor(userProfile.rating || 4.5) ? 'text-yellow-400 fill-current' : 'text-white/30'}`} 
                />
              ))}
              <span className="ml-2 text-white font-medium text-sm">
                {userProfile.rating || "4.5"}
              </span>
            </div>
          </div>

          {/* About Text */}
          <p className="text-white/80 text-center leading-relaxed">
            {userProfile.especialidades || 
             `Barbero profesional especializado en cortes clásicos y estilos modernos con años de experiencia.`}
          </p>
        </div>

        {/* Contact Information */}
        {(userProfile.telefono || userProfile.business?.direccion) && (
          <div className="bg-black/90 backdrop-blur-xl rounded-3xl border border-white/10 p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Phone className="w-5 h-5 mr-2 text-red-400" />
              Información de Contacto
            </h3>
            <div className="space-y-4">
              {userProfile.telefono && (
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Teléfono</span>
                  <span className="font-medium text-white">{userProfile.telefono}</span>
                </div>
              )}
              {userProfile.business?.direccion && (
                <div className="flex items-start justify-between">
                  <span className="text-white/70">Ubicación</span>
                  <span className="font-medium text-white text-right">{userProfile.business.direccion}</span>
                </div>
              )}
              {userProfile.business?.ofreceServicioDomicilio && (
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Servicio a Domicilio</span>
                  <span className="font-medium text-green-400">Disponible</span>
                </div>
              )}
              {userProfile.business?.radioDomicilio && (
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Radio de Servicio</span>
                  <span className="font-medium text-white">{userProfile.business.radioDomicilio} km</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Services Section */}
        {userProfile?.services && userProfile.services.length > 0 && (
          <div className="bg-black/90 backdrop-blur-xl rounded-3xl border border-white/10 p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Star className="w-5 h-5 mr-2 text-yellow-400" />
              Servicios
            </h3>
            <div className="space-y-4">
              {userProfile.services.filter(s => s.isActive).map((service) => (
                <div key={service.id} className="bg-white/5 rounded-2xl p-4 hover:bg-white/10 transition-all duration-300 border border-white/10">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-white mb-1">{service.nombre}</h4>
                      <p className="text-sm text-white/70 mb-2">{service.descripcion}</p>
                      <div className="flex items-center text-sm text-white/70">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>{service.duracionMin} min</span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <span className="text-xl font-bold text-red-400">${service.precio}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        {(userProfile?.rol === "barbero" || userProfile?.rol === "duenno") && (
          <div className="bg-black/90 backdrop-blur-xl rounded-3xl border border-white/10 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <MessageCircle className="w-5 h-5 mr-2 text-green-400" />
                Reseñas
              </h3>
              {user?.rol === "cliente" && (
                <Button 
                  size="sm" 
                  className="bg-red-600 hover:bg-red-700 text-white border-none"
                  onClick={() => setLocation(`/add-review/${userId}`)}
                >
                  Agregar Reseña
                </Button>
              )}
            </div>
            
            {userReviews && userReviews.length > 0 ? (
            <div className="space-y-4">
              {userReviews.slice(0, 3).map((review: any) => (
                <div key={review.id} className="bg-white/5 rounded-2xl p-4 border border-white/10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-white">Cliente</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-white/30'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-white/60">{new Date(review.creadoEn).toLocaleDateString()}</span>
                  </div>
                  <p className="text-white/80 text-sm">{review.comment}</p>
                </div>
              ))}
              {userReviews.length > 3 && (
                <Button variant="ghost" size="sm" className="w-full mt-2 text-white hover:bg-white/10">
                  Ver todas las reseñas ({userReviews.length})
                </Button>
              )}
            </div>
            ) : (
              <div className="text-center py-8">
                <MessageCircle className="w-12 h-12 text-white/30 mx-auto mb-3" />
                <p className="text-white/70 mb-4">No hay reseñas todavía</p>
                {user?.rol === "cliente" && (
                  <Button 
                    className="bg-red-600 hover:bg-red-700 text-white border-none"
                    onClick={() => setLocation(`/add-review/${userId}`)}
                  >
                    Ser el primero en escribir una reseña
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Schedule Section */}
        {(userProfile.rol === "barbero" || userProfile.rol === "duenno") && (
          <div className="bg-black/90 backdrop-blur-xl rounded-3xl border border-white/10 p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-blue-400" />
              Horarios
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-white/70">Lunes - Viernes</span>
                <span className="font-medium text-white">9:00 AM - 7:00 PM</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">Sábado</span>
                <span className="font-medium text-white">9:00 AM - 6:00 PM</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-white/70">Domingo</span>
                <span className="font-medium text-white">10:00 AM - 4:00 PM</span>
              </div>
            </div>
            {availabilityStatus && (
              <div className={`mt-4 p-4 rounded-2xl border ${
                availabilityStatus.color === 'green' ? 'bg-green-500/10 border-green-500/20' :
                availabilityStatus.color === 'yellow' ? 'bg-yellow-500/10 border-yellow-500/20' :
                availabilityStatus.color === 'red' ? 'bg-red-500/10 border-red-500/20' :
                'bg-gray-500/10 border-gray-500/20'
              }`}>
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-3 ${
                    availabilityStatus.color === 'green' ? 'bg-green-400' :
                    availabilityStatus.color === 'yellow' ? 'bg-yellow-400' :
                    availabilityStatus.color === 'red' ? 'bg-red-400' :
                    'bg-gray-400'
                  }`}></div>
                  <span className="text-sm font-medium text-white">
                    {availabilityStatus.message}
                  </span>
                </div>
              </div>
            )}
            {/* Only show configure button if user is viewing their own profile */}
            {user && user.id === userId && (
              <Button 
                className="w-full mt-4 bg-white/10 hover:bg-white/20 text-white border-white/20"
                onClick={() => setLocation("/schedule-config")}
              >
                Configurar Horario
              </Button>
            )}
          </div>
        )}

        {/* Restrictions Button - only for own profile */}
        {user && userProfile && user.id === userProfile.id && (
          <div className="mb-6">
            <Button 
              className="w-full bg-white/10 hover:bg-white/20 text-white py-4 text-base font-semibold rounded-2xl backdrop-blur-xl border border-white/10"
              onClick={() => setLocation("/restrictions")}
            >
              <User className="w-5 h-5 mr-2" />
              Restricciones
            </Button>
          </div>
        )}

        {/* Action Buttons */}
        {user && user.id !== userProfile.id && (
          <div className="grid grid-cols-2 gap-4 mb-6">
            {user.rol === "cliente" && userProfile.rol === "barbero" ? (
              // Client viewing barber profile - show booking and messaging
              <>
                <Button 
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-4 text-base font-semibold rounded-2xl"
                  onClick={() => setLocation(`/book-appointment/${userId}`)}
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Reservar Cita
                </Button>
                <Button 
                  className="bg-white/10 hover:bg-white/20 text-white py-4 text-base font-semibold rounded-2xl backdrop-blur-xl border border-white/10"
                  onClick={() => setLocation(`/messages?userId=${userId}`)}
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Mensaje
                </Button>
              </>
            ) : (
              // Any user viewing any other user - show follow button and message
              <>
                <FollowButton
                  userId={userProfile.id}
                  isFollowing={isFollowingData || false}
                  onFollow={() => followMutation.mutate(userProfile.id)}
                  disabled={followMutation.isPending}
                  size="default"
                  className="py-4 text-base font-semibold rounded-2xl"
                />
                <Button 
                  className="bg-white/10 hover:bg-white/20 text-white py-4 text-base font-semibold rounded-2xl backdrop-blur-xl border border-white/10"
                  onClick={() => setLocation(`/messages?userId=${userId}`)}
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Mensaje
                </Button>
              </>
            )}
          </div>
        )}
        
        {/* Extra space for bottom navigation */}
        <div className="pb-6"></div>
      </div>
    </div>
  );
}