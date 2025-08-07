import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Heart, MapPin, Star, Phone, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface FavoriteBarber {
  id: string;
  barberId: string;
  creadoEn: string;
  barber: {
    id: string;
    bio: string;
    fotoUrl: string;
    rating: string;
    totalReviews: number;
    specialties: string[];
    user: {
      id: string;
      nombre: string;
      profileImageUrl: string;
    };
    business: {
      id: string;
      nombre: string;
      direccion: string;
      logoUrl: string;
    };
  };
}

interface FavoriteService {
  id: string;
  serviceId: string;
  creadoEn: string;
  service: {
    id: string;
    nombre: string;
    descripcion: string;
    precio: string;
    duracionMin: number;
    business: {
      id: string;
      nombre: string;
      direccion: string;
      logoUrl: string;
    };
  };
}

interface FavoriteBusiness {
  id: string;
  businessId: string;
  creadoEn: string;
  business: {
    id: string;
    nombre: string;
    direccion: string;
    logoUrl: string;
    description: string;
    phone: string;
    email: string;
    rating: string;
    totalReviews: number;
    latitude: string;
    longitude: string;
  };
}

export default function FavoritesPage() {
  const [activeTab, setActiveTab] = useState("barberos");

  const { data: favoriteBarbers = [], isLoading: loadingBarbers } = useQuery<FavoriteBarber[]>({
    queryKey: ["/api/favorites/barbers"],
  });

  const { data: favoriteServices = [], isLoading: loadingServices } = useQuery<FavoriteService[]>({
    queryKey: ["/api/favorites/services"],
  });

  const { data: favoriteBusinesses = [], isLoading: loadingBusinesses } = useQuery<FavoriteBusiness[]>({
    queryKey: ["/api/favorites/businesses"],
  });

  const formatPrice = (price: string | number) => {
    return `$${Number(price).toFixed(2)}`;
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins > 0 ? `${mins}min` : ''}`;
    }
    return `${mins}min`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-red-100 dark:border-gray-800 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-full">
              <Heart className="h-5 w-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mis Favoritos</h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Barberos, servicios y negocios que más te gustan
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
            <TabsTrigger value="barberos" className="flex items-center gap-2">
              <span>Barberos</span>
              {favoriteBarbers.length > 0 && (
                <Badge variant="secondary" className="text-xs bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                  {favoriteBarbers.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="servicios" className="flex items-center gap-2">
              <span>Servicios</span>
              {favoriteServices.length > 0 && (
                <Badge variant="secondary" className="text-xs bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                  {favoriteServices.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="negocios" className="flex items-center gap-2">
              <span>Negocios</span>
              {favoriteBusinesses.length > 0 && (
                <Badge variant="secondary" className="text-xs bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                  {favoriteBusinesses.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Barberos Tab */}
          <TabsContent value="barberos" className="space-y-4">
            {loadingBarbers ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-2">Cargando barberos favoritos...</p>
              </div>
            ) : favoriteBarbers.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No tienes barberos favoritos
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Explora barberos y marca tus favoritos con el corazón
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {favoriteBarbers.map((favorite) => (
                  <Card key={favorite.id} className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-red-100 dark:border-gray-700 hover:shadow-lg transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="relative">
                          <img
                            src={favorite.barber.user.profileImageUrl || "/api/placeholder/80/80"}
                            alt={favorite.barber.user.nombre}
                            className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-gray-700 shadow-sm"
                          />
                          <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1">
                            <Heart className="h-3 w-3 fill-current" />
                          </div>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">
                                {favorite.barber.user.nombre}
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400">
                                {favorite.barber.business.nombre}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-1 text-sm">
                              <Star className="h-4 w-4 text-yellow-500 fill-current" />
                              <span className="font-medium text-gray-900 dark:text-white">
                                {Number(favorite.barber.rating).toFixed(1)}
                              </span>
                              <span className="text-gray-500 dark:text-gray-400">
                                ({favorite.barber.totalReviews})
                              </span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                            <MapPin className="h-4 w-4" />
                            <span>{favorite.barber.business.direccion}</span>
                          </div>
                          
                          {favorite.barber.specialties && favorite.barber.specialties.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {favorite.barber.specialties.slice(0, 3).map((specialty, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {specialty}
                                </Badge>
                              ))}
                            </div>
                          )}
                          
                          <Button 
                            size="sm" 
                            className="bg-red-600 hover:bg-red-700 text-white"
                          >
                            Ver Perfil
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Servicios Tab */}
          <TabsContent value="servicios" className="space-y-4">
            {loadingServices ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-2">Cargando servicios favoritos...</p>
              </div>
            ) : favoriteServices.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No tienes servicios favoritos
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Explora servicios y marca tus favoritos
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {favoriteServices.map((favorite) => (
                  <Card key={favorite.id} className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-red-100 dark:border-gray-700 hover:shadow-lg transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {favorite.service.nombre}
                            </h3>
                            <Heart className="h-4 w-4 text-red-500 fill-current" />
                          </div>
                          
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            {favorite.service.descripcion}
                          </p>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              <span>{formatDuration(favorite.service.duracionMin)}</span>
                            </div>
                            <Separator orientation="vertical" className="h-4" />
                            <span className="font-semibold text-lg text-red-600 dark:text-red-400">
                              {formatPrice(favorite.service.precio)}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                            <span className="font-medium">En:</span>
                            <span>{favorite.service.business.nombre}</span>
                          </div>
                          
                          <Button 
                            size="sm" 
                            className="bg-red-600 hover:bg-red-700 text-white"
                          >
                            Reservar Ahora
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Negocios Tab */}
          <TabsContent value="negocios" className="space-y-4">
            {loadingBusinesses ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
                <p className="text-gray-600 dark:text-gray-400 mt-2">Cargando negocios favoritos...</p>
              </div>
            ) : favoriteBusinesses.length === 0 ? (
              <div className="text-center py-12">
                <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No tienes negocios favoritos
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Explora barberías y marca tus favoritas
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {favoriteBusinesses.map((favorite) => (
                  <Card key={favorite.id} className="bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm border border-red-100 dark:border-gray-700 hover:shadow-lg transition-all">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="relative">
                          <img
                            src={favorite.business.logoUrl || "/api/placeholder/80/80"}
                            alt={favorite.business.nombre}
                            className="w-16 h-16 rounded-lg object-cover border-2 border-white dark:border-gray-700 shadow-sm"
                          />
                          <div className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1">
                            <Heart className="h-3 w-3 fill-current" />
                          </div>
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-semibold text-gray-900 dark:text-white">
                                {favorite.business.nombre}
                              </h3>
                              {favorite.business.description && (
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                  {favorite.business.description}
                                </p>
                              )}
                            </div>
                            
                            <div className="flex items-center gap-1 text-sm">
                              <Star className="h-4 w-4 text-yellow-500 fill-current" />
                              <span className="font-medium text-gray-900 dark:text-white">
                                {Number(favorite.business.rating).toFixed(1)}
                              </span>
                              <span className="text-gray-500 dark:text-gray-400">
                                ({favorite.business.totalReviews})
                              </span>
                            </div>
                          </div>
                          
                          <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <MapPin className="h-4 w-4" />
                              <span>{favorite.business.direccion}</span>
                            </div>
                            
                            {favorite.business.phone && (
                              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                <Phone className="h-4 w-4" />
                                <span>{favorite.business.phone}</span>
                              </div>
                            )}
                          </div>
                          
                          <Button 
                            size="sm" 
                            className="bg-red-600 hover:bg-red-700 text-white"
                          >
                            Ver Barbería
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}