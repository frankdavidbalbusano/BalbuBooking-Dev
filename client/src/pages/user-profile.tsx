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

  console.log('UserProfile data:', userProfile);

  console.log('UserReviews data:', userReviews);
  console.log('Services count:', userProfile?.services?.length || 0);
  console.log('Reviews count:', userReviews?.length || 0);
  console.log('User name should be:', userProfile?.nombre);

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
    <div className="min-h-screen premium-gradient">
      {/* Header */}
      <div className="glass-header sticky top-0 z-20">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="mr-3 p-0 text-white hover:text-white/80 hover:bg-white/10"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="font-semibold text-lg text-white drop-shadow-lg">
              {userProfile.nombre}
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            {/* Follow Button - only show for other users when authenticated */}
            {user && userProfile && user.id !== userProfile.id && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  try {
                    requireAuth(() => {
                      followMutation.mutate(userProfile.id);
                    });
                  } catch (error) {
                    console.log("Authentication required");
                  }
                }}
                disabled={followMutation.isPending}
                className={`p-2 transition-colors hover:bg-white/10 ${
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
              className="p-2 text-white hover:text-white/80 hover:bg-white/10"
            >
              <Share className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 pb-24">
        {/* Hero Profile Card */}
        <div className="glass-card-premium overflow-hidden relative mb-6">
          {/* Background Image for Barbers/Owners */}
          {isBarberOrOwner && (userProfile.business?.imagen || userProfile.business?.logoUrl) && (
            <>
              <div className="absolute inset-0">
                <img 
                  src={userProfile.business.imagen || userProfile.business.logoUrl} 
                  alt={userProfile.business?.nombre}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/60"></div>
              </div>
            </>
          )}
          
          {/* Edit Button - Corner Icon */}
          {user && userProfile && user.id === userProfile.id && 
           (user.rol === "barbero" || user.rol === "duenno") && userProfile.business && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/business-profile-edit")}
              className="absolute top-4 right-4 z-10 p-2 glass-card-premium hover:bg-white/20 transition-all duration-300"
            >
              <Edit className="w-5 h-5 text-white" />
            </Button>
          )}
          
          <div className="relative p-8 text-center">
            {/* Profile Avatar */}
            <div className="mb-6">
              <Avatar className="w-24 h-24 mx-auto border-4 border-white/30 shadow-2xl">
                <AvatarImage src={userProfile.profileImageUrl} alt={userProfile.nombre} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-3xl font-bold">
                  {userProfile.nombre.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
            
            {/* Name */}
            <h2 className="text-3xl font-bold mb-2 text-white drop-shadow-lg">
              {userProfile.nombre}
            </h2>
            
            {/* Email */}
            <p className="text-white/80 mb-4 text-sm">
              {userProfile.email}
            </p>
            
            {/* Role Badge */}
            {userProfile.rol !== "cliente" && (
              <div className="mb-6">
                <Badge className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 text-sm font-medium">
                  {userProfile.rol === "barbero" ? "Barber" : "Owner"}
                </Badge>
                {userProfile.rol === "barbero" && (
                  <Badge className="ml-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white px-4 py-2 text-sm font-medium">
                    Free Plan
                  </Badge>
                )}
              </div>
            )}
            
            {/* Stats Row */}
            <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto">
              <div className="glass-card-premium p-4">
                <div className="text-2xl font-bold text-white mb-1">
                  {followersData?.length || 0}
                </div>
                <div className="text-sm text-white/70">Followers</div>
              </div>
              <div className="glass-card-premium p-4">
                <div className="text-2xl font-bold text-white mb-1">
                  {followingData?.length || 0}
                </div>
                <div className="text-sm text-white/70">Following</div>
              </div>
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="glass-card-premium p-6 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <User className="w-5 h-5 mr-2 text-blue-400" />
            Account
          </h3>
          
          {/* Rating */}
          <div className="flex items-center mb-4">
            <div className="flex items-center bg-white/10 rounded-full px-3 py-2">
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  className={`w-4 h-4 ${i < Math.floor(userProfile.rating || 4.5) ? 'text-yellow-400 fill-current' : 'text-white/30'}`} 
                />
              ))}
              <span className="ml-2 text-white font-medium text-sm">
                {userProfile.rating || "4.5"} ({userProfile.reviewsCount || "2"} reviews)
              </span>
            </div>
          </div>

          {/* About Text */}
          <p className="text-white/80 leading-relaxed mb-4">
            {userProfile.especialidades || 
             `Barbero profesional especializado en cortes clásicos y estilos modernos con años de experiencia. ${userProfile.business ? `Trabaja en ${userProfile.business.nombre}.` : ''}`}
          </p>
          
          {/* Contact Info */}
          {userProfile.telefono && (
            <div className="flex items-center text-white/70 mb-4">
              <Phone className="w-4 h-4 mr-2" />
              <span className="text-sm">{userProfile.telefono}</span>
            </div>
          )}
          
          {/* Business Location */}
          {userProfile.business?.direccion && (
            <div className="flex items-center text-white/70">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-sm">{userProfile.business.nombre} - {userProfile.business.direccion}</span>
            </div>
          )}
        </div>

        {/* Services Section */}
        {userProfile?.services && userProfile.services.length > 0 && (
          <div className="glass-card-premium p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Star className="w-5 h-5 mr-2 text-yellow-400" />
              Servicios
            </h3>
            <div className="space-y-4">
              {userProfile.services.filter(s => s.isActive).map((service) => (
                <div key={service.id} className="glass-card-premium p-4 hover:bg-white/20 transition-all duration-300">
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
                      <span className="text-xl font-bold text-white">${service.precio}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        {(userProfile?.rol === "barbero" || userProfile?.rol === "duenno") && (
          <div className="glass-card-premium p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center">
                <MessageCircle className="w-5 h-5 mr-2 text-green-400" />
                Reviews
              </h3>
              {user?.rol === "cliente" && (
                <Button 
                  size="sm" 
                  variant="outline"
                  className="border-white/20 text-white hover:bg-white/10"
                  onClick={() => setLocation(`/add-review/${userId}`)}
                >
                  Agregar Review
                </Button>
              )}
            </div>
            
            {userReviews && userReviews.length > 0 ? (
            <div className="space-y-4">
              {userReviews.slice(0, 3).map((review: any) => (
                <div key={review.id} className="border-b border-white/10 pb-4 last:border-b-0">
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
                  Ver todas las reviews ({userReviews.length})
                </Button>
              )}
            </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-white/70 mb-4">No hay reviews todavía</p>
                {user?.rol === "cliente" && (
                  <Button 
                    variant="outline"
                    className="border-white/20 text-white hover:bg-white/10"
                    onClick={() => setLocation(`/add-review/${userId}`)}
                  >
                    Ser el primero en escribir una review
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Schedule Section */}
        {(userProfile.rol === "barbero" || userProfile.rol === "duenno") && (
          <div className="glass-card-premium p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-blue-400" />
              Horarios
            </h3>
            <div className="space-y-2">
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
              <div className={`mt-4 p-3 rounded-lg ${
                availabilityStatus.color === 'green' ? 'bg-green-500/20' :
                availabilityStatus.color === 'yellow' ? 'bg-yellow-500/20' :
                availabilityStatus.color === 'red' ? 'bg-red-500/20' :
                'bg-gray-500/20'
              }`}>
                <div className="flex items-center">
                  <div className={`w-3 h-3 rounded-full mr-2 ${
                    availabilityStatus.color === 'green' ? 'bg-green-500' :
                    availabilityStatus.color === 'yellow' ? 'bg-yellow-500' :
                    availabilityStatus.color === 'red' ? 'bg-red-500' :
                    'bg-gray-500'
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
                variant="outline" 
                className="w-full mt-4 border-white/20 text-white hover:bg-white/10"
                onClick={() => setLocation("/schedule-config")}
              >
                Configurar Horario
              </Button>
            )}
          </div>
        )}

        {/* Action Buttons */}
        {user && user.id !== userProfile.id && (
          <div className="grid grid-cols-2 gap-4 mb-6">
            {user.rol === "cliente" && userProfile.rol === "barbero" ? (
              // Client viewing barber profile - show booking and messaging
              <>
                <Button 
                  className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white py-4 text-base font-semibold"
                  onClick={() => setLocation(`/book-appointment/${userId}`)}
                >
                  <Calendar className="w-5 h-5 mr-2" />
                  Reservar Cita
                </Button>
                <Button 
                  className="glass-card-premium hover:bg-white/20 text-white py-4 text-base font-semibold"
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
                  className="py-4 text-base font-semibold"
                />
                <Button 
                  className="glass-card-premium hover:bg-white/20 text-white py-4 text-base font-semibold"
                  onClick={() => setLocation(`/messages?userId=${userId}`)}
                >
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Mensaje
                </Button>
              </>
            )}
          </div>
        )}

        {/* Contact Information */}
        {(userProfile.telefono || userProfile.business?.direccion) && (
          <div className="glass-card-premium p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
              <Phone className="w-5 h-5 mr-2 text-green-400" />
              Contacto
            </h3>
            <div className="space-y-3">
              {userProfile.telefono && (
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Teléfono</span>
                  <span className="font-medium text-white">{userProfile.telefono}</span>
                </div>
              )}
              {userProfile.business?.direccion && (
                <div className="flex items-center justify-between">
                  <span className="text-white/70">Ubicación</span>
                  <span className="font-medium text-white">{userProfile.business.direccion}</span>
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
        
        {/* Extra space for bottom navigation */}
        <div className="pb-6"></div>
      </div>
    </div>
  );
}