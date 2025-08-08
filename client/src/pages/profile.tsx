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
import ModerationModal from "@/components/moderation-modal";

export default function Profile() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [offersHomeServices, setOffersHomeServices] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('FL');
  const [selectedCounties, setSelectedCounties] = useState<string[]>(['miami-dade']);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showModerationModal, setShowModerationModal] = useState(false);
  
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
    return (
      <div className="min-h-screen flex items-center justify-center premium-gradient p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2">Balbu</h1>
            <p className="text-white/80">Tu perfil te está esperando</p>
          </div>
          
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-xl font-semibold text-center text-white mb-4">
              Inicia sesión para ver tu perfil
            </h2>
            <p className="text-white/80 text-center mb-6">
              Accede a tu cuenta para gestionar tu perfil, citas y preferencias.
            </p>
            
            <div className="space-y-3">
              <Button 
                onClick={() => setLocation("/login")}
                className="w-full premium-button-primary"
              >
                Iniciar Sesión
              </Button>
              <Button 
                onClick={() => setLocation("/register")}
                variant="outline" 
                className="w-full border-white/20 text-white hover:bg-white/10"
              >
                Crear Cuenta
              </Button>
            </div>
            
            <div className="text-center pt-4">
              <Button 
                onClick={() => setLocation("/")}
                variant="ghost" 
                className="text-white/60 hover:text-white"
              >
                Volver al inicio
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  // Debug: Log user and render state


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
    <div className="min-h-screen premium-gradient pb-20">
      {/* Header */}
      <div className="glass-card border-b border-white/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="font-semibold text-lg text-white">Mi Perfil</h1>
          <div className="flex items-center space-x-2">
            <Button 
              onClick={() => {
                setShowModerationModal(true);
              }}
              variant="outline" 
              size="sm"
              className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
            >
              <Shield className="w-4 h-4 mr-2" />
              Moderación
            </Button>
            <Button 
              onClick={handleEditProfile}
              variant="ghost" 
              size="sm"
            >
              <Edit className="w-4 h-4 mr-2" />
              Editar
            </Button>
            <Button 
              onClick={handleLogout}
              variant="outline" 
              size="sm"
              className="bg-red-600 border-red-600 text-white hover:bg-red-700"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Salir
            </Button>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Profile Header with Background */}
        <div className="relative min-h-[300px] glass-card overflow-hidden">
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

        {/* Account Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-bold text-white">Account</h2>
          <div className="glass-card p-0 overflow-hidden">
            <div className="space-y-0">
              <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <User className="w-5 h-5 text-white/70" />
                  <span className="text-white font-medium">Personal Information</span>
                </div>
                <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              
              <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <Settings className="w-5 h-5 text-white/70" />
                  <span className="text-white font-medium">Change Password</span>
                </div>
                <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              
              <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-white/70" />
                  <span className="text-white font-medium">Payment Methods</span>
                </div>
                <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              
              <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10 last:border-b-0">
                <div className="flex items-center space-x-3">
                  <MessageSquare className="w-5 h-5 text-white/70" />
                  <span className="text-white font-medium">Notifications</span>
                </div>
                <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              
              <button 
                onClick={() => setShowModerationModal(true)}
                className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10 last:border-b-0"
              >
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-red-400" />
                  <span className="text-white font-medium">Restricciones</span>
                </div>
                <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
              
              <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                <div className="flex items-center space-x-3">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <span className="text-white font-medium">Achievements</span>
                </div>
                <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>



        {/* Business Section - Only for barbers and owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">Business</h2>
            <div className="glass-card p-4">
              <button 
                onClick={() => setLocation('/business-management')}
                className="w-full flex items-center justify-between hover:bg-white/5 transition-colors rounded-lg p-2"
              >
                <div className="flex items-center space-x-3">
                  <Home className="w-5 h-5 text-blue-400" />
                  <div className="text-left">
                    <div className="text-white font-medium">My Business</div>
                    <div className="text-white/60 text-sm">{(userBusiness as any)?.nombre || "Machete"}</div>
                  </div>
                </div>
                <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Provider Panel - Only for barbers and owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">Provider Panel</h2>
            <div className="glass-card p-0 overflow-hidden">
              <div className="space-y-0">
                <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10">
                  <div className="flex items-center space-x-3">
                    <Crown className="w-5 h-5 text-yellow-400" />
                    <span className="text-white font-medium">Subscription</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-white/60 text-sm">Free</span>
                    <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </button>
                
                <button 
                  onClick={() => setLocation("/dashboard")}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10"
                >
                  <div className="flex items-center space-x-3">
                    <BarChart3 className="w-5 h-5 text-white/70" />
                    <span className="text-white font-medium">Dashboard</span>
                  </div>
                  <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                
                <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                  <div className="flex items-center space-x-3">
                    <Grid3X3 className="w-5 h-5 text-white/70" />
                    <span className="text-white font-medium">My Feed</span>
                  </div>
                  <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Barber Settings - Only for barbers and owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-white">Barber Settings</h2>
            <div className="glass-card p-0 overflow-hidden">
              <div className="space-y-0">
                <button 
                  onClick={() => setLocation('/my-services')}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10"
                >
                  <div className="flex items-center space-x-3">
                    <Settings className="w-5 h-5 text-white/70" />
                    <span className="text-white font-medium">My Services</span>
                  </div>
                  <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                
                <button 
                  onClick={() => setLocation('/availability')}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors border-b border-white/10"
                >
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-white/70" />
                    <span className="text-white font-medium">Availability</span>
                  </div>
                  <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
                
                <button className="w-full flex items-center justify-between p-4 hover:bg-white/5 transition-colors">
                  <div className="flex items-center space-x-3">
                    <Star className="w-5 h-5 text-white/70" />
                    <span className="text-white font-medium">Reviews</span>
                  </div>
                  <svg className="w-4 h-4 text-white/50" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer Links */}
        <div className="space-y-3 pt-4">
          <button className="block text-center text-white/60 text-sm hover:text-white/80 transition-colors w-full">
            Terms of Service
          </button>
          <button className="block text-center text-white/60 text-sm hover:text-white/80 transition-colors w-full">
            Help Center
          </button>
          <button className="block text-center text-white/60 text-sm hover:text-white/80 transition-colors w-full">
            Privacy Policy
          </button>
          <button className="block text-center text-white/60 text-sm hover:text-white/80 transition-colors w-full">
            Contact Us
          </button>
        </div>

        {/* Log Out Button */}
        <div className="pt-4">
          <Button 
            onClick={handleLogout}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg"
          >
            Log Out
          </Button>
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

      {/* Moderation Modal */}
      <ModerationModal 
        isOpen={showModerationModal} 
        onClose={() => setShowModerationModal(false)} 
      />
    </div>
  );
}