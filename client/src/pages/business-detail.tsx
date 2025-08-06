import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  ArrowLeft, 
  MapPin, 
  Phone, 
  Clock,
  ChevronRight,
  Star,
  Home,
  Truck,
  Building2,
  Globe,
  Mail
} from "lucide-react";
import { useLocation } from "wouter";
import BarberCard from "@/components/barber-card";

export default function BusinessDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();

  const { data: business, isLoading } = useQuery({
    queryKey: ["/api/businesses", id],
  });

  const { data: barbers = [] } = useQuery({
    queryKey: ["/api/businesses", id, "barbers"],
    enabled: !!id,
  }) as { data: any[] };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Business not found</h2>
          <Button onClick={() => setLocation("/")}>Go Back</Button>
        </div>
      </div>
    );
  }
  // Format working hours display
  const formatWorkingHours = (workingHours: any) => {
    if (!workingHours || typeof workingHours === 'string') {
      return "Horario no disponible";
    }
    
    if (workingHours.start && workingHours.end) {
      return `${workingHours.start} - ${workingHours.end}`;
    }
    
    return "Horario no disponible";
  };

  // Format working days display
  const formatWorkingDays = (workingDays: any) => {
    if (!workingDays || !Array.isArray(workingDays)) {
      return [];
    }
    
    const dayNames = {
      monday: 'Lun',
      tuesday: 'Mar',
      wednesday: 'Mié',
      thursday: 'Jue',
      friday: 'Vie',
      saturday: 'Sáb',
      sunday: 'Dom'
    };
    
    return workingDays.map(day => dayNames[day as keyof typeof dayNames] || day);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3 sticky top-0 z-10">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation("/")}
            className="text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 p-2 mr-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate">
            {(business as any)?.nombre || "Negocio"}
          </h1>
        </div>
      </div>

      <div className="max-w-md mx-auto">
        {/* Hero Section with Business Image */}
        <div className="bg-white dark:bg-gray-800 mb-4">
          <div className="aspect-video w-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 relative overflow-hidden">
            {(business as any)?.logoUrl ? (
              <img 
                src={(business as any).logoUrl} 
                alt={(business as any)?.nombre}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <Building2 className="w-16 h-16 text-gray-400 dark:text-gray-500" />
              </div>
            )}
          </div>
          
          {/* Business Main Info */}
          <div className="p-4">
            <div className="flex items-start space-x-3 mb-4">
              <Avatar className="w-16 h-16 border-2 border-white dark:border-gray-700 shadow-lg">
                <AvatarImage src={(business as any)?.logoUrl} />
                <AvatarFallback className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 text-xl font-bold">
                  {((business as any)?.nombre || "N")[0]}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                  {(business as any)?.nombre || "Nombre del Negocio"}
                </h2>
                
                {/* Service Types */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {(business as any)?.tipoServicio && (
                    <Badge variant="secondary" className="text-xs">
                      <Home className="w-3 h-3 mr-1" />
                      Físico
                    </Badge>
                  )}
                  {(business as any)?.servicioADomicilio && (
                    <Badge variant="outline" className="text-xs">
                      <Truck className="w-3 h-3 mr-1" />
                      A Domicilio
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="flex items-start space-x-3 mb-3">
              <MapPin className="w-5 h-5 text-gray-400 dark:text-gray-500 mt-0.5" />
              <span className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                {(business as any)?.direccion || "Dirección no disponible"}
              </span>
            </div>

            {/* Contact Info */}
            <div className="space-y-2 mb-4">
              {(business as any)?.phone && (
                <div className="flex items-center space-x-3">
                  <Phone className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-300 text-sm">
                    {(business as any).phone}
                  </span>
                </div>
              )}
              
              {(business as any)?.email && (
                <div className="flex items-center space-x-3">
                  <Mail className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-300 text-sm">
                    {(business as any).email}
                  </span>
                </div>
              )}
              
              {(business as any)?.website && (
                <div className="flex items-center space-x-3">
                  <Globe className="w-5 h-5 text-gray-400 dark:text-gray-500" />
                  <span className="text-gray-600 dark:text-gray-300 text-sm">
                    {(business as any).website}
                  </span>
                </div>
              )}
            </div>

            {/* Working Hours */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                <span className="font-medium text-gray-900 dark:text-gray-100 text-sm">
                  Horarios de Atención
                </span>
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-300">
                <div className="mb-1">
                  <span className="font-medium">Horario: </span>
                  {formatWorkingHours((business as any)?.workingHours)}
                </div>
                <div>
                  <span className="font-medium">Días: </span>
                  {formatWorkingDays((business as any)?.workingDays).join(', ') || 'No especificado'}
                </div>
              </div>
            </div>

            {/* Home Service Info */}
            {(business as any)?.servicioADomicilio && (business as any)?.radioCobertura && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 mb-4">
                <div className="flex items-center space-x-2 mb-1">
                  <Truck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  <span className="font-medium text-blue-900 dark:text-blue-100 text-sm">
                    Servicio a Domicilio
                  </span>
                </div>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  Radio de cobertura: {(business as any).radioCobertura} km
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Description Section */}
        {(business as any)?.description && (
          <div className="bg-white dark:bg-gray-800 p-4 mb-4">
            <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100 mb-3">Acerca de</h3>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
              {(business as any).description}
            </p>
          </div>
        )}

        {/* Barbers Section */}
        <div className="bg-white dark:bg-gray-800 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">Nuestros Barberos</h3>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {barbers.length} {barbers.length === 1 ? 'barbero' : 'barberos'}
            </span>
          </div>

          <div className="space-y-3">
            {barbers.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Building2 className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  No hay barberos disponibles en este momento.
                </p>
              </div>
            ) : (
              (barbers as any[]).map((barber) => (
                <BarberCard
                  key={barber.id || barber.userId}
                  name={barber.userName || "Barbero"}
                  role="barber"
                  rating={barber.rating || 4.9}
                  reviewCount={barber.totalReviews || 0}
                  specialties={barber.especialidades || ["Corte", "Barba"]}
                  imageUrl={barber.userAvatar}
                  isAvailable={barber.disponibilidad !== false}
                  onClick={() => setLocation(`/user/${barber.userId || barber.id}`)}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
