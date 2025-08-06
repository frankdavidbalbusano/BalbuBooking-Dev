import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Star, Clock, User } from "lucide-react";

export default function SelectBarber() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const businessId = searchParams.get('businessId');
  
  const { data: business, isLoading: isLoadingBusiness } = useQuery({
    queryKey: ["/api/businesses", businessId],
    enabled: !!businessId
  });

  const { data: barbers = [], isLoading: isLoadingBarbers } = useQuery({
    queryKey: ["/api/businesses", businessId, "barbers"],
    enabled: !!businessId
  });

  const handleSelectBarber = (barberId: string, userId: string) => {
    // Navigate to the user profile for booking instead of direct appointment
    setLocation(`/user/${userId}`);
  };

  if (isLoadingBusiness || isLoadingBarbers) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-4 py-4 flex items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.history.back()}
            className="p-2 hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="ml-4 text-lg font-semibold text-gray-900">Seleccionar Barbero</h1>
        </div>
      </div>

      {/* Business Info */}
      <div className="bg-white px-4 py-4 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-900">{(business as any)?.nombre}</h2>
        <p className="text-sm text-gray-600 mt-1">{(business as any)?.direccion}</p>
      </div>

      {/* Barbers List */}
      <div className="px-4 py-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Barberos Disponibles ({(barbers as any[]).length})
        </h3>
        
        <div className="space-y-3">
          {(barbers as any[]).map((barber: any) => (
            <Card 
              key={barber.id} 
              className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => handleSelectBarber(barber.id, barber.userId)}
            >
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={barber.userProfileImage || barber.userAvatar || barber.profileImageUrl} alt={barber.nombre || barber.userName} />
                    <AvatarFallback className="bg-gray-200">
                      <User className="w-8 h-8 text-gray-500" />
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{barber.userName || barber.nombre}</h4>
                    
                    {barber.rating && (
                      <div className="flex items-center space-x-1 mt-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium">{barber.rating}</span>
                        <span className="text-sm text-gray-500">({barber.reviewCount} reviews)</span>
                      </div>
                    )}
                    
                    {barber.specialties && barber.specialties.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {barber.specialties.slice(0, 3).map((specialty: string, index: number) => (
                          <span 
                            key={index}
                            className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full"
                          >
                            {specialty}
                          </span>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center text-sm text-gray-600 mt-2">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>Próxima disponibilidad: Hoy 2:30 PM</span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                      Seleccionar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {(barbers as any[]).length === 0 && (
          <Card>
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No hay barberos disponibles
              </h3>
              <p className="text-gray-600">
                Este negocio no tiene barberos registrados en este momento.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}