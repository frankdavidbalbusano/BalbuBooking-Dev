import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  LogOut, 
  Settings,
  Calendar,
  MessageCircle,
  CreditCard,
  Bell,
  Heart,
  ChevronRight,
  Star,
  BarChart3,
  Plus
} from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

export default function ProfileNew() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [showFollowersModal, setShowFollowersModal] = useState(false);

  if (!isAuthenticated) {
    setLocation("/register");
    return null;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  // Helper functions
  const getFirstName = (fullName: string) => {
    return fullName?.split(' ')[0] || fullName || 'Usuario';
  };

  const getRoleLabel = (role: string) => {
    switch(role) {
      case 'barbero': return 'Barbero';
      case 'duenno': return 'Dueño de Barbería';
      case 'cliente': return 'Cliente';
      default: return 'Usuario';
    }
  };

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      {/* Header */}
      <div className="bg-white px-6 py-4 text-center border-b">
        <h1 className="text-lg font-semibold">Profile</h1>
      </div>

      {/* Profile Info Section with Edit Button */}
      <div className="bg-white mx-4 mt-4 rounded-lg shadow-sm">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar className="h-12 w-12">
              <AvatarImage 
                src={user.profileImageUrl || "/api/placeholder/150/150"} 
                alt={user.nombre}
              />
              <AvatarFallback className="text-lg font-semibold bg-primary text-primary-foreground">
                {getFirstName(user.nombre).charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-semibold text-gray-900">{user.nombre}</h2>
              <p className="text-sm text-gray-500">{getRoleLabel(user.rol)}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setLocation("/edit-profile")}
            className="text-sm px-4 py-2"
          >
            Editar
          </Button>
        </div>
      </div>

      {/* Provider Panel Section - Only for barbero and duenno */}
      {(user.rol === 'barbero' || user.rol === 'duenno') && (
        <div className="bg-white mx-4 mt-4 rounded-lg shadow-sm">
          <div className="p-4">
            <h3 className="font-bold text-lg mb-3 text-gray-800">Panel de Proveedor</h3>
            <div className="space-y-4">
              <button 
                onClick={() => setLocation('/dashboard')}
                className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <BarChart3 className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Dashboard</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
              <button 
                onClick={() => setLocation('/my-feed')}
                className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Plus className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Mi Feed</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
              <div className="flex items-center justify-between py-3">
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-blue-600" />
                  <div>
                    <span className="text-gray-700 font-medium">Suscripción</span>
                    <Badge className="ml-2 bg-gray-100 text-gray-700 text-xs">Gratuito</Badge>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Barber Configuration Section - Only for barbero and duenno */}
      {(user.rol === 'barbero' || user.rol === 'duenno') && (
        <div className="bg-white mx-4 mt-4 rounded-lg shadow-sm">
          <div className="p-4">
            <h3 className="font-bold text-lg mb-3 text-gray-800">Configuración de Barbero</h3>
            <div className="space-y-4">
              <button 
                onClick={() => setLocation('/my-services')}
                className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Settings className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Mis Servicios</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
              <button 
                onClick={() => setLocation('/availability')}
                className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Disponibilidad</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
              <button 
                className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Reseñas</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Client-specific sections */}
      {user.rol === 'cliente' && (
        <>
          {/* Followers section - only for clients */}
          <div className="bg-white mx-4 mt-4 rounded-lg shadow-sm">
            <div className="p-4">
              <h3 className="font-bold text-lg mb-3 text-gray-800">Seguidos</h3>
              <button 
                onClick={() => setShowFollowersModal(true)}
                className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Heart className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Barberos que sigo</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="bg-white mx-4 mt-4 rounded-lg shadow-sm">
            <div className="p-4">
              <h3 className="font-bold text-lg mb-3 text-gray-800">Pagos</h3>
              <button className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-3">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Métodos de pago</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white mx-4 mt-4 rounded-lg shadow-sm">
            <div className="p-4">
              <h3 className="font-bold text-lg mb-3 text-gray-800">Configuración</h3>
              <button className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex items-center space-x-3">
                  <Bell className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Notificaciones</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
              <button 
                onClick={() => setLocation('/chat')}
                className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <MessageCircle className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Chats</span>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
              <button 
                onClick={() => setLocation('/appointments')}
                className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-blue-600" />
                  <span className="text-gray-700 font-medium">Mis citas</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setLocation('/search');
                    }}
                    className="text-xs px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Reservar
                  </Button>
                  <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Footer Links - with extra spacing */}
      <div className="px-4 py-8 text-center space-y-3">
        <button className="text-gray-500 text-sm hover:text-gray-700 block w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          Términos de Servicio
        </button>
        <button className="text-gray-500 text-sm hover:text-gray-700 block w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          Centro de Ayuda
        </button>
        <button className="text-gray-500 text-sm hover:text-gray-700 block w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          Política de Privacidad
        </button>
        <button className="text-gray-500 text-sm hover:text-gray-700 block w-full py-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          Contáctanos
        </button>
        
        {/* Extra spacing before logout button */}
        <div className="py-4"></div>
        
        <button 
          onClick={handleLogout}
          className="text-red-600 text-base hover:text-red-700 font-semibold block w-full py-4 border-2 border-red-300 rounded-lg hover:bg-red-50 transition-colors bg-white shadow-sm"
        >
          🚪 Cerrar Sesión
        </button>
        
        {/* Extra bottom padding to ensure button is visible */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}