import { useParams, useRoute } from "wouter";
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

interface Business {
  id: string;
  nombre: string;
  descripcion?: string;
  direccion?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
  imagen?: string;
  tipoServicio?: string;
  servicioADomicilio?: boolean;
  radioCobertura?: number;
  workingHours?: { start: string; end: string };
  workingDays?: string[];
  latitude?: number;
  longitude?: number;
  duennoId?: string;
}

interface Barber {
  id: string;
  userId: string;
  businessId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  totalReviews: number;
  isAvailable: boolean;
  especialidades?: string;
}

export default function BusinessDetail() {
  const [match, params] = useRoute("/business/:businessId");
  const id = params?.businessId;
  const [, setLocation] = useLocation();

  const { data: business, isLoading, error } = useQuery<Business>({
    queryKey: [`/api/businesses/${id}`],
    enabled: !!id,
  });

  // Debug logging removed

  const { data: barbers = [] } = useQuery<Barber[]>({
    queryKey: [`/api/businesses/${id}/barbers`],
    enabled: !!id && !!business,
  });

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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--premium-gradient)' }}>
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--premium-gradient)' }}>
        <div className="glass-card p-6 text-center">
          <h2 className="text-xl font-semibold text-white mb-2">Negocio no encontrado</h2>
          <Button 
            onClick={() => setLocation("/")} 
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            Volver al inicio
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--premium-gradient)' }}>
      {/* Header */}
      <div className="glass-card border-b border-white/20 px-4 py-4 flex items-center">
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setLocation("/")}
          className="text-white hover:bg-white/10 p-2 mr-2 rounded-full"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-semibold text-white">
          {business?.nombre || "Negocio"}
        </h1>
      </div>

      <div className="pb-20">
        {/* Large Background Image with Barbershop Interior */}
        <div className="relative h-64 overflow-hidden">
          <div className="w-full h-full bg-gradient-to-br from-amber-900 via-amber-800 to-amber-900 relative overflow-hidden">
            {/* Simulated barbershop interior pattern */}
            <div className="absolute inset-0 opacity-30">
              <div className="absolute top-4 left-4 w-8 h-8 bg-amber-600 rounded-full"></div>
              <div className="absolute top-12 right-8 w-6 h-6 bg-amber-700 rounded-full"></div>
              <div className="absolute bottom-8 left-8 w-4 h-4 bg-amber-500 rounded-full"></div>
              <div className="absolute bottom-4 right-12 w-10 h-10 bg-amber-600 rounded-full"></div>
            </div>
            {business?.logoUrl && (
              <img 
                src={business.logoUrl}
                alt="Interior de la barbería" 
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          
          {/* Business Avatar positioned at bottom left - matching design */}
          <div className="absolute bottom-4 left-4">
            <Avatar className="w-20 h-20 border-4 border-white/30">
              <AvatarImage src={business?.logoUrl} />
              <AvatarFallback className="bg-white/20 text-white text-2xl font-bold">
                {business?.nombre?.charAt(0)?.toUpperCase() || "M"}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>

        {/* Business Info Section */}
        <div className="px-4 py-4">
          <h2 className="text-2xl font-bold text-white mb-1">
            {business?.nombre || "Machete"}
          </h2>
          <p className="text-white/70 text-sm mb-4">
            @ {business?.tipoServicio === 'fisico' ? 'Fisico' : business?.tipoServicio || 'Fisico'}
          </p>
          
          {/* Address */}
          <div className="flex items-center space-x-2 mb-6">
            <MapPin className="w-4 h-4 text-white/70" />
            <span className="text-white/80 text-sm">
              {business?.direccion || "9726 SW 147th CT"}
            </span>
          </div>
        </div>

        {/* Working Hours Section - Exact Design Match */}
        <div className="px-4 mb-6">
          <div className="glass-card p-4 rounded-2xl">
            <div className="flex items-center space-x-2 mb-3">
              <Clock className="w-5 h-5 text-white/70" />
              <h3 className="text-white font-semibold">Horarios de Atención</h3>
            </div>
            <div className="space-y-2">
              <div className="text-white/80">
                <span className="font-medium">Horario: </span>
                <span>{formatWorkingHours(business?.workingHours) || "Horario no disponible"}</span>
              </div>
              <div className="text-white/80">
                <span className="font-medium">Días: </span>
                <span>{formatWorkingDays(business?.workingDays)?.join(', ') || "No especificado"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Barbers Section - Dynamic Data */}
        <div className="px-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Nuestros Barberos</h3>
            <span className="text-white/60 text-sm">{barbers.length} barbero{barbers.length !== 1 ? 's' : ''}</span>
          </div>
          
          {barbers.length > 0 ? (
            <div className="space-y-3">
              {barbers.map((barber) => (
                <div 
                  key={barber.id}
                  className="glass-card p-4 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors"
                  onClick={() => setLocation(`/user/${barber.userId || barber.id}`)}
                >
                  <div className="flex items-center space-x-3">
                    <Avatar className="w-14 h-14 border-2 border-white/20">
                      <AvatarImage src={barber.userAvatar} />
                      <AvatarFallback className="bg-white/20 text-white font-bold text-lg">
                        {(barber.userName || 'B').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-white text-lg">
                          {barber.userName || 'Barbero'}
                        </h4>
                        <Badge className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1">
                          Barber
                        </Badge>
                      </div>
                      
                      <div className="flex items-center space-x-1 mb-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm text-white/80 font-medium">
                          {barber.rating || '4.9'} ({barber.totalReviews || '0'})
                        </span>
                      </div>
                      
                      <p className="text-sm text-white/70">
                        {barber.especialidades || 'Corte, Barba'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-card p-8 rounded-2xl text-center">
              <div className="text-white/60">No hay barberos disponibles</div>
            </div>
          )}
        </div>

        {/* Book Appointment Button - Fixed at bottom */}
        <div className="px-4 py-6">
          {barbers.length > 0 ? (
            <Button
              onClick={() => {
                console.log("🔍 Navigating to book with barberId:", barbers[0].id);
                setLocation(`/book/${barbers[0].id}`);
              }}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-full text-lg font-semibold"
              size="lg"
            >
              Reservar Cita
            </Button>
          ) : (
            <Button
              disabled
              className="w-full bg-gray-500 text-white py-4 rounded-full text-lg font-semibold"
              size="lg"
            >
              No hay barberos disponibles
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}