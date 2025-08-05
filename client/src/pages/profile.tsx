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
  Save
} from "lucide-react";
import { US_STATES, getCountiesByState } from "@/data/locations";
import { useLocation } from "wouter";
import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

export default function Profile() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [offersHomeServices, setOffersHomeServices] = useState(true);
  const [selectedState, setSelectedState] = useState<string>('FL');
  const [selectedCounties, setSelectedCounties] = useState<string[]>(['miami-dade']);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  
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
  });

  const { data: following = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "following"],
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

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleEditProfile = () => {
    setLocation("/edit-profile");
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
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-gray-900">{profileStats.totalAppointments}</p>
              <p className="text-sm text-gray-600">
                {user?.rol === "cliente" ? "Citas realizadas" : "Clientes atendidos"}
              </p>
            </CardContent>
          </Card>
          
          {/* Followers */}
          <Dialog open={showFollowersModal} onOpenChange={setShowFollowersModal}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer hover:bg-gray-50 transition-colors">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-gray-900">{user?.followersCount || 0}</p>
                  <p className="text-sm text-gray-600">Seguidores</p>
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Seguidores</DialogTitle>
              </DialogHeader>
              <div className="max-h-80 overflow-y-auto space-y-3">
                {followers.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No tienes seguidores aún</p>
                ) : (
                  followers.map((follower: any) => (
                    <div key={follower.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={follower.profileImageUrl} alt={follower.nombre} />
                        <AvatarFallback className="bg-gray-200">
                          <User className="w-5 h-5 text-gray-500" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{follower.nombre}</p>
                        <p className="text-sm text-gray-500 capitalize">{follower.rol}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>

          {/* Following */}
          <Dialog open={showFollowingModal} onOpenChange={setShowFollowingModal}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer hover:bg-gray-50 transition-colors">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-gray-900">{user?.followingCount || 0}</p>
                  <p className="text-sm text-gray-600">
                    {user?.rol === "cliente" ? "Siguiendo" : "Siguiendo"}
                  </p>
                </CardContent>
              </Card>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Siguiendo</DialogTitle>
              </DialogHeader>
              <div className="max-h-80 overflow-y-auto space-y-3">
                {following.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No sigues a nadie aún</p>
                ) : (
                  following.map((followedUser: any) => (
                    <div key={followedUser.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={followedUser.profileImageUrl} alt={followedUser.nombre} />
                        <AvatarFallback className="bg-gray-200">
                          <User className="w-5 h-5 text-gray-500" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{followedUser.nombre}</p>
                        <p className="text-sm text-gray-500 capitalize">{followedUser.rol}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>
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

        {/* Panel de Proveedor - Only for barbers and business owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <Card>
            <CardContent className="p-6">
              <h3 className="font-bold text-lg mb-4 text-gray-800">Panel de Proveedor</h3>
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

        {/* Business Profile - Only for barbers and business owners */}
        {(user?.rol === "barbero" || user?.rol === "duenno") && (
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-lg text-gray-800">Business Profile</h3>
                {!isEditingBusiness ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditingBusiness(true)}
                    className="flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsEditingBusiness(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      size="sm"
                      onClick={handleSaveBusinessProfile}
                      disabled={updateBusinessMutation.isPending}
                      className="flex items-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      {updateBusinessMutation.isPending ? "Saving..." : "Save"}
                    </Button>
                  </div>
                )}
              </div>
              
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
                  {isEditingBusiness ? (
                    <Input
                      value={businessForm.businessName}
                      onChange={(e) => handleBusinessFormChange('businessName', e.target.value)}
                      placeholder="Enter business name"
                      className="w-full"
                    />
                  ) : (
                    <p className="text-gray-900">{businessForm.businessName}</p>
                  )}
                </div>

                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Physical Address</h4>
                  {isEditingBusiness ? (
                    <Input
                      value={businessForm.physicalAddress}
                      onChange={(e) => handleBusinessFormChange('physicalAddress', e.target.value)}
                      placeholder="Enter physical address"
                      className="w-full"
                    />
                  ) : (
                    <p className="text-gray-900">{businessForm.physicalAddress}</p>
                  )}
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
        )}

        {/* General Actions - for all users */}
        <div className="space-y-3">
          <Button 
            onClick={() => setLocation("/appointments")}
            variant="outline" 
            className="w-full justify-start"
          >
            <Calendar className="w-4 h-4 mr-3" />
            {user?.rol === "cliente" ? "Mis Citas" : "Gestionar Citas"}
          </Button>
          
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
    </div>
  );
}