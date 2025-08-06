import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { ArrowLeft, Camera, MapPin } from "lucide-react";

export default function ProfileSetup() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  const [formData, setFormData] = useState({
    businessName: "",
    address: "",
    phone: "",
    bio: "",
    offerHomeServices: false,
    profileImage: null as File | null,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Here you would typically save the profile data
    console.log("Profile setup data:", formData);
    
    // Redirect based on user role
    if (user?.rol === "barbero" || user?.rol === "duenno") {
      setLocation("/dashboard");
    } else {
      setLocation("/");
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, profileImage: file });
    }
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-white">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <button onClick={() => setLocation("/signup")} className="p-2">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Configurar Perfil</h1>
          <div className="w-10" />
        </div>

        <div className="p-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Completa tu perfil
            </h2>
            <p className="text-gray-600">
              {user?.rol === "barbero" || user?.rol === "duenno" 
                ? "Configura tu negocio para atraer más clientes"
                : "Ayúdanos a personalizar tu experiencia"
              }
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Photo */}
            <div className="flex flex-col items-center space-y-4">
              <div className="relative">
                <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center">
                  {formData.profileImage ? (
                    <img
                      src={URL.createObjectURL(formData.profileImage)}
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <Camera className="w-8 h-8 text-gray-400" />
                  )}
                </div>
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="profile-image"
                />
                <label
                  htmlFor="profile-image"
                  className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center cursor-pointer"
                >
                  <Camera className="w-4 h-4 text-white" />
                </label>
              </div>
              
              <p className="text-sm text-gray-500 text-center">
                Agrega una foto de perfil
              </p>
            </div>

            {/* Business Information - Only for barberos and duennos */}
            {(user?.rol === "barbero" || user?.rol === "duenno") && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="businessName">
                    Nombre del Negocio {user?.rol === "barbero" ? "(Opcional)" : "*"}
                  </Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    placeholder={user?.rol === "barbero" ? "Tu nombre profesional" : "Nombre de tu barbería"}
                    required={user?.rol === "duenno"}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Dirección del Negocio</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Dirección completa"
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between py-4">
                  <div className="space-y-1">
                    <Label>Servicios a domicilio</Label>
                    <p className="text-sm text-gray-500">
                      ¿Ofreces servicios en el domicilio del cliente?
                    </p>
                  </div>
                  <Switch
                    checked={formData.offerHomeServices}
                    onCheckedChange={(checked) => 
                      setFormData({ ...formData, offerHomeServices: checked })
                    }
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="(000) 000-0000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Descripción</Label>
              <Textarea
                id="bio"
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                placeholder={
                  user?.rol === "cliente" 
                    ? "Cuéntanos un poco sobre ti"
                    : "Describe tu experiencia y especialidades"
                }
                rows={4}
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setLocation("/")}
              >
                Saltar por ahora
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-primary text-white"
              >
                Completar
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}