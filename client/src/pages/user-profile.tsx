import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Clock, Star, Share, Edit, Calendar, MessageCircle, Heart, Phone, UserPlus, UserMinus } from "lucide-react";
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

  console.log('🔍 UserProfile component rendered:', { userId, currentUser: user?.id });

  const { data: userProfile, isLoading } = useQuery<UserProfile>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  // Direct query to check if current user follows this profile user
  const { data: isFollowingData, refetch: refetchFollowing } = useQuery<boolean>({
    queryKey: ["/api/users", userId, "is-following"],
    queryFn: async () => {
      console.log('🔍 Making is-following request for userId:', userId, 'currentUser:', user?.id);
      
      try {
        const sessionId = localStorage.getItem('sessionId') || 'default-session';
        const response = await fetch(`/api/users/${userId}/is-following`, {
          credentials: "include",
          headers: {
            'x-session-id': sessionId,
          },
        });
        console.log('🔍 is-following response status:', response.status);
        
        if (!response.ok) {
          console.log('🔍 is-following response not ok');
          return false;
        }
        
        const data = await response.json();
        console.log('🔍 is-following response data:', data);
        return data.isFollowing || false;
      } catch (error) {
        console.error('🔍 Error fetching is-following:', error);
        return false;
      }
    },
    enabled: !!userId && !!user?.id,
    staleTime: 0, // Always consider data stale to force refresh
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes (v5 syntax)
    refetchOnMount: "always", // Always refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window gains focus
  });

  // Debug logging for follow state
  console.log('👥 Follow state debug:', { 
    userId, 
    currentUserId: user?.id, 
    isFollowingData,
    queryEnabled: !!userId && !!user?.id,
    userExists: !!user?.id,
    userIdExists: !!userId,
    differentUsers: user?.id !== userId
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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="mr-3 p-0 text-gray-600 hover:text-gray-900"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="font-semibold text-lg text-gray-900">
              {userProfile.nombre}
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            {/* Edit Profile Button - only show for own profile and business owners/barbers */}
            {user && userProfile && user.id === userProfile.id && 
             (user.rol === "barbero" || user.rol === "duenno") && userProfile.business && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setLocation("/business-profile-edit")}
                className="p-2 text-gray-600 hover:text-gray-900"
              >
                <Edit className="w-5 h-5" />
              </Button>
            )}
            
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
                className={`p-2 transition-colors ${
                  isFollowingData 
                    ? 'text-blue-600 hover:text-blue-700' 
                    : 'text-gray-600 hover:text-gray-900'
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
              className="p-2 text-gray-600 hover:text-gray-900"
            >
              <Share className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto pb-24">
        {/* Profile Header */}
        <div className="bg-white px-6 py-6">
          <div className="flex items-start space-x-4 mb-4">
            <Avatar className="w-16 h-16">
              <AvatarImage src={userProfile.profileImageUrl} alt={userProfile.nombre} />
              <AvatarFallback className="bg-gray-200 text-xl">
                {userProfile.nombre.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 mb-1">
                {userProfile.nombre}
              </h2>
              {userProfile.rol !== "cliente" && (
                <Badge variant="secondary" className="mb-2">
                  {userProfile.rol === "barbero" ? "Barber" : "Owner"}
                </Badge>
              )}
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                  <span className="font-medium">{userProfile.rating || "4.5"}</span>
                  <span className="ml-1">({userProfile.reviewsCount || "2"} reviews)</span>
                </div>
              </div>
              {userProfile.telefono && (
                <div className="flex items-center text-sm text-gray-600 mt-2">
                  <Phone className="w-4 h-4 mr-1" />
                  <span>{userProfile.telefono}</span>
                </div>
              )}
              {userProfile.business?.direccion && (
                <div className="flex items-center text-sm text-gray-600 mt-1">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>Trabaja en: {userProfile.business.nombre}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* About Section */}
        <Card className="mx-6 mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Sobre {userProfile.nombre}</h3>
            <p className="text-gray-700 leading-relaxed">
              {userProfile.especialidades || 
               `Barbero profesional especializado en cortes clásicos y estilos modernos con años de experiencia. ${userProfile.business ? `Trabaja en ${userProfile.business.nombre}.` : ''}`}
            </p>
            {userProfile.business && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 text-blue-600 mr-2" />
                  <span className="text-sm text-blue-700 font-medium">
                    {userProfile.business.nombre} - {userProfile.business.direccion}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Business Section */}
        {userProfile.business && (
          <Card className="mx-6 mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Business</h3>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
                  {(userProfile.business.imagen || userProfile.business.logoUrl) ? (
                    <img 
                      src={userProfile.business.imagen || userProfile.business.logoUrl} 
                      alt={userProfile.business.nombre} 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-bold text-gray-700 text-lg">
                      {userProfile.business.nombre.charAt(0).toUpperCase()}
                      {userProfile.business.nombre.split(' ')[1]?.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{userProfile.business.nombre}</h4>
                  <p className="text-sm text-gray-600">{userProfile.business.direccion}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Services Section */}
        {userProfile?.services && userProfile.services.length > 0 && (
          <Card className="mx-6 mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Servicios</h3>
              <div className="space-y-4">
                {userProfile.services.filter(s => s.isActive).map((service) => (
                  <div key={service.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-b-0">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 mb-1">{service.nombre}</h4>
                      <p className="text-sm text-gray-600 mb-2">{service.descripcion}</p>
                      <div className="flex items-center text-sm text-gray-500">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>{service.duracionMin} min</span>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <span className="text-lg font-bold text-blue-600">${service.precio}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Reviews Section */}
        {(userProfile?.rol === "barbero" || userProfile?.rol === "duenno") && (
          <Card className="mx-6 mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Reviews</h3>
                {user?.rol === "cliente" && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => setLocation(`/add-review/${userId}`)}
                  >
                    Agregar Review
                  </Button>
                )}
              </div>
              
              {userReviews && userReviews.length > 0 ? (
              <div className="space-y-4">
                {userReviews.slice(0, 3).map((review: any) => (
                  <div key={review.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium text-gray-900">Cliente</span>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-sm text-gray-500">{new Date(review.creadoEn).toLocaleDateString()}</span>
                    </div>
                    <p className="text-gray-700 text-sm">{review.comment}</p>
                  </div>
                ))}
                {userReviews.length > 3 && (
                  <Button variant="ghost" size="sm" className="w-full mt-2">
                    Ver todas las reviews ({userReviews.length})
                  </Button>
                )}
              </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-500 mb-4">No hay reviews todavía</p>
                  {user?.rol === "cliente" && (
                    <Button 
                      variant="outline"
                      onClick={() => setLocation(`/add-review/${userId}`)}
                    >
                      Ser el primero en escribir una review
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Schedule Section */}
        {(userProfile.rol === "barbero" || userProfile.rol === "duenno") && (
          <Card className="mx-6 mb-6">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Horarios</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Lunes - Viernes</span>
                  <span className="font-medium text-gray-900">9:00 AM - 7:00 PM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Sábado</span>
                  <span className="font-medium text-gray-900">9:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Domingo</span>
                  <span className="font-medium text-gray-900">10:00 AM - 4:00 PM</span>
                </div>
              </div>
              {availabilityStatus && (
                <div className={`mt-4 p-3 rounded-lg ${
                  availabilityStatus.color === 'green' ? 'bg-green-50' :
                  availabilityStatus.color === 'yellow' ? 'bg-yellow-50' :
                  availabilityStatus.color === 'red' ? 'bg-red-50' :
                  'bg-gray-50'
                }`}>
                  <div className="flex items-center">
                    <div className={`w-3 h-3 rounded-full mr-2 ${
                      availabilityStatus.color === 'green' ? 'bg-green-500' :
                      availabilityStatus.color === 'yellow' ? 'bg-yellow-500' :
                      availabilityStatus.color === 'red' ? 'bg-red-500' :
                      'bg-gray-500'
                    }`}></div>
                    <span className={`text-sm font-medium ${
                      availabilityStatus.color === 'green' ? 'text-green-700' :
                      availabilityStatus.color === 'yellow' ? 'text-yellow-700' :
                      availabilityStatus.color === 'red' ? 'text-red-700' :
                      'text-gray-700'
                    }`}>
                      {availabilityStatus.message}
                    </span>
                  </div>
                </div>
              )}
              {/* Only show configure button if user is viewing their own profile */}
              {user && user.id === userId && (
                <Button 
                  variant="outline" 
                  className="w-full mt-4"
                  onClick={() => setLocation("/schedule-config")}
                >
                  Configurar Horario
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        {user && (
          <Card className="mx-6 mb-6">
            <CardContent className="p-6">
              {user.rol === "cliente" && userProfile.rol === "barbero" ? (
                // Client viewing barber profile - show booking and messaging
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700 text-white py-3"
                    onClick={() => setLocation(`/book-appointment/${userId}`)}
                  >
                    <Calendar className="w-5 h-5 mr-2" />
                    Reservar Cita
                  </Button>
                  <Button 
                    variant="outline"
                    className="py-3"
                    onClick={() => setLocation(`/messages?userId=${userId}`)}
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Mensaje
                  </Button>
                </div>
              ) : (
                // Any user viewing any other user - show follow button and message
                <div className="grid grid-cols-2 gap-3">
                  <FollowButton
                    userId={userProfile.id}
                    isFollowing={isFollowingData || false}
                    onFollow={() => followMutation.mutate(userProfile.id)}
                    disabled={followMutation.isPending}
                    size="default"
                    className="py-3 col-span-1"
                  />
                  <Button 
                    variant="outline"
                    className="py-3"
                    onClick={() => setLocation(`/messages?userId=${userId}`)}
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Mensaje
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Contact Information */}
        <Card className="mx-6 mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Contacto</h3>
            <div className="space-y-3">
              {userProfile.telefono && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Teléfono</span>
                  <span className="font-medium text-gray-900">{userProfile.telefono}</span>
                </div>
              )}
              {userProfile.business?.direccion && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Ubicación</span>
                  <span className="font-medium text-gray-900">{userProfile.business.direccion}</span>
                </div>
              )}
              {userProfile.business?.ofreceServicioDomicilio && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Home Service</span>
                  <span className="font-medium text-green-600">Available</span>
                </div>
              )}
              {userProfile.business?.radioDomicilio && (
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Service Radius</span>
                  <span className="font-medium text-gray-900">{userProfile.business.radioDomicilio} km</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fixed Bottom Button */}
      {canBook && (
        <div className="fixed bottom-20 left-4 right-4 z-10">
          <Button
            onClick={handleBookAppointment}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold shadow-lg"
          >
            Book Appointment
          </Button>
        </div>
      )}
    </div>
  );
}