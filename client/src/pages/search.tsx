import { useState, useEffect, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Search as SearchIcon, MapPin, Star, Filter, Calendar, Home, Building2, User, Phone, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthRequired } from "@/hooks/useAuthRequired";
import AuthRequiredModal from "@/components/auth-required-modal";
import { apiRequest } from "@/lib/queryClient";

interface SearchResult {
  id: string;
  type: 'business' | 'barber';
  // Business fields
  nombre?: string;
  descripcion?: string;
  direccion?: string;
  telefono?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
  horarioSemana?: string;
  horarioFinSemana?: string;
  duennoId?: string;
  duennoNombre?: string;
  logoUrl?: string;
  imagen?: string;
  // Barber fields
  userId?: string;
  businessId?: string;
  especialidades?: string;
  experiencia?: string;
  disponibilidad?: string;
  tarifa?: number;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  userProfileImage?: string;
  profileImageUrl?: string;
  businessName?: string;
  businessAddress?: string;
  businessLatitude?: number;
  businessLongitude?: number;
  // Common fields
  distance?: number;
  creadoEn?: string;
  // New rating and review fields
  rating?: number;
  totalReviews?: number;
  phone?: string;
  description?: string;
}

export default function Search() {
  const [, setLocation] = useLocation();
  const { requireAuth, showAuthModal, closeAuthModal } = useAuthRequired();
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [locationGranted, setLocationGranted] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [searchType, setSearchType] = useState<'all' | 'businesses' | 'barbers'>('all');
  const [serviceType, setServiceType] = useState<'fisico' | 'domicilio'>('fisico');
  const queryClient = useQueryClient();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Debounce search term to reduce API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Search query for businesses and barbers with infinite scroll
  const {
    data: searchData,
    fetchNextPage: fetchNextSearchPage,
    hasNextPage: hasNextSearchPage,
    isFetchingNextPage: isFetchingNextSearchPage,
    isLoading: isSearching,
    isError: isSearchError,
    refetch: refetchSearch
  } = useInfiniteQuery({
    queryKey: ["/api/search", { 
      q: debouncedSearchTerm, 
      lat: userLocation?.lat, 
      lng: userLocation?.lng, 
      type: searchType,
      serviceType: serviceType,
      tipoServicio: serviceType
    }],
    queryFn: async ({ pageParam = 0 }) => {
      const params = new URLSearchParams();
      if (debouncedSearchTerm) params.append('q', debouncedSearchTerm);
      if (userLocation?.lat) params.append('lat', userLocation.lat.toString());
      if (userLocation?.lng) params.append('lng', userLocation.lng.toString());
      if (searchType) params.append('type', searchType);
      if (serviceType) params.append('tipoServicio', serviceType);
      params.append('page', pageParam.toString());
      params.append('limit', '10');
      
      const response = await fetch(`/api/search?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to search');
      return response.json();
    },
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.hasMore ? allPages.length : undefined;
    },
    initialPageParam: 0,
    enabled: !!debouncedSearchTerm && debouncedSearchTerm.length > 2
  });

  // All businesses query (when no search term) with infinite scroll
  const {
    data: businessesData,
    fetchNextPage: fetchNextBusinessPage,
    hasNextPage: hasNextBusinessPage,
    isFetchingNextPage: isFetchingNextBusinessPage,
    isLoading: isLoadingAll,
    isError: isBusinessError,
    refetch: refetchBusinesses
  } = useInfiniteQuery({
    queryKey: ["/api/businesses/all", { 
      lat: userLocation?.lat,
      lng: userLocation?.lng,
      serviceType: serviceType
    }],
    queryFn: async ({ pageParam = 0 }) => {
      const params = new URLSearchParams();
      if (userLocation?.lat) params.append('lat', userLocation.lat.toString());
      if (userLocation?.lng) params.append('lng', userLocation.lng.toString());
      if (serviceType) params.append('tipoServicio', serviceType);
      params.append('page', pageParam.toString());
      params.append('limit', '10');
      
      const response = await fetch(`/api/businesses/all?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to fetch businesses');
      return response.json();
    },
    getNextPageParam: (lastPage, allPages) => {
      return lastPage.hasMore ? allPages.length : undefined;
    },
    initialPageParam: 0,
    enabled: !searchTerm
  });

  // Flatten the infinite query data
  const searchResults = searchData?.pages.flatMap(page => page.results || page) || [];
  const allBusinesses = businessesData?.pages.flatMap(page => page.results || page) || [];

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

  // WebSocket effect for real-time updates
  useEffect(() => {
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("WebSocket connected for search updates");
    };

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log("WebSocket message received:", message);

        // Handle business and barber updates that affect search results
        if (message.type === 'business_created' || 
            message.type === 'business_updated' ||
            message.type === 'barber_created' ||
            message.type === 'barber_updated') {
          
          // Invalidate search queries to refresh results
          queryClient.invalidateQueries({ queryKey: ["/api/search"] });
          queryClient.invalidateQueries({ queryKey: ["/api/businesses/all"] });
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    socket.onerror = (error) => {
      console.error("WebSocket error:", error);
    };

    return () => {
      socket.close();
    };
  }, [queryClient]);

  // Infinite scroll effect
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const handleScrollEvent = (e: Event) => {
      const target = e.target as HTMLDivElement;
      const scrollPosition = target.scrollTop + target.clientHeight;
      const scrollHeight = target.scrollHeight;
      
      // Trigger next page when 90% scrolled and not already fetching
      if (scrollPosition >= scrollHeight * 0.9) {
        if (searchTerm && hasNextSearchPage && !isFetchingNextSearchPage) {
          fetchNextSearchPage();
        } else if (!searchTerm && hasNextBusinessPage && !isFetchingNextBusinessPage) {
          fetchNextBusinessPage();
        }
      }
    };

    container.addEventListener('scroll', handleScrollEvent);
    return () => container.removeEventListener('scroll', handleScrollEvent);
  }, [
    searchTerm, 
    hasNextSearchPage, 
    isFetchingNextSearchPage, 
    fetchNextSearchPage,
    hasNextBusinessPage,
    isFetchingNextBusinessPage,
    fetchNextBusinessPage
  ]);

  // Get the results to display based on search state
  const displayResults: SearchResult[] = searchTerm ? searchResults : allBusinesses;
  const isLoading = searchTerm ? isSearching : isLoadingAll;

  // Helper function to render a search result card
  const renderResultCard = (result: SearchResult) => {
    const isBarber = result.type === 'barber';
    const name = isBarber ? result.userName : result.nombre;
    const address = isBarber ? result.businessAddress : result.direccion;
    const description = isBarber ? result.especialidades : result.descripcion;
    
    return (
      <div
        key={result.id}
        className="premium-appointment-card overflow-hidden cursor-pointer hover:shadow-lg transition-shadow duration-200"
        onClick={() => handleResultClick(result)}
      >
        <div className="h-48 bg-gray-200 relative flex items-center justify-center">
          {/* Show actual business/barber image if available, otherwise show default profile icon */}
          {(isBarber ? (result.userProfileImage || result.profileImageUrl) : (result.logoUrl || result.imagen)) ? (
            <img
              src={isBarber ? (result.userProfileImage || result.profileImageUrl) : (result.logoUrl || result.imagen)}
              alt={name || 'Barbería'}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-gray-500" />
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant={isBarber ? "secondary" : "default"} className="bg-white/90 text-gray-800 border-0">
              {isBarber ? "Barbero" : "Barbería"}
            </Badge>
          </div>
          {result.distance && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-black/70 text-white">
                {result.distance.toFixed(1)} km
              </Badge>
            </div>
          )}
        </div>
        
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <h3 className="font-semibold text-lg text-white mb-1">{name}</h3>
              {isBarber && result.businessName && (
                <p className="text-sm text-white/70 mb-1">en {result.businessName}</p>
              )}
              <div className="flex items-center text-white/60 text-sm">
                <MapPin className="w-4 h-4 mr-1" />
                <span>{address}</span>
              </div>
            </div>
          </div>

          {description && (
            <p className="text-white/80 text-sm mb-3 line-clamp-2">{description}</p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="ml-1 text-sm font-medium text-white">{result.rating || '4.5'}</span>
                <span className="ml-1 text-sm text-white/60">({result.totalReviews || '25'})</span>
              </div>
              {(result.telefono || result.phone) && (
                <div className="flex items-center">
                  <Phone className="w-4 h-4 text-white/60" />
                  <span className="ml-1 text-sm text-white/70">{result.telefono || result.phone}</span>
                </div>
              )}
            </div>
            
            <Button
              size="sm"
              className="bg-white/20 hover:bg-white/30 text-white border-white/20"
              onClick={(e) => {
                e.stopPropagation();
                if (isBarber) {
                  requireAuth(() => {
                    setLocation(`/user/${result.userId}`);
                  }, "Para reservar citas necesitas una cuenta");
                } else {
                  setLocation(`/business/${result.id}`);
                }
              }}
            >
              <Calendar className="w-4 h-4 mr-1" />
              {isBarber ? "Reservar" : "Ver más"}
            </Button>
          </div>
        </div>
      </div>
    );
  };

  const handleResultClick = (result: SearchResult) => {
    if (result.type === 'barber') {
      // Navigate to user profile page for barbers
      setLocation(`/user/${result.userId}`);
    } else {
      setLocation(`/business/${result.id}`);
    }
  };

  return (
    <div 
      ref={scrollContainerRef}
      className="min-h-screen premium-gradient px-6 py-6 pb-24 overflow-y-auto"
    >
      {/* Search Bar */}
      <div className="relative mb-4">
        <SearchIcon className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <Input
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar barberías, servicios..."
          className="pl-10 pr-4"
        />
      </div>
      {/* Service type toggle */}
      <div className="flex items-center justify-between p-3 glass-card-premium mb-6">
        <div className="flex items-center gap-2">
          <Building2 className={`h-4 w-4 ${serviceType === 'fisico' ? 'text-blue-400' : 'text-gray-400'}`} />
          <Label htmlFor="service-toggle" className="text-sm font-medium text-white">
            {serviceType === 'fisico' ? 'Barberías Físicas' : 'Servicios a Domicilio'}
          </Label>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-xs ${serviceType === 'fisico' ? 'font-medium text-blue-400' : 'text-gray-400'}`}>
            Físico
          </span>
          <Switch
            id="service-toggle"
            checked={serviceType === 'domicilio'}
            onCheckedChange={(checked) => setServiceType(checked ? 'domicilio' : 'fisico')}
          />
          <span className={`text-xs ${serviceType === 'domicilio' ? 'font-medium text-blue-400' : 'text-gray-400'}`}>
            Domicilio
          </span>
          <Home className={`h-4 w-4 ${serviceType === 'domicilio' ? 'text-blue-400' : 'text-gray-400'}`} />
        </div>
      </div>
      <div>
        {/* Location Status */}
        <div className="mb-6">
          {locationGranted ? (
            <div className="flex items-center text-green-600 text-sm">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-[#70ffa5]">Ubicación detectada - Mostrando resultados cercanos</span>
            </div>
          ) : (
            <div className="glass-card-premium p-4">
              <div className="flex items-center text-blue-300 text-sm mb-2">
                <MapPin className="w-4 h-4 mr-2" />
                <span className="font-medium">Habilita la ubicación para mejores resultados</span>
              </div>
              <p className="text-gray-300 text-xs">
                Permitir acceso a la ubicación te ayudará a encontrar barberías cerca de ti
              </p>
              <Button
                onClick={() => window.location.reload()}
                size="sm"
                className="mt-2 bg-blue-600 text-white hover:bg-blue-700"
              >
                Habilitar Ubicación
              </Button>
            </div>
          )}
        </div>

        {/* Search Type Filter */}
        <div className="flex items-center space-x-3 mb-6">
          <Button 
            variant={searchType === 'all' ? "default" : "outline"} 
            size="sm"
            onClick={() => setSearchType('all')}
          >
            Todos
          </Button>
          <Button 
            variant={searchType === 'businesses' ? "default" : "outline"} 
            size="sm"
            onClick={() => setSearchType('businesses')}
          >
            Barberías
          </Button>
          <Button 
            variant={searchType === 'barbers' ? "default" : "outline"} 
            size="sm"
            onClick={() => setSearchType('barbers')}
          >
            Barberos
          </Button>
          <Button variant="outline" size="sm">
            <Filter className="w-4 h-4 mr-2" />
            Filtros
          </Button>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-[#ffffff]">
            {searchTerm ? `Resultados para "${searchTerm}"` : locationGranted ? "Cerca de ti" : "Resultados disponibles"} 
            {!isLoading && ` (${displayResults.length})`}
          </h2>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-4 mb-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass-card-premium overflow-hidden">
                <div className="h-48 bg-gray-600/30 animate-pulse" />
                <div className="p-4">
                  <div className="h-6 bg-gray-500/40 rounded animate-pulse mb-2" />
                  <div className="h-4 bg-gray-500/30 rounded animate-pulse mb-2 w-3/4" />
                  <div className="h-4 bg-gray-500/30 rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Results List */}
        {!isLoading && displayResults.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-4 mb-6">
              {displayResults.map((result) => renderResultCard(result))}
            </div>
            
            {/* Loading indicator for next page */}
            {(isFetchingNextSearchPage || isFetchingNextBusinessPage) && (
              <div className="text-center py-6">
                <div className="glass-card-premium p-4">
                  <div className="flex items-center justify-center space-x-2">
                    <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
                    <span className="text-sm text-gray-300">Cargando más resultados...</span>
                  </div>
                </div>
              </div>
            )}
            
            {/* End of results message */}
            {((searchTerm && !hasNextSearchPage) || (!searchTerm && !hasNextBusinessPage)) && 
             !isFetchingNextSearchPage && !isFetchingNextBusinessPage && (
              <div className="text-center py-8">
                <div className="text-gray-400 mb-2">
                  <div className="w-12 h-12 bg-gray-500/20 rounded-full mx-auto flex items-center justify-center">
                    <span className="text-lg">✨</span>
                  </div>
                </div>
                <p className="text-sm text-gray-400 font-medium">
                  ¡Has visto todos los resultados disponibles!
                </p>
              </div>
            )}
          </>
        )}

        {/* No Results */}
        {!isLoading && displayResults.length === 0 && searchTerm && (
          <div className="text-center py-12 glass-card-premium">
            <div className="text-gray-400 mb-4">
              <SearchIcon className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              No se encontraron resultados
            </h3>
            <p className="text-gray-300 mb-4">
              Intenta con otros términos de búsqueda o cambia los filtros
            </p>
            <Button
              onClick={() => setSearchTerm("")}
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
            >
              Ver todas las opciones disponibles
            </Button>
          </div>
        )}

        {/* No Location No Search */}
        {!isLoading && !searchTerm && !locationGranted && displayResults.length === 0 && (
          <div className="text-center py-12 glass-card-premium">
            <div className="text-gray-400 mb-4">
              <MapPin className="w-12 h-12 mx-auto" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">
              Habilita la ubicación para mejores resultados
            </h3>
            <p className="text-gray-300 mb-4">
              O comienza escribiendo en la barra de búsqueda para encontrar barberías
            </p>
          </div>
        )}


      </div>
      {/* Auth Required Modal */}
      <AuthRequiredModal
        isOpen={showAuthModal}
        onClose={closeAuthModal}
        message="Para reservar citas y acceder a más funciones necesitas una cuenta"
      />
    </div>
  );
}