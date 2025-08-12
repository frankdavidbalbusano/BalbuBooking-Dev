import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Camera, User, Star, Plus, X } from "lucide-react";
import { useLocation } from "wouter";

export default function EditProfile() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    telefono: "",
    profileImageUrl: "",
    acercaDe: "",
    especialidades: [] as string[],
  });

  const [newSpecialty, setNewSpecialty] = useState("");

  const updateProfileMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("/api/auth/user", {
        method: "PUT",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Perfil actualizado",
        description: "Tus cambios se han guardado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/profile");
    },
    onError: (error) => {
      toast({
        title: "Error al actualizar perfil",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  // Update form data when user data is loaded
  useEffect(() => {
    if (user) {
      setFormData({
        nombre: (user as any)?.nombre || "",
        email: (user as any)?.email || "",
        telefono: (user as any)?.telefono || "",
        profileImageUrl: (user as any)?.profileImageUrl || "",
        acercaDe: (user as any)?.acercaDe || "",
        especialidades: (user as any)?.especialidades || [],
      });
    }
  }, [user]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // For now, we'll just store the image URL as a placeholder
      // In a real app, you'd upload to a file storage service
      const reader = new FileReader();
      reader.onload = () => {
        setFormData({ ...formData, profileImageUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  if (isLoading) {
    return (
      <div className="mobile-container premium-gradient min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="mobile-container premium-gradient min-h-screen">
      <div className="px-6 py-4 pb-32">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => setLocation("/profile")}
            className="mr-4"
          >
            <ArrowLeft className="w-6 h-6 app-text-primary" />
          </button>
          <h1 className="text-lg font-semibold app-text-primary">Editar Perfil</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Profile Photo */}
          <div className="glass-card p-6">
            <div className="flex flex-col items-center space-y-4">
              <h2 className="text-xl font-bold app-text-primary">Foto de Perfil</h2>
              
              <div className="relative">
                <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
                  {formData.profileImageUrl ? (
                    <img
                      src={formData.profileImageUrl}
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 app-text-secondary" />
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
                  className="absolute bottom-0 right-0 w-8 h-8 bg-red-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-red-700 transition-colors"
                >
                  <Camera className="w-4 h-4 text-white" />
                </label>
              </div>
              
              <p className="text-sm app-text-secondary text-center">
                Toca el ícono de la cámara para cambiar tu foto
              </p>
            </div>
          </div>

          {/* Personal Information */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold app-text-primary mb-6">Información Personal</h2>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre" className="app-text-primary">Nombre Completo</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Frank"
                  className="bg-white/10 border-white/20 app-text-primary placeholder:text-white/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="app-text-primary">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="fg@gmail.com"
                  className="bg-white/10 border-white/20 app-text-primary placeholder:text-white/50"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="telefono" className="app-text-primary">Teléfono (Opcional)</Label>
                <Input
                  id="telefono"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  placeholder="(786) 781-5983"
                  className="bg-white/10 border-white/20 app-text-primary placeholder:text-white/50"
                />
              </div>
            </div>
          </div>

          {/* About Section */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold app-text-primary mb-6 flex items-center">
              <User className="w-5 h-5 mr-2" />
              Acerca de
            </h2>
            
            <div className="space-y-2">
              <Label htmlFor="acercaDe" className="app-text-primary">Cuéntanos sobre ti</Label>
              <Textarea
                id="acercaDe"
                value={formData.acercaDe}
                onChange={(e) => setFormData({ ...formData, acercaDe: e.target.value })}
                placeholder={
                  (user as any)?.rol === "cliente" 
                    ? "Cuéntanos sobre tus preferencias de estilo, qué servicios te gustan más..."
                    : "Describe tu experiencia profesional, años en el negocio, filosofía de trabajo..."
                }
                className="bg-white/10 border-white/20 app-text-primary placeholder:text-white/50 min-h-[100px]"
                maxLength={500}
              />
              <p className="text-sm app-text-secondary">
                {formData.acercaDe.length}/500 caracteres
              </p>
            </div>
          </div>

          {/* Specialties Section - Only for Barbers/Owners */}
          {((user as any)?.rol === "barbero" || (user as any)?.rol === "duenno") && (
            <div className="glass-card p-6">
              <h2 className="text-xl font-bold app-text-primary mb-6 flex items-center">
                <Star className="w-5 h-5 mr-2" />
                Especialidades
              </h2>
              
              <div className="space-y-4">
                {/* Current Specialties */}
                <div className="flex flex-wrap gap-2">
                  {formData.especialidades.map((specialty, index) => (
                    <div 
                      key={index}
                      className="flex items-center bg-white/10 border border-white/20 rounded-full px-3 py-1 text-sm app-text-primary"
                    >
                      <span>{specialty}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const newSpecialties = formData.especialidades.filter((_, i) => i !== index);
                          setFormData({ ...formData, especialidades: newSpecialties });
                        }}
                        className="ml-2 text-red-400 hover:text-red-300"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add New Specialty */}
                <div className="flex gap-2">
                  <Input
                    value={newSpecialty}
                    onChange={(e) => setNewSpecialty(e.target.value)}
                    placeholder="Agregar especialidad (ej: Fade, Barba, Corte Clásico)"
                    className="bg-white/10 border-white/20 app-text-primary placeholder:text-white/50"
                    maxLength={30}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (newSpecialty.trim() && formData.especialidades.length < 10) {
                          setFormData({ 
                            ...formData, 
                            especialidades: [...formData.especialidades, newSpecialty.trim()] 
                          });
                          setNewSpecialty("");
                        }
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      if (newSpecialty.trim() && formData.especialidades.length < 10) {
                        setFormData({ 
                          ...formData, 
                          especialidades: [...formData.especialidades, newSpecialty.trim()] 
                        });
                        setNewSpecialty("");
                      }
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white px-4"
                    disabled={!newSpecialty.trim() || formData.especialidades.length >= 10}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                
                <p className="text-sm app-text-secondary">
                  {formData.especialidades.length}/10 especialidades - Presiona Enter o el botón + para agregar
                </p>
              </div>
            </div>
          )}

          {/* Account Information */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold app-text-primary mb-6">Información de Cuenta</h2>
            
            <div className="flex items-center justify-between py-3 border-b border-white/20">
              <span className="font-medium app-text-primary">Tipo de Usuario:</span>
              <span className="app-text-secondary">
                {(user as any)?.rol === 'cliente' ? 'Cliente' : 
                 (user as any)?.rol === 'barbero' ? 'Barbero' : 
                 (user as any)?.rol === 'duenno' ? 'Dueño de Barbería' : 'Usuario'}
              </span>
            </div>
            
            <div className="flex items-center justify-between py-3 border-b border-white/20">
              <span className="font-medium app-text-primary">Suscripción:</span>
              <span className="app-text-secondary">Gratuito</span>
            </div>
          </div>

          <Button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-medium text-lg transition-colors"
            disabled={updateProfileMutation.isPending}
          >
            {updateProfileMutation.isPending ? "Guardando..." : "Guardar Cambios"}
          </Button>
        </form>
        
        {/* Extra bottom padding to ensure content is visible above navigation */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}