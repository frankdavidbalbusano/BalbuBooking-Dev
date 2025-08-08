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
          {(business as any)?.nombre || "Negocio"}
        </h1>
      </div>

      <div className="pb-20">
        {/* Hero Section with Business Image */}
        <div className="p-4">
          <div className="aspect-video w-full bg-gradient-to-br from-gray-600 to-gray-800 relative overflow-hidden rounded-2xl mb-4">
            {(business as any)?.logo_url ? (
              <img 
                src={(business as any).logo_url} 
                alt={(business as any)?.nombre}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <Building2 className="w-16 h-16 text-white/50" />
              </div>
            )}
          </div>
          
          {/* Business Main Info */}
          <div className="flex items-start space-x-3 mb-4">
            <Avatar className="w-16 h-16 border-2 border-white/20">
              <AvatarImage src={(business as any)?.logo_url} />
              <AvatarFallback className="bg-white/20 text-white text-xl font-bold">
                {((business as any)?.nombre || "N")[0]}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-white mb-1">
                {(business as any)?.nombre || "Nombre del Negocio"}
              </h2>
              
              {/* Service Types */}
              <div className="flex flex-wrap gap-1 mb-2">
                <Badge variant="secondary" className="text-xs bg-white/20 text-white">
                  <Home className="w-3 h-3 mr-1" />
                  Físico
                </Badge>
                {(business as any)?.ofrece_servicio_domicilio && (
                  <Badge variant="outline" className="text-xs border-white/20 text-white/80">
                    <Truck className="w-3 h-3 mr-1" />
                    A Domicilio
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="flex items-start space-x-3 mb-4">
            <MapPin className="w-5 h-5 text-white/70 mt-0.5" />
            <span className="text-white/80 text-sm leading-relaxed">
              {(business as any)?.direccion || "Dirección no disponible"}
            </span>
          </div>
        </div>

        {/* Working Hours Section */}
        <div className="px-4 mb-4">
          <div className="glass-card p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-5 h-5 text-white/70" />
              <h3 className="text-white font-semibold">Horarios de Atención</h3>
            </div>
            <div className="space-y-1">
              <div className="text-white/80">
                <span className="font-medium">Horario:</span> {formatWorkingHours((business as any)?.working_hours)}
              </div>
              <div className="text-white/80">
                <span className="font-medium">Días:</span> {formatWorkingDays((business as any)?.working_days)?.join(', ') || 'No especificado'}
              </div>
            </div>
          </div>
        </div>

        {/* Barbers Section */}
        <div className="px-4">
          <div className="glass-card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Nuestros Barberos</h3>
              <span className="text-white/60 text-sm">{barbers.length} barbero{barbers.length !== 1 ? 's' : ''}</span>
            </div>
            
            {barbers.length > 0 ? (
              <div className="space-y-3">
                {barbers.map((barber: any) => (
                  <div 
                    key={barber.id}
                    className="glass-card p-4 cursor-pointer hover:bg-white/10 transition-colors"
                    onClick={() => setLocation(`/user/${barber.userId || barber.id}`)}
                  >
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-12 h-12 border-2 border-white/20">
                        <AvatarImage src={barber.profileImageUrl} />
                        <AvatarFallback className="bg-white/20 text-white font-bold">
                          {(barber.nombre || barber.name || 'B')[0]}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-semibold text-white">{barber.nombre || barber.name || 'Barbero'}</h4>
                          <Badge variant="secondary" className="text-xs bg-blue-500/20 text-blue-300">
                            Barber
                          </Badge>
                        </div>
                        
                        <div className="flex items-center space-x-1 mt-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="text-sm text-white/80">
                            {barber.rating || '4.9'} ({barber.reviewsCount || '0'})
                          </span>
                        </div>
                        
                        {barber.especialidades && (
                          <p className="text-sm text-white/70 mt-1">{barber.especialidades}</p>
                        )}
                      </div>
                      
                      <ChevronRight className="w-5 h-5 text-white/40" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-white/60">No hay barberos disponibles</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}