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
    setLocation(`/barber/${barberId}`);
  };

  const handleEditBusiness = () => {
    setLocation(`/business-management`);
  };

  const handleBooking = () => {
    // If there's only one barber, go directly to appointment booking
    // Otherwise, go to barber selection page
    if ((barbers as any[]).length === 1) {
      const barberId = (barbers as any[])[0].id;
      setLocation(`/book-appointment?barberId=${barberId}&businessId=${businessId}`);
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
      <div className="bg-white px-4 py-6 -mt-8 relative z-10 rounded-t-3xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{(business as any)?.nombre}</h1>
        
        <div className="flex items-center space-x-1 mb-3">
          <Star className="w-4 h-4 text-yellow-400 fill-current" />
          <span className="font-semibold">4.8</span>
          <span className="text-gray-500">(124 reviews)</span>
        </div>
        
        <div className="flex items-center space-x-1 mb-3 text-gray-600">
          <MapPin className="w-4 h-4" />
          <span className="text-sm">{(business as any)?.direccion}</span>
        </div>
        
        {(business as any)?.telefono && (
          <div className="flex items-center space-x-1 mb-3 text-gray-600">
            <Phone className="w-4 h-4" />
            <span className="text-sm">{(business as any)?.telefono}</span>
          </div>
        )}
        
        <div className="flex items-center space-x-1 mb-4 text-gray-600">
          <Clock className="w-4 h-4" />
          <span className="text-sm">Open • Closes 8PM</span>
        </div>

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
                onClick={() => handleViewBarber(barber.userId || barber.id)}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <Avatar className="w-12 h-12">
                  <AvatarImage src={barber.userAvatar} alt={barber.userName} />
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
                    Haircut, Beard Trim, Hot Towel Shave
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
      <Card className="mx-4 mb-6">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-3">Popular Services</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center py-2">
              <div>
                <h4 className="font-medium">Haircut</h4>
                <p className="text-sm text-gray-600">Classic haircut with clippers and scissors</p>
                <span className="text-xs text-gray-500">30 min</span>
              </div>
              <span className="font-bold text-blue-600">$30.00</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <div>
                <h4 className="font-medium">Beard Trim</h4>
                <p className="text-sm text-gray-600">Shape and trim your beard to perfection</p>
                <span className="text-xs text-gray-500">15 min</span>
              </div>
              <span className="font-bold text-blue-600">$15.00</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <div>
                <h4 className="font-medium">Hot Towel Shave</h4>
                <p className="text-sm text-gray-600">Traditional straight razor shave</p>
                <span className="text-xs text-gray-500">45 min</span>
              </div>
              <span className="font-bold text-blue-600">$35.00</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}