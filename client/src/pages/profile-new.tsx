import React from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { 
  User, 
  Edit3,
  ChevronRight,
  Crown,
  BarChart3,
  Grid3X3,
  Scissors,
  Calendar,
  Star,
  Building
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

export default function ProfileNew() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  
  // Fetch user's business data
  const { data: userBusiness } = useQuery({
    queryKey: ["/api/user/business"],
    enabled: !!user?.id && (user?.rol === "barbero" || user?.rol === "duenno")
  });

  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const isBarberOrOwner = user.rol === "barbero" || user.rol === "duenno";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4">
          <h1 className="text-lg font-semibold text-center text-gray-900">Profile</h1>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 pb-32 space-y-6">
        {/* User Profile Section */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-gray-400" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{user.nombre}</h2>
                    <p className="text-gray-600">{user.email}</p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-blue-600 font-medium">
                        {user.rol === "barbero" ? "Barber" : 
                         user.rol === "duenno" ? "Business Owner" : "Cliente"}
                      </span>
                      {isBarberOrOwner && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          Gratuito
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setLocation("/edit-profile")}
                    className="p-2"
                  >
                    <Edit3 className="w-5 h-5 text-gray-600" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Account Section */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cuenta</h3>
          <Card>
            <CardContent className="p-0">
              <button 
                onClick={() => setLocation("/personal-info")}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
              >
                <span className="text-gray-900">Información Personal</span>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </button>
              <div className="border-t border-gray-100">
                <button 
                  onClick={() => setLocation("/change-password")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-900">Cambiar Contraseña</span>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="border-t border-gray-100">
                <button 
                  onClick={() => setLocation("/payment-methods")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-900">Métodos de Pago</span>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="border-t border-gray-100">
                <button 
                  onClick={() => setLocation("/notifications")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <span className="text-gray-900">Notificaciones</span>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Business Management Row - Only for barbers and owners */}
        {isBarberOrOwner && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Negocio</h3>
            <Card>
              <CardContent className="p-0">
                <button 
                  onClick={() => setLocation('/business-management')}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Building className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <span className="text-gray-900 font-medium">Mi Negocio</span>
                      <p className="text-sm text-gray-500">{userBusiness?.nombre || "Gestionar negocio"}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Provider Panel - Only for barbers and owners */}
        {isBarberOrOwner && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Panel de Proveedor</h3>
            <Card>
              <CardContent className="p-0">
                <button 
                  onClick={() => setLocation("/subscription")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Crown className="w-5 h-5 text-blue-600" />
                    <span className="text-gray-900">Suscripción</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">Gratuito</span>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </div>
                </button>
                <div className="border-t border-gray-100">
                  <button 
                    onClick={() => setLocation("/dashboard")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <BarChart3 className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-900">Dashboard</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </button>
                </div>
                <div className="border-t border-gray-100">
                  <button 
                    onClick={() => setLocation("/")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <Grid3X3 className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-900">Mi Feed</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Barber Configuration - Only for barbers and owners */}
        {isBarberOrOwner && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Configuración de Barbero</h3>
            <Card>
              <CardContent className="p-0">
                <button 
                  onClick={() => setLocation("/my-services")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Scissors className="w-5 h-5 text-blue-600" />
                    <span className="text-gray-900">Mis Servicios</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
                <div className="border-t border-gray-100">
                  <button 
                    onClick={() => setLocation("/availability")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <Calendar className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-900">Disponibilidad</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </button>
                </div>
                <div className="border-t border-gray-100">
                  <button 
                    onClick={() => setLocation("/reviews")}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <Star className="w-5 h-5 text-blue-600" />
                      <span className="text-gray-900">Reseñas</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Footer Links */}
        <div className="text-center space-y-3 pt-6">
          <p className="text-sm text-gray-500">Términos de Servicio</p>
          <p className="text-sm text-gray-500">Centro de Ayuda</p>
          <p className="text-sm text-gray-500">Política de Privacidad</p>
          <p className="text-sm text-gray-500">Contáctanos</p>
        </div>

        {/* Logout Button */}
        <Button 
          onClick={handleLogout}
          variant="outline"
          className="w-full text-red-600 border-red-200 hover:bg-red-50 mt-6"
        >
          Cerrar Sesión
        </Button>

        {/* Extra bottom padding */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}