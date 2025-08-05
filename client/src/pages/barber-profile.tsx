import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  ArrowLeft, 
  Star, 
  MapPin, 
  Phone, 
  MessageCircle, 
  Calendar, 
  Share,
  Crown,
  BarChart3,
  Grid3X3,
  Settings,
  Clock,
  ChevronRight,
  User,
  Home
} from "lucide-react";
import { US_STATES, getCountiesByState } from "@/data/locations";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

export default function BarberProfile() {
  const params = useParams();
  const barberId = params.id;
  const [, setLocation] = useLocation();
  const [offersHomeServices, setOffersHomeServices] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('FL');
  const [selectedCounties, setSelectedCounties] = useState<string[]>(['miami-dade']);
  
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

      {/* Account Management Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-3">Cuenta</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <span className="text-gray-700">Información Personal</span>
              <Button variant="ghost" size="sm" className="text-gray-400">
                <ArrowLeft className="w-4 h-4 rotate-180" />
              </Button>
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <span className="text-gray-700">Métodos de Pago</span>
              <Button variant="ghost" size="sm" className="text-gray-400">
                <ArrowLeft className="w-4 h-4 rotate-180" />
              </Button>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-gray-700">Notificaciones</span>
              <Button variant="ghost" size="sm" className="text-gray-400">
                <ArrowLeft className="w-4 h-4 rotate-180" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Panel de Proveedor Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-3 text-gray-800">Panel de Proveedor</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <Crown className="w-5 h-5 text-blue-600" />
                <div>
                  <span className="text-gray-700 font-medium">Suscripción</span>
                  <Badge className="ml-2 bg-green-100 text-green-700 text-xs">Premium</Badge>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
            <div className="flex items-center justify-between py-3 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">Dashboard</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-3">
                <Grid3X3 className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">Mi Feed</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Configuración de Barbero Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-3 text-gray-800">Configuración de Barbero</h3>
          <div className="space-y-4">
            <button 
              onClick={() => setLocation('/services-management')}
              className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Settings className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">Mis Servicios</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
            <button 
              onClick={() => setLocation('/availability-management')}
              className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">Disponibilidad</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
            <button 
              onClick={() => setLocation('/reviews-management')}
              className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Star className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">Reseñas</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Gestión de Negocio Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-3 text-gray-800">Gestión de Negocio</h3>
          <div className="space-y-4">
            <button 
              onClick={() => setLocation('/business-management')}
              className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <Settings className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">Editar Negocio</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
            <button 
              onClick={() => setLocation('/business-locations')}
              className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <MapPin className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">Mis Locaciones</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
            <button 
              onClick={() => setLocation('/staff-management')}
              className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-blue-600" />
                <span className="text-gray-700 font-medium">Gestionar Personal</span>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Business Profile Section */}
      <Card className="mx-4 mb-4">
        <CardContent className="p-4">
          <h3 className="font-bold text-lg mb-4 text-gray-800">Business Profile</h3>
          
          {/* Business Image */}
          <div className="mb-4">
            <h4 className="font-medium text-gray-700 mb-2">Business Image</h4>
            <div className="relative bg-gray-600 rounded-lg h-48 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="text-6xl font-bold opacity-30 mb-2">BA</div>
                <div className="flex items-center justify-center mb-2">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1v-2zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-sm">Tap to Change Image</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2 text-center italic">
              Default image will be used if none is uploaded
            </p>
          </div>

          {/* Business Details */}
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-700 mb-1">
                Business Name <span className="text-red-500">*</span>
              </h4>
              <p className="text-gray-900">BarberShop</p>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-1">Physical Address</h4>
              <p className="text-gray-900">9726 sw ave 1</p>
            </div>

            {/* Offer Home Services Toggle */}
            <div className="flex items-center justify-between py-3 border-t border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-blue-100 rounded flex items-center justify-center">
                  <Home className="w-4 h-4 text-blue-600" />
                </div>
                <span className="font-medium text-gray-700">Offer home services</span>
              </div>
              <Switch 
                checked={offersHomeServices} 
                onCheckedChange={setOffersHomeServices}
                className="data-[state=checked]:bg-blue-600" 
              />
            </div>

            {/* Service Area Configuration - Only show when home services enabled */}
            {offersHomeServices && (
              <div className="pt-3 border-t border-gray-100 space-y-4">
                <h4 className="font-medium text-gray-700 mb-3">Service Area</h4>
                
                {/* State Selection */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-600">Estado</label>
                  <Select value={selectedState} onValueChange={setSelectedState}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecciona un estado" />
                    </SelectTrigger>
                    <SelectContent>
                      {US_STATES.map((state) => (
                        <SelectItem key={state.value} value={state.value}>
                          {state.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* County Selection */}
                {selectedState && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-600">Condados</label>
                    <Select 
                      value={selectedCounties[0] || ""} 
                      onValueChange={(value) => setSelectedCounties([value])}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Selecciona condados" />
                      </SelectTrigger>
                      <SelectContent>
                        {getCountiesByState(selectedState).map((county) => (
                          <SelectItem key={county.value} value={county.value}>
                            {county.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Service Area Summary */}
                <div className="flex items-center text-gray-600 pt-2">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span className="text-sm">
                    {selectedState ? '1' : '0'} state(s), {selectedCounties.length} county(ies)
                  </span>
                </div>
              </div>
            )}

            {/* Static Service Area when home services disabled */}
            {!offersHomeServices && (
              <div className="pt-3 border-t border-gray-100">
                <h4 className="font-medium text-gray-700 mb-3">Service Area</h4>
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span className="text-sm">Servicios solo en ubicación física</span>
                </div>
                <p className="text-xs text-gray-500 mt-1 italic">
                  Activa servicios a domicilio para configurar área de servicio
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Footer Links */}
      <div className="mx-4 mb-20 space-y-3 text-center">
        <button className="text-gray-500 text-sm hover:text-blue-600 transition-colors">
          Términos de Servicio
        </button>
        <button className="text-gray-500 text-sm hover:text-blue-600 transition-colors">
          Centro de Ayuda
        </button>
        <button className="text-gray-500 text-sm hover:text-blue-600 transition-colors">
          Política de Privacidad
        </button>
        <button className="text-gray-500 text-sm hover:text-blue-600 transition-colors">
          Contáctanos
        </button>
      </div>

      {/* Footer Links */}
      <div className="mx-4 mb-6 space-y-2 text-center">
        <p className="text-sm text-gray-500">Términos de Servicio</p>
        <p className="text-sm text-gray-500">Centro de Ayuda</p>
        <p className="text-sm text-gray-500">Política de Privacidad</p>
        <p className="text-sm text-gray-500">Contáctanos</p>
      </div>

      {/* Logout Button */}
      <div className="mx-4 mb-6">
        <Button
          variant="outline"
          className="w-full py-3 border-red-200 text-red-600 hover:bg-red-50"
          size="lg"
        >
          Cerrar Sesión
        </Button>
      </div>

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