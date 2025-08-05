import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search as SearchIcon, MapPin, Star, Filter, Calendar } from "lucide-react";
import { useLocation } from "wouter";

interface Business {
  id: string;
  name: string;
  address: string;
  rating: number;
  reviews: number;
  distance: number;
  specialties: string[];
  imageUrl: string;
  isOpen: boolean;
}

export default function Search() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [locationGranted, setLocationGranted] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    // Request location permission
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          setLocationGranted(true);
        },
        (error) => {
          console.log("Location access denied");
          setLocationGranted(false);
        }
      );
    }
  }, []);

  // Mock data for nearby businesses
  const mockBusinesses: Business[] = [
    {
      id: "1",
      name: "Elite Cuts Barbershop",
      address: "123 Main St, Miami, FL",
      rating: 4.8,
      reviews: 127,
      distance: 0.3,
      specialties: ["Fade", "Beard Trim", "Hot Towel"],
      imageUrl: "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
      isOpen: true,
    },
    {
      id: "2", 
      name: "Modern Man Barber",
      address: "456 Ocean Ave, Miami Beach, FL",
      rating: 4.6,
      reviews: 89,
      distance: 0.7,
      specialties: ["Scissor Cut", "Styling", "Shampoo"],
      imageUrl: "https://images.unsplash.com/photo-1622287162716-f311baa1a2b8?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
      isOpen: true,
    },
    {
      id: "3",
      name: "Classic Fade Studio",
      address: "789 Lincoln Rd, Miami Beach, FL", 
      rating: 4.9,
      reviews: 203,
      distance: 1.2,
      specialties: ["Traditional Cut", "Straight Razor", "Mustache"],
      imageUrl: "https://images.unsplash.com/photo-1621905252472-e52b725cb620?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
      isOpen: false,
    },
    {
      id: "4",
      name: "The Gentleman's Den",
      address: "321 Collins Ave, Miami Beach, FL",
      rating: 4.7,
      reviews: 156,
      distance: 1.8,
      specialties: ["Premium Service", "Luxury Experience", "Consultation"],
      imageUrl: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&h=200",
      isOpen: true,
    },
  ];

  const filteredBusinesses = mockBusinesses.filter(business =>
    business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    business.specialties.some(specialty => 
      specialty.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleBusinessClick = (businessId: string) => {
    setLocation(`/business/${businessId}`);
  };

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="font-semibold text-lg text-gray-900 mb-4">Buscar</h1>
        
        {/* Search Bar */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <Input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar barberías, servicios..."
            className="pl-10 pr-4"
          />
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Location Status */}
        <div className="mb-6">
          {locationGranted ? (
            <div className="flex items-center text-green-600 text-sm">
              <MapPin className="w-4 h-4 mr-2" />
              <span>Ubicación detectada - Mostrando resultados cercanos</span>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center text-blue-800 text-sm mb-2">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="font-medium">Habilita la ubicación para mejores resultados</span>
              </div>
              <p className="text-blue-700 text-xs">
                Permitir acceso a la ubicación te ayudará a encontrar barberías cerca de ti
              </p>
              <Button
                onClick={() => window.location.reload()}
                size="sm"
                className="mt-2 bg-blue-600 text-white"
              >
                Habilitar Ubicación
              </Button>
            </div>
          )}
        </div>

        {/* Filter Options */}
        <div className="flex items-center space-x-3 mb-6">
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
          <Button variant="outline" size="sm">
            Distancia
          </Button>
          <Button variant="outline" size="sm">
            Calificación
          </Button>
          <Button variant="outline" size="sm">
            Precio
          </Button>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            {locationGranted ? "Cerca de ti" : "Barberías disponibles"} ({filteredBusinesses.length})
          </h2>
        </div>

        {/* Business List */}
        <div className="space-y-4">
          {filteredBusinesses.map((business) => (
            <div
              key={business.id}
              onClick={() => handleBusinessClick(business.id)}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="flex">
                {/* Business Image */}
                <img
                  src={business.imageUrl}
                  alt={business.name}
                  className="w-24 h-24 object-cover"
                />
                
                {/* Business Info */}
                <div className="flex-1 p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-semibold text-gray-900">{business.name}</h3>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <MapPin className="w-3 h-3 mr-1" />
                        <span>{business.address}</span>
                        {locationGranted && (
                          <span className="ml-2">• {business.distance} km</span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end">
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium ml-1">{business.rating}</span>
                        <span className="text-xs text-gray-500 ml-1">({business.reviews})</span>
                      </div>
                      <Badge 
                        variant={business.isOpen ? "default" : "secondary"}
                        className={`mt-1 text-xs ${
                          business.isOpen 
                            ? "bg-green-100 text-green-800" 
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {business.isOpen ? "Abierto" : "Cerrado"}
                      </Badge>
                    </div>
                  </div>
                  
                  {/* Specialties */}
                  <div className="flex flex-wrap gap-1 mb-2">
                    {business.specialties.slice(0, 3).map((specialty, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Action Button */}
                  <Button size="sm" className="bg-primary text-white mt-2">
                    <Calendar className="w-3 h-3 mr-1" />
                    Ver Disponibilidad
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {filteredBusinesses.length === 0 && searchTerm && (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <SearchIcon className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No se encontraron resultados
            </h3>
            <p className="text-gray-600 mb-4">
              Intenta con otros términos de búsqueda o revisa los filtros
            </p>
            <Button
              onClick={() => setSearchTerm("")}
              variant="outline"
            >
              Ver todas las barberías
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}