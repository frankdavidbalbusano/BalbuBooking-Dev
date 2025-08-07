import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  TrendingUp,
  Crown,
  Grid3X3,
  Home,
  Users,
  UserPlus,
  Save,
  UserX,
  Shield,
  Plus
} from "lucide-react";
import { US_STATES, getCountiesByState } from "@/data/locations";
import { useLocation } from "wouter";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import FollowersModal from "@/components/followers-modal";
import PostsGrid from "@/components/posts-grid";

export default function Profile() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [offersHomeServices, setOffersHomeServices] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('FL');
  const [selectedCounties, setSelectedCounties] = useState<string[]>(['miami-dade']);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showBlockedUsersModal, setShowBlockedUsersModal] = useState(false);
  
  // Business profile editing states
  const [isEditingBusiness, setIsEditingBusiness] = useState(false);
  const [businessForm, setBusinessForm] = useState({
    businessName: "BarberShop",
    physicalAddress: "9726 sw ave 1",
    businessImage: "",
  });
  
  const { toast } = useToast();

  // Fetch followers and following data
  const { data: followers = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "followers"],
    enabled: !!user?.id
  }) as { data: any[] };

  const { data: following = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id
  }) as { data: any[] };

  // Fetch user's business data
  const { data: userBusiness } = useQuery({
    queryKey: ["/api/my-business"],
    enabled: !!user?.id && (user?.rol === "barbero" || user?.rol === "duenno")
  });

  // Fetch blocked users
  const { data: blockedUsers = [] } = useQuery({
    queryKey: ["/api/users/blocked"],
    enabled: !!user?.id
  }) as { data: any[] };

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

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleEditProfile = () => {
    setLocation("/edit-profile");
  };

  const handleCreatePost = () => {
    setLocation("/create-post");
  };

  // Business profile mutation
  const updateBusinessMutation = useMutation({
    mutationFn: async (businessData: typeof businessForm) => {
      return await apiRequest("PUT", "/api/business/profile", businessData);
    },
    onSuccess: () => {
      toast({
        title: "Perfil actualizado",
        description: "Los cambios en tu perfil de negocio se guardaron correctamente.",
      });
      setIsEditingBusiness(false);
    },
    onError: (error) => {
      console.error("Error updating business profile:", error);
      toast({
        title: "Error",
        description: "No se pudieron guardar los cambios. Intenta de nuevo.",
        variant: "destructive",
      });
    },
  });

  const handleSaveBusinessProfile = () => {
    updateBusinessMutation.mutate(businessForm);
  };

  const handleBusinessFormChange = (field: string, value: string) => {
    setBusinessForm(prev => ({
      ...prev,
      [field]: value
    }));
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
      <div className="premium-post-card border-b border-border px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="font-semibold text-lg text-foreground">Mi Perfil</h1>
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
        {/* Profile Header with Background */}
        <div className="relative min-h-[300px] premium-post-card overflow-hidden">
          {/* Background Image for Barbers/Owners */}
          {(user?.rol === "barbero" || user?.rol === "duenno") ? (
            <>
              <div className="absolute inset-0">
                <img 
                  src="https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=800&h=600&fit=crop"
                  alt="Barbershop background"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black bg-opacity-50"></div>
              </div>
              
              {/* Glassmorphism overlay */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm border border-white/10"></div>
            </>
          ) : (
            /* Gradient background for clients */
            <div className="absolute inset-0 bg-gradient-to-br from-red-600 via-purple-600 to-blue-600"></div>
          )}
          
          {/* Profile Content */}
          <div className="relative z-10 pt-8 pb-6 px-6">
            <div className="flex flex-col items-center text-center text-white">
              {/* Edit Icon - Top Right Corner */}
              <button
                onClick={handleEditProfile}
                className="absolute top-4 right-4 w-10 h-10 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full flex items-center justify-center transition-all duration-200 border border-white/20"
              >
                <Edit className="w-4 h-4" />
              </button>

              {/* Avatar */}
              <Avatar className="w-24 h-24 mb-4 border-4 border-white/20 shadow-lg premium-avatar">
                {user.profileImageUrl ? (
                  <AvatarImage src={user.profileImageUrl} alt={user.nombre} className="object-cover" />
                ) : null}
                <AvatarFallback className="bg-white/10 text-white text-2xl font-bold">
                  {getFirstName(user.nombre)[0]?.toUpperCase()}
                </AvatarFallback>
              </Avatar>

              {/* Name and Role */}
              <h1 className="text-2xl font-bold mb-1">{getFirstName(user.nombre)}</h1>
              <div className="flex items-center space-x-2 mb-4">
                <Badge variant="secondary" className="bg-white/20 text-white border-white/30 backdrop-blur-sm">
                  {getRoleLabel(user.rol)}
                </Badge>
                {user.rol !== "cliente" && (
                  <Crown className="w-4 h-4 text-yellow-400" />
                )}
              </div>

              {/* Stats Row for barbers/owners */}
              {user.rol !== "cliente" && (
                <div className="flex items-center space-x-8 mb-6">
                  <button 
                    onClick={() => setShowFollowersModal(true)}
                    className="text-center hover:bg-white/10 rounded-lg p-3 transition-colors backdrop-blur-sm"
                  >
                    <div className="text-xl font-bold">{followers.length}</div>
                    <div className="text-sm opacity-90">Seguidores</div>
                  </button>
                  <button 
                    onClick={() => setShowFollowingModal(true)}
                    className="text-center hover:bg-white/10 rounded-lg p-3 transition-colors backdrop-blur-sm"
                  >
                    <div className="text-xl font-bold">{following.length}</div>
                    <div className="text-sm opacity-90">Siguiendo</div>
                  </button>
                </div>
              )}

              {/* Quick Actions */}
              {canCreatePosts && (
                <Button
                  onClick={handleCreatePost}
                  size="sm"
                  className="bg-red-600 hover:bg-red-700 text-white shadow-lg"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Nuevo Post
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Additional Stats - Only for clients */}
        {user?.rol === "cliente" && (
          <div className="grid grid-cols-2 gap-4">
            <Card className="premium-post-card">
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Calendar className="w-5 h-5 text-primary mr-2" />
                </div>
                <p className="text-2xl font-bold text-foreground">{profileStats.totalAppointments}</p>
                <p className="text-sm text-muted-foreground">Citas realizadas</p>
              </CardContent>
            </Card>
            
            <Card 
              className="premium-post-card cursor-pointer hover:bg-muted transition-colors"
              onClick={() => setShowFollowingModal(true)}
            >
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center mb-2">
                  <Users className="w-5 h-5 text-primary mr-2" />
                </div>
                <p className="text-2xl font-bold text-foreground">{following.length}</p>
                <p className="text-sm text-muted-foreground">Siguiendo</p>
              </CardContent>
            </Card>
          </div>
        )}



        {/* Bio */}
        <Card className="premium-post-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <User className="w-5 h-5 text-primary" />
              <span>Acerca de mí</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-foreground">{profileData.bio}</p>
          </CardContent>
        </Card>

        {/* Specialties - Only for barbers and owners */}
        {user?.rol !== "cliente" && profileData.specialties.length > 0 && (
          <Card className="premium-post-card">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-primary" />
                <span>Especialidades</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {profileData.specialties.map((specialty, index) => (
                  <Badge key={index} variant="outline" className="border-primary/20 text-primary">
                    {specialty}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Panel de Proveedor - Only for barbers and business owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <Card className="premium-post-card">
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4 text-foreground flex items-center space-x-2">
                <Crown className="w-5 h-5 text-primary" />
                <span>Panel de Proveedor</span>
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between py-3 border-b border-gray-100">
                  <div className="flex items-center space-x-3">
                    <Crown className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-700">Suscripción</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">Gratuito</span>
                    <div className="w-4 h-4 text-gray-400">
                      <svg fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>
                
                <button 
                  onClick={() => setLocation("/dashboard")}
                  className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-700">Dashboard</span>
                  </div>
                  <div className="w-4 h-4 text-gray-400">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>
                
                <button 
                  onClick={() => setLocation('/my-feed')}
                  className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Grid3X3 className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-700">Mi Feed</span>
                  </div>
                  <div className="w-4 h-4 text-gray-400">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Configuración de Barbero - Only for barbers and business owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4 text-gray-800">Configuración de Barbero</h3>
              <div className="space-y-4">
                <button 
                  onClick={() => setLocation('/my-services')}
                  className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Settings className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-700">Mis Servicios</span>
                  </div>
                  <div className="w-4 h-4 text-gray-400">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>
                
                <button 
                  onClick={() => setLocation('/availability')}
                  className="w-full flex items-center justify-between py-3 border-b border-gray-100 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-700">Disponibilidad</span>
                  </div>
                  <div className="w-4 h-4 text-gray-400">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>
                
                <button className="w-full flex items-center justify-between py-3 hover:bg-gray-50 rounded-lg transition-colors">
                  <div className="flex items-center space-x-3">
                    <span className="font-medium text-gray-700 ml-8">Reseñas</span>
                  </div>
                  <div className="w-4 h-4 text-gray-400">
                    <svg fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Business Profile Row - Only for barbers and business owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <button 
            onClick={() => setLocation('/business-management')}
            className="w-full flex items-center justify-between p-4 premium-post-card hover:bg-muted transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                <Home className="w-5 h-5 text-primary" />
              </div>
              <div className="text-left">
                <h4 className="font-medium text-foreground">Mi Negocio</h4>
                <p className="text-sm text-muted-foreground">{(userBusiness as any)?.nombre || businessForm.businessName || "Gestionar información"}</p>
              </div>
            </div>
            <div className="w-4 h-4 text-muted-foreground">
              <svg fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </div>
          </button>
        )}

        {/* General Actions - for all users */}
        <Card className="premium-post-card">
          <CardContent className="p-4 space-y-3">
            <Button 
              onClick={() => setLocation("/appointments")}
              variant="ghost" 
              className="w-full justify-start hover:bg-muted"
            >
              <Calendar className="w-4 h-4 mr-3" />
              {user?.rol === "cliente" ? "Mis Citas" : "Gestionar Citas"}
            </Button>
            
            <Button 
              onClick={() => setLocation("/settings")}
              variant="ghost" 
              className="w-full justify-start hover:bg-muted"
            >
              <Settings className="w-4 h-4 mr-3" />
              Configuración
            </Button>
            
            <Button 
              onClick={() => setShowBlockedUsersModal(true)}
              variant="ghost" 
              className="w-full justify-start hover:bg-muted"
            >
              <Shield className="w-4 h-4 mr-3" />
              Usuarios Restringidos
              {blockedUsers.length > 0 && (
                <Badge variant="destructive" className="ml-auto">
                  {blockedUsers.length}
                </Badge>
              )}
            </Button>
            
            <Button 
              onClick={handleLogout}
              variant="ghost" 
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4 mr-3" />
              Cerrar Sesión
            </Button>
          </CardContent>
        </Card>

        {/* My Posts Grid - Only for barbers and business owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <Card className="premium-post-card">
            <CardContent className="p-6">
              <PostsGrid 
                maxPosts={9}
                showCreateButton={true}
                onCreatePost={handleCreatePost}
              />
            </CardContent>
          </Card>
        )}

        {/* Footer Links */}
        <div className="space-y-3 text-center pb-4">
          <button className="text-gray-500 text-sm hover:text-blue-600 transition-colors block w-full">
            Términos de Servicio
          </button>
          <button className="text-gray-500 text-sm hover:text-blue-600 transition-colors block w-full">
            Centro de Ayuda
          </button>
          <button className="text-gray-500 text-sm hover:text-blue-600 transition-colors block w-full">
            Política de Privacidad
          </button>
          <button className="text-gray-500 text-sm hover:text-blue-600 transition-colors block w-full">
            Contáctanos
          </button>
        </div>
      </div>
      
      {/* Followers/Following Modals */}
      {user?.rol !== "cliente" && (
        <FollowersModal
          isOpen={showFollowersModal}
          onClose={() => setShowFollowersModal(false)}
          title="Seguidores"
          users={followers}
          type="followers"
          currentUserId={user?.id}
        />
      )}
      
      <FollowersModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        title="Siguiendo"
        users={following}
        type="following"
        currentUserId={user?.id}
      />

      {/* Blocked Users Modal */}
      <Dialog open={showBlockedUsersModal} onOpenChange={setShowBlockedUsersModal}>
        <DialogContent className="max-w-md premium-post-card">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-red-500" />
              <span>Usuarios Restringidos</span>
            </DialogTitle>
          </DialogHeader>
          
          <div className="max-h-80 overflow-y-auto">
            {blockedUsers.length === 0 ? (
              <div className="text-center py-8">
                <UserX className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">No tienes usuarios bloqueados</p>
                <p className="text-sm text-gray-400 mt-1">
                  Los usuarios que bloquees aparecerán aquí
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {blockedUsers.map((blockedUser: any) => (
                  <div key={blockedUser.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        {blockedUser.profileImageUrl ? (
                          <AvatarImage src={blockedUser.profileImageUrl} alt={blockedUser.nombre} />
                        ) : null}
                        <AvatarFallback>
                          <User className="w-5 h-5" />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h4 className="font-medium text-gray-900">{blockedUser.nombre}</h4>
                        <p className="text-sm text-gray-500">@{blockedUser.nombre.toLowerCase().replace(/\s+/g, '')}</p>
                      </div>
                    </div>
                    
                    <Button
                      onClick={async () => {
                        try {
                          await apiRequest("DELETE", `/api/users/${blockedUser.id}/block`);
                          queryClient.invalidateQueries({ queryKey: ["/api/users/blocked"] });
                          queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
                          toast({
                            title: "Usuario desbloqueado",
                            description: `${blockedUser.nombre} ha sido desbloqueado`,
                          });
                        } catch (error) {
                          toast({
                            title: "Error",
                            description: "No se pudo desbloquear el usuario",
                            variant: "destructive",
                          });
                        }
                      }}
                      variant="outline"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                    >
                      <UserPlus className="w-4 h-4 mr-1" />
                      Desbloquear
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}