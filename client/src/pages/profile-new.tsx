import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";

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
  Building,
  UserMinus,
  UserX,
  Trophy,
  Settings,
  Moon,
  Sun,
  Globe
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import FollowersModal from "@/components/followers-modal";

export default function ProfileNew() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  
  // Fetch user's business data
  const { data: userBusiness } = useQuery({
    queryKey: ["/api/user/business"],
    enabled: !!user?.id && (user?.rol === "barbero" || user?.rol === "duenno")
  });

  // Fetch followers and following
  const { data: followers = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "followers"],
    enabled: !!user?.id
  }) as { data: any[] };

  const { data: following = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id
  }) as { data: any[] };

  // Unfollow mutation  
  const unfollowMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      console.log('👥 Profile unfollow mutation:', { targetUserId, currentUserId: user?.id });
      return apiRequest("DELETE", `/api/users/${targetUserId}/follow`);
    },
    onSuccess: (data, targetUserId) => {
      console.log('👥 Profile unfollow successful, invalidating queries');
      
      // Invalidate ALL relevant queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId, "is-following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      console.error('👥 Profile unfollow error:', error);
    }
  });

  // Remove follower mutation
  const removeFollowerMutation = useMutation({
    mutationFn: async (followerId: string) => {
      console.log('👥 Profile remove follower mutation:', { followerId, currentUserId: user?.id });
      return apiRequest("POST", `/api/users/${followerId}/remove-follower`);
    },
    onSuccess: (data, followerId) => {
      console.log('👥 Profile remove follower successful, invalidating queries');
      
      // Invalidate ALL relevant queries to ensure consistency  
      queryClient.invalidateQueries({ queryKey: ["/api/users", followerId, "is-following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", followerId] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      console.error('👥 Profile remove follower error:', error);
    }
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t("profile.profile") || "Profile"}</h1>
          <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 p-2"
              >
                <Settings className="w-5 h-5" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-white dark:bg-gray-800">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2 text-gray-900 dark:text-gray-100">
                  <Settings className="w-5 h-5" />
                  <span>{t("profile.settings")}</span>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                {/* Dark Mode Toggle - Disabled */}
                <div className="flex items-center justify-between opacity-50">
                  <div className="flex items-center space-x-3">
                    <Sun className="w-5 h-5 text-yellow-600" />
                    <div>
                      <h4 className="font-medium text-gray-900">{t("profile.darkMode")}</h4>
                      <p className="text-sm text-gray-500">
                        Modo claro (próximamente modo oscuro)
                      </p>
                    </div>
                  </div>
                  <Switch 
                    checked={false} 
                    disabled={true}
                    onCheckedChange={() => {}}
                  />
                </div>

                {/* Language Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Globe className="w-5 h-5 text-green-600" />
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100">{t("profile.language")}</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {language === "es" ? "Español" : "English"}
                      </p>
                    </div>
                  </div>
                  <Switch 
                    checked={language === "en"} 
                    onCheckedChange={(checked) => setLanguage(checked ? "en" : "es")}
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 pb-32 space-y-6">
        {/* User Profile Section */}
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              <Avatar className="w-16 h-16">
                <AvatarImage src={user.profileImageUrl} alt={user.nombre} />
                <AvatarFallback className="bg-gray-200 dark:bg-gray-600">
                  <User className="w-8 h-8 text-gray-400 dark:text-gray-300" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{user.nombre}</h2>
                    <p className="text-gray-600 dark:text-gray-400">{user.email}</p>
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
                    className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <Edit3 className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Followers/Following Section */}
        <div className="grid grid-cols-2 gap-4">
          {/* Followers */}
          <Card 
            className="cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => setShowFollowersModal(true)}
          >
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-900">{followers.length}</p>
              <p className="text-sm text-gray-600">Seguidores</p>
            </CardContent>
          </Card>

          {/* Following */}
          <Card 
            className="cursor-pointer hover:bg-gray-50 transition-colors"
            onClick={() => setShowFollowingModal(true)}
          >
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-900">{following.length}</p>
              <p className="text-sm text-gray-600">Siguiendo</p>
            </CardContent>
          </Card>
        </div>

        {/* Followers Modal */}
        <FollowersModal
          isOpen={showFollowersModal}
          onClose={() => setShowFollowersModal(false)}
          title="Seguidores"
          users={followers}
          type="followers"
          currentUserId={user?.id}
        />

        {/* Following Modal */}
        <FollowersModal
          isOpen={showFollowingModal}
          onClose={() => setShowFollowingModal(false)}
          title="Siguiendo"
          users={following}
          type="following"
          currentUserId={user?.id}
        />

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
              <div className="border-t border-gray-100">
                <button 
                  onClick={() => setLocation("/achievements")}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Trophy className="w-5 h-5 text-yellow-600" />
                    <span className="text-gray-900">Logros</span>
                  </div>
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