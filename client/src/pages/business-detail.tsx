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
        {/* Large Background Image */}
        <div className="relative h-64 overflow-hidden">
          <img 
            src="/api/placeholder/600/300"
            alt="Interior de la barbería" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
          
          {/* Business Avatar positioned at bottom left */}
          <div className="absolute bottom-4 left-4">
            <Avatar className="w-20 h-20 border-4 border-white/30">
              <AvatarImage src={(business as any)?.logoUrl} />
              <AvatarFallback className="bg-white/20 text-white text-2xl font-bold">
                {((business as any)?.nombre || "M")[0]}
              </AvatarFallback>
            </Avatar>
          </div>
        </div>

        {/* Business Info Section */}
        <div className="px-4 py-4">
          <h2 className="text-2xl font-bold text-white mb-1">
            {(business as any)?.nombre || "Machete"}
          </h2>
          <p className="text-white/70 text-sm mb-4">
            @ {(business as any)?.tipoServicio === 'fisico' ? 'Fisico' : 'Domicilio'}
          </p>
          
          {/* Address */}
          <div className="flex items-center space-x-2 mb-6">
            <MapPin className="w-4 h-4 text-white/70" />
            <span className="text-white/80 text-sm">
              {(business as any)?.direccion || "9726 SW 147th CT"}
            </span>
          </div>
        </div>

        {/* Working Hours Section - Glass Style */}
        <div className="px-4 mb-6">
          <div className="glass-card p-4 rounded-2xl">
            <div className="flex items-center space-x-2 mb-3">
              <Clock className="w-5 h-5 text-white/70" />
              <h3 className="text-white font-semibold">Horarios de Atención</h3>
            </div>
            <div className="space-y-2">
              <div className="text-white/80">
                <span className="font-medium">Horario: </span>
                <span>{formatWorkingHours((business as any)?.workingHours) || "Horario no disponible"}</span>
              </div>
              <div className="text-white/80">
                <span className="font-medium">Días: </span>
                <span>{formatWorkingDays((business as any)?.workingDays)?.join(', ') || "No especificado"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Barbers Section */}
        <div className="px-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">Nuestros Barberos</h3>
            <span className="text-white/60 text-sm">{barbers.length || 1} barbero{(barbers.length || 1) !== 1 ? 's' : ''}</span>
          </div>
          
          {/* Single Barber Card - Matches the image design */}
          <div className="glass-card p-4 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors"
               onClick={() => setLocation(`/user/f7841275-5cea-4b2e-8615-3a306aaa8605`)}>
            <div className="flex items-center space-x-3">
              <Avatar className="w-14 h-14 border-2 border-white/20">
                <AvatarImage src="/api/placeholder/100/100" />
                <AvatarFallback className="bg-white/20 text-white font-bold text-lg">
                  M
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="font-semibold text-white text-lg">Machete</h4>
                  <Badge className="text-xs bg-blue-500 hover:bg-blue-600 text-white px-2 py-1">
                    Barber
                  </Badge>
                </div>
                
                <div className="flex items-center space-x-1 mb-2">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="text-sm text-white/80 font-medium">
                    4.9 (0)
                  </span>
                </div>
                
                <p className="text-sm text-white/70">Corte, Barba</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}