import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  User, 
  Edit, 
  Crown, 
  Star, 
  Users, 
  Calendar, 
  Settings, 
  LogOut, 
  Shield,
  MapPin,
  Phone,
  Mail,
  FileText,
  HelpCircle,
  Lock,
  MessageCircle,
  ChevronRight,
  Building2,
  Clock,
  TrendingUp
} from "lucide-react";
import FollowersModal from "@/components/followers-modal";
import PostsGrid from "@/components/posts-grid";
import ModerationModal from "@/components/moderation-modal";

export default function Profile() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showModerationModal, setShowModerationModal] = useState(false);

  // Fetch followers and following data
  const { data: followers = [] } = useQuery({
    queryKey: [`/api/users/${user?.id}/followers`],
    enabled: !!user?.id
  }) as { data: any[] };

  const { data: following = [] } = useQuery({
    queryKey: [`/api/users/${user?.id}/following`],
    enabled: !!user?.id
  }) as { data: any[] };

  // Fetch user's business data for barberos/dueños
  const { data: userBusiness } = useQuery({
    queryKey: ["/api/my-business"],
    enabled: !!user?.id && (user?.rol === "barbero" || user?.rol === "duenno")
  });

  // Fetch blocked users
  const { data: blockedUsers = [] } = useQuery({
    queryKey: ["/api/users/blocked"],
    enabled: !!user?.id
  }) as { data: any[] };

  // Helper functions
  const getFirstName = (fullName: string) => {
    return fullName?.split(' ')[0] || fullName;
  };

  const getRoleLabel = (rol: string) => {
    switch (rol) {
      case 'barbero': return 'Barbero';
      case 'duenno': return 'Dueño de Barbería';
      case 'cliente': return 'Cliente';
      default: return 'Usuario';
    }
  };

  const canCreatePosts = user?.rol === 'barbero' || user?.rol === 'duenno';

  // Mock profile stats - in production these would come from API
  const profileStats = {
    totalAppointments: user?.rol === "cliente" ? 23 : 142,
    rating: user?.rol === "cliente" ? null : 4.8,
    reviews: user?.rol === "cliente" ? null : 89,
    joinedDate: "Enero 2024"
  };

  const specialties = user?.rol !== "cliente" ? ["Fade", "Beard Trim", "Hot Towel Shave", "Classic Cuts"] : [];

  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--premium-gradient)' }}>
      {/* Header */}
      <div className="premium-post-card border-b border-border px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-white">Mi Perfil</h1>
        <div className="flex space-x-2">
          {/* Moderation Button */}
          <Button
            onClick={() => setShowModerationModal(true)}
            className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100 px-3 py-1 text-sm"
            size="sm"
          >
            <Shield className="w-4 h-4 mr-1" />
            Moderación
            {blockedUsers.length > 0 && (
              <Badge className="ml-1 bg-red-600 text-white px-1 py-0 text-xs">
                {blockedUsers.length}
              </Badge>
            )}
          </Button>
          {/* Edit Button */}
          <Button
            onClick={() => setLocation("/edit-profile")}
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/10"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="pb-20">
        {/* Hero Section with Dynamic Background */}
        <div className="relative min-h-[300px] premium-post-card overflow-hidden">
          {/* Dynamic Background by Role */}
          {user?.rol === 'barbero' || user?.rol === 'duenno' ? (
            <div className="absolute inset-0">
              {userBusiness?.logoUrl ? (
                <img 
                  src={userBusiness.logoUrl}
                  alt="Foto del negocio"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-amber-900 via-amber-800 to-amber-900 flex items-center justify-center">
                  <div className="text-white/50 text-6xl">🏪</div>
                </div>
              )}
              <div className="absolute inset-0 bg-black/50"></div>
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm"></div>
            </div>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-red-600 via-purple-600 to-blue-600"></div>
          )}



          {/* Profile Content */}
          <div className="relative z-10 p-6 pt-16 text-center">
            {/* Avatar */}
            <div className="mb-4">
              <Avatar className="w-24 h-24 mx-auto border-4 border-white/20 shadow-lg">
                <AvatarImage src={user?.profileImageUrl} />
                <AvatarFallback className="bg-white/20 text-white text-2xl font-bold">
                  {user?.nombre?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Name and Role */}
            <div className="mb-6">
              <div className="flex items-center justify-center space-x-2 mb-2">
                <h2 className="text-2xl font-bold text-white">
                  {getFirstName(user?.nombre || '')}
                </h2>
                {canCreatePosts && <Crown className="w-5 h-5 text-yellow-400" />}
              </div>
              <Badge className="bg-red-600 hover:bg-red-700 text-white px-3 py-1">
                {getRoleLabel(user?.rol || '')}
              </Badge>
            </div>

            {/* Stats for Barberos/Dueños */}
            {canCreatePosts && (
              <div className="flex justify-center space-x-8 mb-6">
                <button 
                  onClick={() => setShowFollowersModal(true)}
                  className="text-center hover:opacity-80 transition-opacity"
                >
                  <div className="text-2xl font-bold text-white">{followers.length}</div>
                  <div className="text-sm text-white/70">Seguidores</div>
                </button>
                <button 
                  onClick={() => setShowFollowingModal(true)}
                  className="text-center hover:opacity-80 transition-opacity"
                >
                  <div className="text-2xl font-bold text-white">{following.length}</div>
                  <div className="text-sm text-white/70">Siguiendo</div>
                </button>
              </div>
            )}

            {/* New Post Button for Barberos/Dueños */}
            {canCreatePosts && (
              <Button
                onClick={() => setLocation("/create-post")}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2"
              >
                Nuevo Post
              </Button>
            )}
          </div>
        </div>

        {/* Stats Section for Clients */}
        {user?.rol === "cliente" && (
          <div className="px-4 py-6">
            <div className="grid grid-cols-2 gap-4">
              <Card className="glass-card border-white/10">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-bold text-white mb-1">{profileStats.totalAppointments}</div>
                  <div className="text-sm text-white/70">Citas realizadas</div>
                </CardContent>
              </Card>
              <Card className="glass-card border-white/10">
                <CardContent className="p-4 text-center">
                  <button 
                    onClick={() => setShowFollowingModal(true)}
                    className="w-full hover:opacity-80 transition-opacity"
                  >
                    <div className="text-2xl font-bold text-white mb-1">{following.length}</div>
                    <div className="text-sm text-white/70">Siguiendo</div>
                  </button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Bio Section */}
        <div className="px-4 pb-6">
          <Card className="glass-card border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-white">
                <User className="w-5 h-5 mr-2" />
                Acerca de
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-white/80 leading-relaxed">
                {(user as any)?.acercaDe || 
                  (user?.rol === "cliente" 
                    ? "Cliente frecuente de barberías premium. Me gusta mantener un estilo impecable y siempre busco los mejores profesionales para mi cuidado personal."
                    : "Barbero profesional con 8 años de experiencia en cortes clásicos y estilos modernos. Especializado en crear looks únicos que resaltan la personalidad de cada cliente."
                  )
                }
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Specialties Section - Only for Barberos/Dueños */}
        {canCreatePosts && (
          <div className="px-4 pb-6">
            <Card className="glass-card border-white/10">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-white">
                  <Star className="w-5 h-5 mr-2" />
                  Especialidades
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {((user as any)?.especialidades || specialties).map((specialty: string, index: number) => (
                    <Badge 
                      key={index}
                      variant="outline" 
                      className="border-primary/20 text-white/80 hover:bg-white/10"
                    >
                      {specialty}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Provider Panel - Only for Barberos/Dueños */}
        {canCreatePosts && (
          <div className="px-4 pb-6">
            <Card className="glass-card border-white/10">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-white">
                  <Crown className="w-5 h-5 mr-2" />
                  Panel de Proveedor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-white/80">Suscripción:</span>
                  <Badge className="bg-green-600 text-white">Gratuito</Badge>
                </div>
                <div className="space-y-2">
                  <Button
                    onClick={() => setLocation("/dashboard")}
                    variant="ghost"
                    className="w-full justify-between text-white hover:bg-white/10"
                  >
                    Dashboard
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                  <Button
                    onClick={() => setLocation("/my-feed")}
                    variant="ghost"
                    className="w-full justify-between text-white hover:bg-white/10"
                  >
                    Mi Feed
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Barber Settings - Only for Barberos/Dueños */}
        {canCreatePosts && (
          <div className="px-4 pb-6">
            <Card className="glass-card border-white/10">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center text-white">
                  <Settings className="w-5 h-5 mr-2" />
                  Configuración de Barbero
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  onClick={() => setLocation("/my-services")}
                  variant="ghost"
                  className="w-full justify-between text-white hover:bg-white/10"
                >
                  Mis Servicios
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => setLocation("/availability")}
                  variant="ghost"
                  className="w-full justify-between text-white hover:bg-white/10"
                >
                  Disponibilidad
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-between text-white hover:bg-white/10"
                  disabled
                >
                  Reseñas
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* My Business - Only for Barberos/Dueños */}
        {canCreatePosts && (
          <div className="px-4 pb-6">
            <Button
              onClick={() => setLocation("/business-management")}
              className="w-full glass-card border-white/10 p-6 h-auto flex-col items-start hover:bg-white/10"
              variant="ghost"
            >
              <div className="flex items-center w-full mb-2">
                <Building2 className="w-5 h-5 mr-2 text-white" />
                <span className="text-lg font-semibold text-white">Mi Negocio</span>
                <ChevronRight className="w-5 h-5 ml-auto text-white/70" />
              </div>
              <p className="text-white/70 text-left">
                {(userBusiness as any)?.nombre || "BarberShop"}
              </p>
            </Button>
          </div>
        )}

        {/* General Actions */}
        <div className="px-4 pb-6">
          <Card className="glass-card border-white/10">
            <CardContent className="p-4 space-y-2">
              <Button
                onClick={() => setLocation("/appointments")}
                variant="ghost"
                className="w-full justify-between text-white hover:bg-white/10"
              >
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-2" />
                  {user?.rol === "cliente" ? "Mis Citas" : "Gestionar Citas"}
                </div>
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => setLocation("/settings")}
                variant="ghost"
                className="w-full justify-between text-white hover:bg-white/10"
              >
                <div className="flex items-center">
                  <Settings className="w-4 h-4 mr-2" />
                  Configuración
                </div>
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button
                onClick={() => setShowModerationModal(true)}
                variant="ghost"
                className="w-full justify-between text-white hover:bg-white/10"
              >
                <div className="flex items-center">
                  <Shield className="w-4 h-4 mr-2" />
                  Moderación
                </div>
                <div className="flex items-center">
                  {blockedUsers.length > 0 && (
                    <Badge className="bg-red-600 text-white px-2 py-0 text-xs mr-2">
                      {blockedUsers.length}
                    </Badge>
                  )}
                  <ChevronRight className="w-4 h-4" />
                </div>
              </Button>
              <Button
                onClick={logout}
                variant="ghost"
                className="w-full justify-start text-red-600 hover:bg-red-600/10"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Cerrar Sesión
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* My Posts Section */}
        <div className="px-4 pb-6">
          <Card className="glass-card border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center text-white">
                <TrendingUp className="w-5 h-5 mr-2" />
                Mis Publicaciones
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PostsGrid
                maxPosts={null}
                showCreateButton={false}
                userId={user?.id}
                gridCols={3}
              />
            </CardContent>
          </Card>
        </div>

        {/* Footer Links */}
        <div className="px-4 pb-20">
          <Card className="glass-card border-white/10">
            <CardContent className="p-4 space-y-2">
              <Button variant="ghost" className="w-full justify-start text-white/70 hover:bg-white/10">
                <FileText className="w-4 h-4 mr-2" />
                Términos de Servicio
              </Button>
              <Button variant="ghost" className="w-full justify-start text-white/70 hover:bg-white/10">
                <HelpCircle className="w-4 h-4 mr-2" />
                Centro de Ayuda
              </Button>
              <Button variant="ghost" className="w-full justify-start text-white/70 hover:bg-white/10">
                <Lock className="w-4 h-4 mr-2" />
                Política de Privacidad
              </Button>
              <Button variant="ghost" className="w-full justify-start text-white/70 hover:bg-white/10">
                <MessageCircle className="w-4 h-4 mr-2" />
                Contáctanos
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Modals */}
      <FollowersModal 
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
        users={followers}
        title="Seguidores"
        type="followers"
        currentUserId={user?.id}
      />
      
      <FollowersModal 
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        users={following}
        title="Siguiendo"
        type="following"
        currentUserId={user?.id}
      />
      
      <ModerationModal
        isOpen={showModerationModal}
        onClose={() => setShowModerationModal(false)}
      />
    </div>
  );
}