import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Camera, 
  Save, 
  X, 
  MapPin, 
  Phone, 
  Building,
  Upload,
  User,
  Image as ImageIcon
} from "lucide-react";
import { Dialog, DialogContent, DialogTrigger, DialogTitle } from "@/components/ui/dialog";

interface BusinessData {
  id: string;
  nombre: string;
  direccion: string;
  descripcion: string;
  telefono?: string;
  imagen?: string;
  ofreceServicioDomicilio: boolean;
  radioCobertura?: number;
}

export default function BusinessProfileEdit() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [businessData, setBusinessData] = useState<BusinessData | null>(null);
  const [formData, setFormData] = useState({
    nombre: '',
    direccion: '',
    descripcion: '',
    telefono: '',
    imagen: '',
    ofreceServicioDomicilio: false,
    radioCobertura: 5
  });

  // Redirect if not authorized
  useEffect(() => {
    if (!user || (user.rol !== "barbero" && user.rol !== "duenno")) {
      setLocation("/");
      return;
    }
  }, [user, setLocation]);

  // Fetch business data
  useEffect(() => {
    const fetchBusinessData = async () => {
      if (!user?.id) return;
      
      try {
        const response = await apiRequest("GET", `/api/users/${user.id}`);
        const userProfile = await response.json();
        
        if (userProfile.business) {
          setBusinessData(userProfile.business);
          setFormData({
            nombre: userProfile.business.nombre || '',
            direccion: userProfile.business.direccion || '',
            descripcion: userProfile.business.descripcion || '',
            telefono: userProfile.business.telefono || '',
            imagen: userProfile.business.imagen || '',
            ofreceServicioDomicilio: userProfile.business.ofreceServicioDomicilio || false,
            radioCobertura: userProfile.business.radioCobertura || 5
          });
        }
      } catch (error) {
        console.error("Error fetching business data:", error);
        toast({
          title: "Error",
          description: "No se pudo cargar la información del negocio",
          variant: "destructive",
        });
      }
    };

    fetchBusinessData();
  }, [user?.id, toast]);

  const handleInputChange = (field: string, value: string | boolean | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Simple base64 conversion for demo - in production use proper image upload
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      handleInputChange('imagen', result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!businessData) return;
    
    setIsLoading(true);
    try {
      const response = await apiRequest("PUT", `/api/businesses/${businessData.id}`, {
        nombre: formData.nombre.trim(),
        direccion: formData.direccion.trim(),
        descripcion: formData.descripcion.trim(),
        telefono: formData.telefono.trim() || null,
        imagen: formData.imagen || null,
        ofreceServicioDomicilio: formData.ofreceServicioDomicilio,
        radioCobertura: formData.radioCobertura
      });

      if (response.ok) {
        toast({
          title: "Guardado exitoso",
          description: "La información del negocio se ha actualizado correctamente",
          variant: "default",
        });
        
        // Invalidate related queries
        queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
        queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
        
        // Go back to profile
        setLocation(`/user/${user?.id}`);
      }
    } catch (error) {
      console.error("Error saving business:", error);
      toast({
        title: "Error al guardar",
        description: "No se pudo actualizar la información del negocio",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setLocation(`/user/${user?.id}`);
  };

  if (!user || (user.rol !== "barbero" && user.rol !== "duenno")) {
    return null;
  }

  if (!businessData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCancel}
              className="p-2"
            >
              <X className="w-5 h-5" />
            </Button>
            <h1 className="text-lg font-semibold text-gray-900">Edit Business Profile</h1>
          </div>
          <Button
            onClick={handleSave}
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            {isLoading ? (
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="max-w-md mx-auto p-6 space-y-6">
        {/* Business Image */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Business Image</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <Avatar className="w-24 h-24">
                  {formData.imagen ? (
                    <AvatarImage src={formData.imagen} alt="Business" className="object-cover" />
                  ) : (
                    <AvatarFallback className="bg-gray-200">
                      <Building className="w-8 h-8 text-gray-500" />
                    </AvatarFallback>
                  )}
                </Avatar>
                <Dialog>
                  <DialogTrigger asChild>
                    <button className="absolute -bottom-2 -right-2 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 cursor-pointer shadow-lg transition-colors">
                      <Camera className="w-4 h-4" />
                    </button>
                  </DialogTrigger>
                  <DialogContent className="w-80 p-0 bg-white rounded-2xl">
                    <DialogTitle className="sr-only">Upload Photo</DialogTitle>
                    <div className="p-6">
                      <div className="text-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-900">Upload Photo</h3>
                      </div>
                      
                      <div className="space-y-1">
                        <label className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                          <Camera className="w-5 h-5 text-blue-600" />
                          <span className="text-blue-600 font-medium">Take Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                        
                        <label className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                          <ImageIcon className="w-5 h-5 text-green-600" />
                          <span className="text-green-600 font-medium">Choose from Gallery</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <p className="text-sm text-gray-600 text-center">
                Tap the camera icon to change your business photo
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="nombre">Business Name</Label>
              <Input
                id="nombre"
                value={formData.nombre}
                onChange={(e) => handleInputChange('nombre', e.target.value)}
                placeholder="Enter business name"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="direccion">Address</Label>
              <div className="relative mt-1">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  id="direccion"
                  value={formData.direccion}
                  onChange={(e) => handleInputChange('direccion', e.target.value)}
                  placeholder="Enter business address"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="telefono">Business Phone (Optional)</Label>
              <div className="relative mt-1">
                <Phone className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  id="telefono"
                  value={formData.telefono}
                  onChange={(e) => handleInputChange('telefono', e.target.value)}
                  placeholder="Enter business phone"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="descripcion">Description</Label>
              <Textarea
                id="descripcion"
                value={formData.descripcion}
                onChange={(e) => handleInputChange('descripcion', e.target.value)}
                placeholder="Describe your business..."
                className="mt-1 min-h-[100px]"
              />
            </div>
          </CardContent>
        </Card>

        {/* Service Options */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Service Options</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="homeService">Offer Home Services</Label>
                <p className="text-sm text-gray-600">Provide services at customer's location</p>
              </div>
              <Switch
                id="homeService"
                checked={formData.ofreceServicioDomicilio}
                onCheckedChange={(checked) => handleInputChange('ofreceServicioDomicilio', checked)}
              />
            </div>

            {formData.ofreceServicioDomicilio && (
              <div>
                <Label htmlFor="radioCobertura">Service Radius (km)</Label>
                <Input
                  id="radioCobertura"
                  type="number"
                  min="1"
                  max="50"
                  value={formData.radioCobertura}
                  onChange={(e) => handleInputChange('radioCobertura', parseInt(e.target.value) || 5)}
                  className="mt-1"
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}