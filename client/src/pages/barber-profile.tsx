import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Star, MapPin, Phone, MessageCircle, Calendar, Share } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function BarberProfile() {
  const params = useParams();
  const barberId = params.id;
  const [, setLocation] = useLocation();
  
  const { data: barber, isLoading } = useQuery({
    queryKey: ["/api/barbers", barberId],
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["/api/barbers", barberId, "reviews"],
  });

  const { data: services = [] } = useQuery({
    queryKey: ["/api/services", "barber", barberId],
  });

  const handleBookAppointment = () => {
    setLocation(`/booking?barberId=${barberId}`);
  };

  const handleMessage = () => {
    setLocation("/chat");
  };

  const handleCall = () => {
    if (barber?.telefono) {
      window.location.href = `tel:${barber.telefono}`;
    }
  };

  const handleViewBusiness = () => {
    if (barber?.businessId) {
      setLocation(`/business/${barber.businessId}`);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!barber) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Barbero no encontrado</h3>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="p-2 text-white hover:bg-blue-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold">{barber.userName || "Barbero"}</h1>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="p-2 text-white hover:bg-blue-700"
        >
          <Share className="w-5 h-5" />
        </Button>
      </div>

      {/* Profile Info */}
      <div className="bg-white px-4 py-6">
        <div className="flex items-start space-x-4">
          <Avatar className="w-20 h-20">
            <AvatarImage src={barber.userAvatar} alt={barber.userName} />
            <AvatarFallback className="bg-gray-200 text-2xl">
              {barber.userName?.charAt(0) || "B"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">{barber.userName}</h2>
            <div className="flex items-center space-x-1 mt-1">
              <Star className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="font-semibold">{barber.rating || 0}</span>
              <span className="text-gray-500">({reviews.length} reseñas)</span>
            </div>
            <div className="flex items-center space-x-1 mt-2 text-gray-600">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">{barber.businessAddress || "Ubicación no disponible"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* About Section */}
      {barber.bio && (
        <Card className="mx-4 mb-4">
          <CardContent className="p-4">
            <h3 className="font-bold text-lg mb-2">About</h3>
            <p className="text-gray-700">{barber.bio}</p>
          </CardContent>
        </Card>
      )}

      {/* Business Section */}
      {barber.businessName && (
        <Card className="mx-4 mb-4">
          <CardContent className="p-4">
            <h3 className="font-bold text-lg mb-3">Business</h3>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gray-300 rounded-lg flex items-center justify-center">
                <span className="font-bold text-gray-600">
                  {barber.businessName.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </span>
              </div>
              <div className="flex-1">
                <h4 className="font-semibold">{barber.businessName}</h4>
                <p className="text-sm text-gray-600">{barber.businessAddress}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Services Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-3">Services</h3>
          <div className="space-y-3">
            {services.slice(0, 3).map((service: any) => (
              <div key={service.id} className="flex justify-between items-center py-2">
                <div>
                  <h4 className="font-medium">{service.nombre}</h4>
                  <p className="text-sm text-gray-600">{service.descripcion}</p>
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="text-xs text-gray-500">{service.duracion} min</span>
                  </div>
                </div>
                <span className="font-bold text-blue-600">${service.precio}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reviews Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-bold text-lg">Reviews ({reviews.length})</h3>
            <Button variant="outline" size="sm">
              Add Review
            </Button>
          </div>
          <div className="space-y-4">
            {reviews.slice(0, 2).map((review: any) => (
              <div key={review.id} className="border-b border-gray-100 pb-3 last:border-b-0">
                <div className="flex items-center space-x-3 mb-2">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-gray-200 text-sm">
                      {review.clienteName?.charAt(0) || "C"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">{review.clienteName || "Cliente"}</p>
                    <p className="text-xs text-gray-500">
                      {formatDistanceToNow(new Date(review.creadoEn), { addSuffix: true, locale: es })}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1 ml-auto">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < review.rating ? "text-yellow-400 fill-current" : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-gray-700">{review.comment}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="px-4 pb-6 space-y-3">
        <Button
          onClick={handleBookAppointment}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
          size="lg"
        >
          <Calendar className="w-5 h-5 mr-2" />
          Book Appointment
        </Button>
        
        {barber.businessId && (
          <Button
            onClick={handleViewBusiness}
            variant="outline"
            className="w-full py-3"
            size="lg"
          >
            View Business
          </Button>
        )}
        
        <div className="flex space-x-3">
          <Button
            onClick={handleCall}
            variant="outline"
            className="flex-1 py-3"
            size="lg"
            disabled={!barber.telefono}
          >
            <Phone className="w-5 h-5 mr-2" />
            Call
          </Button>
          <Button
            onClick={handleMessage}
            variant="outline" 
            className="flex-1 py-3"
            size="lg"
          >
            <MessageCircle className="w-5 h-5 mr-2" />
            Message
          </Button>
        </div>
      </div>
    </div>
  );
}