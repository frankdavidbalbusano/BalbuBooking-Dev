import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  User, 
  Settings, 
  LogOut, 
  Edit,
  MapPin,
  Phone,
  Mail,
  Star,
  Calendar,
  TrendingUp
} from "lucide-react";
import { useLocation } from "wouter";

export default function Profile() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  const handleEditProfile = () => {
    setLocation("/edit-profile");
  };

  // Mock profile data
  const profileStats = {
    totalAppointments: user?.rol === "cliente" ? 23 : 142,
    rating: user?.rol === "cliente" ? null : 4.8,
    reviews: user?.rol === "cliente" ? null : 89,
    joinedDate: "Enero 2024",
  };

  const profileData = {
    phone: "(305) 123-4567",
    address: user?.rol === "cliente" 
      ? "Miami, FL" 
      : "123 Ocean Drive, Miami Beach, FL",
    bio: user?.rol === "cliente" 
      ? "Cliente frecuente de barberías premium. Me gusta mantener un look profesional y moderno."
      : "Barbero profesional con 8 años de experiencia. Especializado en fades modernos y cortes clásicos.",
    specialties: user?.rol === "cliente" 
      ? [] 
      : ["Fade", "Beard Trim", "Hot Towel Shave", "Classic Cuts"],
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="font-semibold text-lg text-gray-900">Mi Perfil</h1>
          <Button 
            onClick={handleEditProfile}
            variant="ghost" 
            size="sm"
          >
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-gray-400" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-gray-900">{user?.nombre}</h2>
                <Badge 
                  variant={user?.rol === "cliente" ? "secondary" : "default"}
                  className="mb-2"
                >
                  {user?.rol === "cliente" ? "Cliente" : 
                   user?.rol === "barbero" ? "Barbero" : "Dueño"}
                </Badge>
                
                {user?.rol !== "cliente" && profileStats.rating && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Star className="w-4 h-4 text-yellow-400 mr-1" />
                    <span>{profileStats.rating} • {profileStats.reviews} reseñas</span>
                  </div>
                )}
                
                <p className="text-sm text-gray-500 mt-1">
                  Miembro desde {profileStats.joinedDate}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-900">{profileStats.totalAppointments}</p>
              <p className="text-sm text-gray-600">
                {user?.rol === "cliente" ? "Citas realizadas" : "Clientes atendidos"}
              </p>
            </CardContent>
          </Card>
          
          {user?.rol !== "cliente" && (
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-gray-900">{profileStats.rating}</p>
                <p className="text-sm text-gray-600">Calificación promedio</p>
              </CardContent>
            </Card>
          )}
          
          {user?.rol === "cliente" && (
            <Card>
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-gray-900">8</p>
                <p className="text-sm text-gray-600">Barberos seguidos</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle>Información de contacto</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center text-gray-700">
              <Mail className="w-4 h-4 mr-3 text-gray-400" />
              <span>{user?.email}</span>
            </div>
            <div className="flex items-center text-gray-700">
              <Phone className="w-4 h-4 mr-3 text-gray-400" />
              <span>{profileData.phone}</span>
            </div>
            <div className="flex items-center text-gray-700">
              <MapPin className="w-4 h-4 mr-3 text-gray-400" />
              <span>{profileData.address}</span>
            </div>
          </CardContent>
        </Card>

        {/* Bio */}
        <Card>
          <CardHeader>
            <CardTitle>Acerca de mí</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">{profileData.bio}</p>
          </CardContent>
        </Card>

        {/* Specialties - Only for barbers and owners */}
        {user?.rol !== "cliente" && profileData.specialties.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Especialidades</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profileData.specialties.map((specialty, index) => (
                  <Badge key={index} variant="outline">
                    {specialty}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="space-y-3">
          {user?.rol !== "cliente" && (
            <Button 
              onClick={() => setLocation("/dashboard")}
              variant="outline" 
              className="w-full justify-start"
            >
              <TrendingUp className="w-4 h-4 mr-3" />
              Ver Dashboard
            </Button>
          )}
          
          <Button 
            onClick={() => setLocation("/appointments")}
            variant="outline" 
            className="w-full justify-start"
          >
            <Calendar className="w-4 h-4 mr-3" />
            {user?.rol === "cliente" ? "Mis Citas" : "Gestionar Citas"}
          </Button>
          
          {user?.rol !== "cliente" && (
            <Button 
              onClick={() => setLocation("/availability")}
              variant="outline" 
              className="w-full justify-start"
            >
              <Calendar className="w-4 h-4 mr-3" />
              Disponibilidad
            </Button>
          )}
          
          <Button 
            onClick={() => setLocation("/settings")}
            variant="outline" 
            className="w-full justify-start"
          >
            <Settings className="w-4 h-4 mr-3" />
            Configuración
          </Button>
          
          <Button 
            onClick={handleLogout}
            variant="outline" 
            className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4 mr-3" />
            Cerrar Sesión
          </Button>
        </div>
      </div>
    </div>
  );
}