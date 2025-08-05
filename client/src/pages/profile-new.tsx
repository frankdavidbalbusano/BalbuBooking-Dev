import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  LogOut, 
  Edit,
  Mail,
  Phone,
  Star,
  Settings,
  Calendar,
  MessageCircle,
  CreditCard,
  Bell,
  Heart,
  ChevronRight,
  Search,
  Plus,
  BarChart3
} from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

export default function ProfileNew() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  // Fetch user stats
  const { data: userStats } = useQuery({
    queryKey: ["/api/users", user?.id, "stats"],
    enabled: !!user?.id
  });

  if (!isAuthenticated) {
    setLocation("/login");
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

  const canCreatePosts = user.rol === 'barbero' || user.rol === 'duenno';
  const mockRating = 4.8; // Placeholder for real rating system
  const mockPoints = 1250; // Placeholder for real points system

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleEditProfile = () => {
    setLocation("/profile/edit");
  };

  const handleSettings = () => {
    setLocation("/settings");
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Mi Perfil</h1>
          <div className="flex space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSettings}
              className="text-gray-600 hover:text-gray-700"
            >
              <Settings className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4 space-y-6">
        {/* Profile Preview Card */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start space-x-4">
              <Avatar className="h-20 w-20">
                <AvatarImage 
                  src={user.profileImageUrl || "/api/placeholder/150/150"} 
                  alt={user.nombre}
                />
                <AvatarFallback className="text-lg font-semibold bg-primary text-primary-foreground">
                  {getFirstName(user.nombre).charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 truncate">
                      {getFirstName(user.nombre)}
                    </h2>
                    <Badge 
                      variant={user.rol === 'cliente' ? 'secondary' : 'default'}
                      className="mt-1"
                    >
                      {getRoleLabel(user.rol)}
                    </Badge>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleEditProfile}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Editar
                  </Button>
                </div>

                {/* Contact Information */}
                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  {user.email && (
                    <div className="flex items-center">
                      <Mail className="w-4 h-4 mr-2" />
                      <span>{user.email}</span>
                    </div>
                  )}
                  {user.telefono && (
                    <div className="flex items-center">
                      <Phone className="w-4 h-4 mr-2" />
                      <span>{user.telefono}</span>
                    </div>
                  )}
                </div>

                {/* Rating and Points for barbers */}
                {(user.rol === 'barbero' || user.rol === 'duenno') && (
                  <div className="mt-4 flex items-center space-x-6">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                      <span className="font-medium">{mockRating}</span>
                      <span className="text-gray-500 text-sm ml-1">(127 reseñas)</span>
                    </div>
                    <div className="text-center">
                      <div className="font-semibold text-primary">{mockPoints}</div>
                      <div className="text-xs text-gray-500">Puntos</div>
                    </div>
                  </div>
                )}

                {/* Social stats */}
                <div className="mt-4 flex items-center space-x-6">
                  <button
                    onClick={() => setShowFollowersModal(true)}
                    className="text-center hover:text-primary transition-colors"
                  >
                    <div className="font-semibold">{user.followersCount || 0}</div>
                    <div className="text-xs text-gray-500">Seguidores</div>
                  </button>
                  <button
                    onClick={() => setShowFollowingModal(true)}
                    className="text-center hover:text-primary transition-colors"
                  >
                    <div className="font-semibold">{user.followingCount || 0}</div>
                    <div className="text-xs text-gray-500">Siguiendo</div>
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Role-specific actions */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Acciones disponibles</h3>
            <div className="space-y-3">
              {canCreatePosts && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-green-800">Crear Publicaciones</h4>
                      <p className="text-sm text-green-600">Puedes crear y compartir contenido</p>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => setLocation("/create-post")}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Publicar
                    </Button>
                  </div>
                </div>
              )}
              
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-blue-800">Interacciones Sociales</h4>
                    <p className="text-sm text-blue-600">
                      {user.rol === 'cliente' 
                        ? "Puedes dar likes, comentar y compartir" 
                        : "Puedes crear posts, dar likes, comentar y compartir"
                      }
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-purple-800">
                      {user.rol === 'cliente' ? 'Reservar Citas' : 'Gestionar Citas'}
                    </h4>
                    <p className="text-sm text-purple-600">
                      {user.rol === 'cliente' 
                        ? "Busca y reserva servicios de barbería" 
                        : "Gestiona las citas de tus clientes"
                      }
                    </p>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={() => setLocation(user.rol === 'cliente' ? "/search" : "/appointments")}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {user.rol === 'cliente' ? 'Buscar' : 'Ver Citas'}
                  </Button>
                </div>
              </div>

              <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-orange-800">Chat</h4>
                    <p className="text-sm text-orange-600">Conversa con otros usuarios</p>
                  </div>
                  <Button 
                    size="sm" 
                    onClick={() => setLocation("/chat")}
                    className="bg-orange-600 hover:bg-orange-700"
                  >
                    Mensajes
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Client-specific sections */}
        {user.rol === 'cliente' && (
          <>
            {/* Following Section */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Heart className="w-5 h-5 mr-2 text-red-500" />
                  Siguiendo
                </h3>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600">
                      Barberos que sigues: <span className="font-medium">{user.followingCount || 0}</span>
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Mantente al día con los trabajos de tus barberos favoritos
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setLocation("/following")}
                  >
                    Ver todos
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Quick Access Menu */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Acceso rápido</h3>
                <div className="space-y-3">
                  {/* Appointments with Book option */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <button 
                      className="flex items-center flex-1"
                      onClick={() => setLocation("/appointments")}
                    >
                      <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Citas</p>
                        <p className="text-sm text-gray-600">Ver y gestionar tus citas</p>
                      </div>
                    </button>
                    <div className="flex items-center space-x-2">
                      <Button 
                        size="sm" 
                        onClick={(e) => {
                          e.stopPropagation();
                          setLocation("/search");
                        }}
                      >
                        Reservar
                      </Button>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </div>
                  </div>
                  
                  {/* Chats */}
                  <button 
                    className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    onClick={() => setLocation("/chat")}
                  >
                    <div className="flex items-center">
                      <MessageCircle className="w-5 h-5 text-gray-400 mr-3" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Chats</p>
                        <p className="text-sm text-gray-600">Conversaciones con barberos</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                  
                  {/* Payment Methods */}
                  <button 
                    className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    onClick={() => setLocation("/payment-methods")}
                  >
                    <div className="flex items-center">
                      <CreditCard className="w-5 h-5 text-gray-400 mr-3" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Métodos de Pago</p>
                        <p className="text-sm text-gray-600">Tarjetas y formas de pago</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                  
                  {/* Notifications */}
                  <button 
                    className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    onClick={() => setLocation("/notifications")}
                  >
                    <div className="flex items-center">
                      <Bell className="w-5 h-5 text-gray-400 mr-3" />
                      <div className="text-left">
                        <p className="font-medium text-gray-900">Notificaciones</p>
                        <p className="text-sm text-gray-600">Preferencias de notificaciones</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </CardContent>
            </Card>

            {/* Role permissions notice */}
            <Card className="border-yellow-200 bg-yellow-50">
              <CardContent className="p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-5 h-5 text-yellow-600 mt-0.5">ℹ️</div>
                  <div>
                    <h4 className="font-medium text-yellow-800">Permisos de cliente</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      Como cliente, puedes buscar barberías, reservar citas, dar likes, comentar, 
                      compartir publicaciones y chatear. Solo barberos y dueños pueden crear publicaciones.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        <div className="pb-20"></div>
      </div>
    </div>
  );
}