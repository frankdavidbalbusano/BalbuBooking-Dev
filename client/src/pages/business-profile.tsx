import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Star, MapPin, Phone, Clock, ExternalLink, Calendar, Edit, MessageCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function BusinessProfile() {
  const params = useParams();
  const businessId = params.id;
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  
  const { data: business, isLoading } = useQuery({
    queryKey: ["/api/businesses", businessId],
  });

  const { data: barbers = [] } = useQuery({
    queryKey: ["/api/businesses", businessId, "barbers"],
  });

  // Check if current user is the owner of this business
  const isOwner = user && business && (business as any)?.ownerId === user.id;

  const handleGetDirections = () => {
    if ((business as any)?.direccion) {
      const address = encodeURIComponent((business as any).direccion);
      window.open(`https://maps.google.com?q=${address}`, '_blank');
    }
  };

  const handleViewBarber = (barberId: string) => {
    setLocation(`/user/${barberId}`);
  };

  const handleEditBusiness = () => {
    setLocation(`/business-management`);
  };

  const handleBooking = () => {
    // If there's only one barber, go directly to appointment booking
    // Otherwise, go to barber selection page
    if ((barbers as any[]).length === 1) {
      const userId = (barbers as any[])[0].userId;
      setLocation(`/user/${userId}`);
    } else {
      // Go to barber selection page
      setLocation(`/select-barber?businessId=${businessId}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Negocio no encontrado</h3>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with Background Image */}
      <div className="relative">
        <div className="h-64 bg-gradient-to-br from-gray-800 to-gray-600">
          {(business as any)?.imagenUrl && (
            <img
              src={(business as any).imagenUrl}
              alt={(business as any)?.nombre}
              className="w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/")}
          className="absolute top-4 left-4 p-2 text-white hover:bg-black hover:bg-opacity-20"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <div className="absolute top-4 right-4 flex space-x-2">
          {isOwner ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEditBusiness}
              className="p-2 text-white hover:bg-black hover:bg-opacity-20"
            >
              <Edit className="w-5 h-5" />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="sm"
            className="p-2 text-white hover:bg-black hover:bg-opacity-20"
          >
            <ExternalLink className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Business Info */}
      <div className="premium-post-card px-4 py-6 -mt-8 relative z-10 rounded-t-3xl">
        <h1 className="text-2xl font-bold text-foreground mb-2">{(business as any)?.nombre}</h1>
        
        <div className="flex items-center space-x-1 mb-3">
          <Star className="w-4 h-4 text-yellow-400 fill-current" />
          <span className="font-semibold text-foreground">{(business as any)?.rating || '4.5'}</span>
          <span className="text-muted-foreground">({(business as any)?.totalReviews || '0'} reviews)</span>
        </div>
        
        {(business as any)?.description && (
          <p className="text-muted-foreground text-sm mb-4">{(business as any).description}</p>
        )}
        
        <div className="flex items-center space-x-1 mb-3 text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span className="text-sm">{(business as any)?.direccion}</span>
        </div>
        
        {(business as any)?.phone && (
          <div className="flex items-center space-x-1 mb-3 text-muted-foreground">
            <Phone className="w-4 h-4" />
            <span className="text-sm">{(business as any)?.phone}</span>
          </div>
        )}
        
        {(business as any)?.email && (
          <div className="flex items-center space-x-1 mb-3 text-muted-foreground">
            <MessageCircle className="w-4 h-4" />
            <span className="text-sm">{(business as any)?.email}</span>
          </div>
        )}
        
        {(business as any)?.website && (
          <div className="flex items-center space-x-1 mb-3 text-muted-foreground">
            <ExternalLink className="w-4 h-4" />
            <span className="text-sm">{(business as any)?.website}</span>
          </div>
        )}
        
        {(business as any)?.workingHours && (
          <div className="mb-4">
            <h3 className="font-semibold text-foreground mb-2 flex items-center">
              <Clock className="w-4 h-4 mr-2" />
              Horarios de Atención
            </h3>
            <div className="space-y-1 text-sm text-muted-foreground">
              {Object.entries((business as any).workingHours).map(([day, hours]: [string, any]) => (
                <div key={day} className="flex justify-between">
                  <span className="capitalize">{day === 'monday' ? 'Lunes' : day === 'tuesday' ? 'Martes' : day === 'wednesday' ? 'Miércoles' : day === 'thursday' ? 'Jueves' : day === 'friday' ? 'Viernes' : day === 'saturday' ? 'Sábado' : 'Domingo'}</span>
                  <span>{hours.closed ? 'Cerrado' : `${hours.open} - ${hours.close}`}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Owner Actions or Book Appointment */}
        {isOwner ? (
          <div className="space-y-3">
            <Button 
              onClick={handleEditBusiness}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold"
            >
              <Edit className="w-5 h-5 mr-2" />
              Editar Mi Negocio
            </Button>
            <Button
              onClick={handleGetDirections}
              variant="outline"
              className="w-full"
            >
              Get Directions
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            <Button 
              onClick={handleBooking}
              className="w-full bg-primary text-white py-3 rounded-xl font-semibold"
            >
              <Calendar className="w-5 h-5 mr-2" />
              Bookear Cita
            </Button>
            <Button
              onClick={() => setLocation(`/messages?businessId=${businessId}`)}
              variant="outline"
              className="w-full"
            >
              <MessageCircle className="w-5 h-5 mr-2" />
              Enviar Mensaje
            </Button>
            <Button
              onClick={handleGetDirections}
              variant="outline"
              className="w-full"
            >
              <MapPin className="w-5 h-5 mr-2" />
              Get Directions
            </Button>
          </div>
        )}
      </div>

      {/* About Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-2">About</h3>
          <p className="text-gray-700">
            {(business as any)?.descripcion || "A traditional barbershop with modern style. We specialize in classic cuts, beard trims, and hot towel shaves."}
          </p>
        </CardContent>
      </Card>

      {/* Barbers Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-lg">Barbers</h3>
            <Button variant="ghost" size="sm" className="text-blue-600">
              View All
            </Button>
          </div>
          <div className="space-y-3">
            {(barbers as any[]).map((barber: any) => (
              <div 
                key={barber.id || barber.userId}
                onClick={() => handleViewBarber(barber.userId)}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <Avatar className="w-12 h-12">
                  <AvatarImage src={barber.userProfileImage || barber.fotoUrl} alt={barber.userName} />
                  <AvatarFallback className="bg-gray-200">
                    {barber.userName?.charAt(0) || "B"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold">{barber.userName}</h4>
                    <Badge variant="secondary" className="text-xs">👑</Badge>
                  </div>
                  <div className="flex items-center space-x-1 mt-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-current" />
                    <span className="text-sm font-medium">{barber.rating || 4.9}</span>
                    <span className="text-xs text-gray-500">({barber.totalReviews || 87})</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-1">
                    {barber.specialties?.join(", ") || "Servicios profesionales"}
                  </p>
                </div>
                {barber.isAvailable === false && (
                  <Badge variant="destructive" className="text-xs">
                    No disponible
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Services Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-3">Servicios</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-semibold">Corte Clásico</h4>
                <p className="text-sm text-gray-600">Corte tradicional con tijeras y navaja</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-lg">$25</span>
                <p className="text-xs text-gray-500">30 min</p>
              </div>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-semibold">Corte Moderno</h4>
                <p className="text-sm text-gray-600">Corte contemporáneo con técnicas modernas</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-lg">$30</span>
                <p className="text-xs text-gray-500">45 min</p>
              </div>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-semibold">Barba y Bigote</h4>
                <p className="text-sm text-gray-600">Arreglo completo de barba y bigote</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-lg">$20</span>
                <p className="text-xs text-gray-500">25 min</p>
              </div>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <div>
                <h4 className="font-semibold">Paquete Completo</h4>
                <p className="text-sm text-gray-600">Corte + Barba + Lavado</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-lg">$40</span>
                <p className="text-xs text-gray-500">60 min</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reviews Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-lg">Reviews</h3>
            <div className="flex items-center">
              <Star className="w-4 h-4 text-yellow-400 fill-current mr-1" />
              <span className="font-semibold">{(business as any)?.rating || '4.5'}</span>
              <span className="text-gray-500 ml-1">({(business as any)?.totalReviews || '0'})</span>
            </div>
          </div>
          <div className="space-y-4">
            <div className="border-b border-gray-100 pb-3">
              <div className="flex items-center mb-2">
                <Avatar className="w-8 h-8 mr-3">
                  <AvatarFallback className="bg-blue-500 text-white text-xs">M</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h5 className="font-semibold text-sm">Marco R.</h5>
                    <div className="flex">
                      {[1,2,3,4,5].map(star => (
                        <Star key={star} className="w-3 h-3 text-yellow-400 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">hace 5 días</p>
                </div>
              </div>
              <p className="text-sm text-gray-700">Excelente servicio, muy profesional y atento a los detalles</p>
            </div>
            <div className="border-b border-gray-100 pb-3">
              <div className="flex items-center mb-2">
                <Avatar className="w-8 h-8 mr-3">
                  <AvatarFallback className="bg-green-500 text-white text-xs">C</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h5 className="font-semibold text-sm">Carlos M.</h5>
                    <div className="flex">
                      {[1,2,3,4].map(star => (
                        <Star key={star} className="w-3 h-3 text-yellow-400 fill-current" />
                      ))}
                      <Star className="w-3 h-3 text-gray-300" />
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">hace 10 días</p>
                </div>
              </div>
              <p className="text-sm text-gray-700">Buen corte, ambiente agradable y limpio</p>
            </div>
            <div>
              <div className="flex items-center mb-2">
                <Avatar className="w-8 h-8 mr-3">
                  <AvatarFallback className="bg-purple-500 text-white text-xs">L</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h5 className="font-semibold text-sm">Luis P.</h5>
                    <div className="flex">
                      {[1,2,3,4,5].map(star => (
                        <Star key={star} className="w-3 h-3 text-yellow-400 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">hace 15 días</p>
                </div>
              </div>
              <p className="text-sm text-gray-700">El mejor barbero de la zona, totalmente recomendado</p>
            </div>
          </div>
          <Button variant="outline" className="w-full mt-4">
            Ver todos los reviews
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}