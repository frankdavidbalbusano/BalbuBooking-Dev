import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { 
  User, 
  Edit3,
  ChevronRight,
  CreditCard,
  Bell,
  Crown,
  BarChart3,
  Grid3X3,
  Scissors,
  Calendar,
  Star,
  Home,
  Camera
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function ProfileNew() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  // Business editing states
  const [isEditingBusiness, setIsEditingBusiness] = useState(false);
  const [businessForm, setBusinessForm] = useState({
    businessName: "",
    physicalAddress: "",
    businessImage: "",
    offersHomeServices: false
  });

  // Fetch user's business data
  const { data: businessData } = useQuery({
    queryKey: ["/api/user/business"],
    enabled: !!user?.id && (user?.rol === "barbero" || user?.rol === "duenno")
  });

  useEffect(() => {
    if (businessData) {
      setBusinessForm({
        businessName: businessData.nombre || "",
        physicalAddress: businessData.direccion || "",
        businessImage: businessData.imagen || "",
        offersHomeServices: businessData.ofreceServicioDomicilio || false
      });
    }
  }, [businessData]);

  // Business profile mutation
  const updateBusinessMutation = useMutation({
    mutationFn: async (data: typeof businessForm) => {
      return await apiRequest("PUT", "/api/user/business", data);
    },
    onSuccess: () => {
      toast({
        title: "Perfil actualizado",
        description: "Los cambios se guardaron correctamente.",
      });
      setIsEditingBusiness(false);
      queryClient.invalidateQueries({ queryKey: ["/api/user/business"] });
    },
    onError: (error) => {
      console.error("Error updating business profile:", error);
      toast({
        title: "Error",
        description: "No se pudieron guardar los cambios.",
        variant: "destructive",
      });
    },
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

  const handleSaveBusinessProfile = () => {
    updateBusinessMutation.mutate(businessForm);
  };

  const handleCancelEdit = () => {
    // Reset form to original data
    if (businessData) {
      setBusinessForm({
        businessName: businessData.nombre || "",
        physicalAddress: businessData.direccion || "",
        businessImage: businessData.imagen || "",
        offersHomeServices: businessData.ofreceServicioDomicilio || false
      });
    }
    setIsEditingBusiness(false);
  };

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

        {/* Business Profile Section - Only for barbers and owners */}
        {isBarberOrOwner && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Business Profile</h3>
            <Card>
              <CardContent className="p-4 space-y-4">
                {/* Business Image */}
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-2">Business Image</p>
                  <div className="relative">
                    <div className="w-full h-48 bg-gray-900 rounded-xl overflow-hidden">
                      {businessForm.businessImage ? (
                        <img 
                          src={businessForm.businessImage} 
                          alt="Business" 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                          <div className="text-center text-white">
                            <Camera className="w-8 h-8 mx-auto mb-2 opacity-60" />
                            <p className="text-sm opacity-80">No image uploaded</p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-30 rounded-xl flex items-center justify-center">
                      <div className="text-center text-white">
                        <div className="w-8 h-8 mx-auto mb-2">
                          <svg viewBox="0 0 24 24" fill="none" className="w-full h-full">
                            <path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                          </svg>
                        </div>
                        <p className="text-sm font-medium">Tap to Change Image</p>
                      </div>
                    </div>
                  </div>
                </div>

                {isEditingBusiness ? (
                  <>
                    {/* Business Name */}
                    <div>
                      <label className="text-sm font-medium text-gray-900 mb-1 block">
                        Business Name *
                      </label>
                      <Input
                        value={businessForm.businessName}
                        onChange={(e) => setBusinessForm(prev => ({
                          ...prev,
                          businessName: e.target.value
                        }))}
                        placeholder="Enter business name"
                        className="w-full"
                      />
                    </div>

                    {/* Physical Address */}
                    <div>
                      <label className="text-sm font-medium text-gray-900 mb-1 block">
                        Physical Address
                      </label>
                      <Input
                        value={businessForm.physicalAddress}
                        onChange={(e) => setBusinessForm(prev => ({
                          ...prev,
                          physicalAddress: e.target.value
                        }))}
                        placeholder="Enter physical address"
                        className="w-full"
                      />
                    </div>

                    {/* Offer Home Services */}
                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center space-x-3">
                        <Home className="w-5 h-5 text-blue-600" />
                        <span className="text-gray-900 font-medium">Offer home services</span>
                      </div>
                      <Switch
                        checked={businessForm.offersHomeServices}
                        onCheckedChange={(checked) => setBusinessForm(prev => ({
                          ...prev,
                          offersHomeServices: checked
                        }))}
                      />
                    </div>

                    {/* Save/Cancel Buttons */}
                    <div className="flex space-x-3 pt-4">
                      <Button
                        variant="outline"
                        onClick={handleCancelEdit}
                        className="flex-1"
                        disabled={updateBusinessMutation.isPending}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={handleSaveBusinessProfile}
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                        disabled={updateBusinessMutation.isPending}
                      >
                        {updateBusinessMutation.isPending ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* Display Business Info */}
                    <div>
                      <label className="text-sm font-medium text-gray-900 mb-1 block">
                        Business Name *
                      </label>
                      <p className="text-gray-700">{businessForm.businessName || "No name set"}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-900 mb-1 block">
                        Physical Address
                      </label>
                      <p className="text-gray-700">{businessForm.physicalAddress || "No address set"}</p>
                    </div>

                    <div className="flex items-center justify-between py-2">
                      <div className="flex items-center space-x-3">
                        <Home className="w-5 h-5 text-blue-600" />
                        <span className="text-gray-900 font-medium">Offer home services</span>
                      </div>
                      <Switch
                        checked={businessForm.offersHomeServices}
                        disabled
                      />
                    </div>

                    {/* Edit Button */}
                    <Button
                      variant="outline"
                      onClick={() => setIsEditingBusiness(true)}
                      className="w-full mt-4"
                    >
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit Business Profile
                    </Button>
                  </>
                )}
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