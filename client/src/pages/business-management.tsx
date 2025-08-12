import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ArrowLeft, Save, MapPin, Phone, Clock, Users, Camera, Upload } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function BusinessManagement() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    logoUrl: "",
    workingHours: {
      monday: { open: "09:00", close: "18:00", closed: false },
      tuesday: { open: "09:00", close: "18:00", closed: false },
      wednesday: { open: "09:00", close: "18:00", closed: false },
      thursday: { open: "09:00", close: "18:00", closed: false },
      friday: { open: "09:00", close: "18:00", closed: false },
      saturday: { open: "09:00", close: "17:00", closed: false },
      sunday: { open: "10:00", close: "16:00", closed: true },
    },
    acceptsAppointments: true,
    allowsWalkIns: false,
    homeServices: false,
  });

  // Load business data
  const { data: business, isLoading } = useQuery({
    queryKey: ["/api/user/business"],
  });

  // Update form data when business data loads
  useEffect(() => {
    if (business) {
      setFormData({
        name: business.nombre || "",
        description: business.descripcion || "",
        address: business.direccion || "",
        phone: business.phone || "",
        email: business.email || "",
        website: business.website || "",
        logoUrl: business.logoUrl || "",
        workingHours: business.workingHours || {
          monday: { open: "09:00", close: "18:00", closed: false },
          tuesday: { open: "09:00", close: "18:00", closed: false },
          wednesday: { open: "09:00", close: "18:00", closed: false },
          thursday: { open: "09:00", close: "18:00", closed: false },
          friday: { open: "09:00", close: "18:00", closed: false },
          saturday: { open: "09:00", close: "17:00", closed: false },
          sunday: { open: "10:00", close: "16:00", closed: true },
        },
        acceptsAppointments: business.acceptsAppointments ?? true,
        allowsWalkIns: business.allowsWalkIns ?? false,
        homeServices: business.ofreceServicioDomicilio ?? false,
      });
    }
  }, [business]);

  // Update business mutation
  const updateBusinessMutation = useMutation({
    mutationFn: async (data: any) => {
      // Format data to match API expectations
      const businessData = {
        nombre: data.name,
        descripcion: data.description,
        direccion: data.address,
        phone: data.phone,
        email: data.email,
        website: data.website,
        logoUrl: data.logoUrl,
        workingHours: data.workingHours,
        acceptsAppointments: data.acceptsAppointments,
        allowsWalkIns: data.allowsWalkIns,
        ofreceServicioDomicilio: data.homeServices,
      };
      return await apiRequest("PUT", "/api/user/business", {
        businessName: data.name,
        physicalAddress: data.address,
        businessImage: data.logoUrl,
        offersHomeServices: data.homeServices,
        description: data.description,
        phone: data.phone,
        email: data.email,
        website: data.website,
        workingHours: data.workingHours,
        acceptsAppointments: data.acceptsAppointments,
        allowsWalkIns: data.allowsWalkIns
      });
    },
    onSuccess: () => {
      toast({
        title: "Negocio actualizado",
        description: "Los cambios se han guardado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/user/business"] });
    },
    onError: (error) => {
      console.error("Error updating business:", error);
      toast({
        title: "Error",
        description: "No se pudo actualizar el negocio",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateBusinessMutation.mutate(formData);
  };

  // Handle image upload
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "Archivo muy grande",
        description: "La imagen debe ser menor a 5MB",
        variant: "destructive",
      });
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Tipo de archivo inválido",
        description: "Solo se permiten archivos de imagen",
        variant: "destructive",
      });
      return;
    }

    // Convert to base64 for demo purposes
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setFormData(prev => ({ ...prev, logoUrl: result }));
    };
    reader.readAsDataURL(file);
  };

  const updateWorkingHours = (day: string, field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [day]: {
          ...prev.workingHours[day as keyof typeof prev.workingHours],
          [field]: value,
        },
      },
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen premium-gradient flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-red-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen premium-gradient">
      {/* Header */}
      <div className="glass-card sticky top-0 z-10 px-6 py-4 mb-0">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setLocation("/profile")}
            className="app-text-primary hover:bg-white/10 rounded-full p-1 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-semibold app-text-primary">Gestión de Negocio</h1>
          <Button
            onClick={handleSave}
            disabled={updateBusinessMutation.isPending}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium text-sm"
            size="sm"
          >
            <Save className="w-4 h-4 mr-1" />
            Guardar
          </Button>
        </div>
      </div>

      <div className="px-6 py-6 pb-32 space-y-6">
        {/* Business Image Upload */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold app-text-primary mb-4 flex items-center">
            <Camera className="w-5 h-5 mr-2 text-red-400" />
            Imagen del Negocio
          </h3>
          <div className="space-y-4">
            <div className="flex flex-col items-center space-y-4">
              {/* Image Preview */}
              <div className="w-32 h-32 bg-white/5 rounded-2xl border-2 border-dashed border-white/20 flex items-center justify-center overflow-hidden">
                {formData.logoUrl ? (
                  <img
                    src={formData.logoUrl}
                    alt="Logo del negocio"
                    className="w-full h-full object-cover rounded-2xl"
                  />
                ) : (
                  <div className="text-center">
                    <Camera className="w-8 h-8 app-text-secondary mx-auto mb-2" />
                    <p className="text-sm app-text-secondary">Sin imagen</p>
                  </div>
                )}
              </div>
              
              {/* Upload Button */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => document.getElementById('image-upload')?.click()}
                  className="bg-white/10 hover:bg-white/20 app-text-primary border-white/20"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Subir Imagen
                </Button>
                {formData.logoUrl && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setFormData(prev => ({ ...prev, logoUrl: '' }))}
                    className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border-red-400/20"
                  >
                    Eliminar
                  </Button>
                )}
              </div>
              
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              
              <p className="text-xs app-text-secondary text-center">
                Formatos: JPG, PNG. Máximo 5MB.
              </p>
            </div>
          </div>
        </div>

        {/* Basic Information */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold app-text-primary mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2 text-blue-400" />
            Información Básica
          </h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name" className="app-text-secondary">Nombre del Negocio</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Barbería El Corte"
                className="bg-white/10 border-white/20 app-text-primary placeholder:app-text-secondary"
              />
            </div>
            
            <div>
              <Label htmlFor="description" className="app-text-secondary">Descripción</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe tu negocio..."
                rows={3}
                className="bg-white/10 border-white/20 app-text-primary placeholder:app-text-secondary"
              />
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold app-text-primary mb-4 flex items-center">
            <Phone className="w-5 h-5 mr-2 text-green-400" />
            Información de Contacto
          </h3>
          <div className="space-y-4">
            <div>
              <Label htmlFor="address" className="app-text-secondary flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                Dirección
              </Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Calle Principal 123"
                className="bg-white/10 border-white/20 app-text-primary placeholder:app-text-secondary"
              />
            </div>
            
            <div>
              <Label htmlFor="phone" className="app-text-secondary">Teléfono</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+1 234 567 8900"
                className="bg-white/10 border-white/20 app-text-primary placeholder:app-text-secondary"
              />
            </div>
            
            <div>
              <Label htmlFor="email" className="app-text-secondary">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="contacto@barberia.com"
                className="bg-white/10 border-white/20 app-text-primary placeholder:app-text-secondary"
              />
            </div>
            
            <div>
              <Label htmlFor="website" className="app-text-secondary">Sitio Web</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                placeholder="www.mibarberia.com"
                className="bg-white/10 border-white/20 app-text-primary placeholder:app-text-secondary"
              />
            </div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold app-text-primary mb-4 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-purple-400" />
            Horarios de Trabajo
          </h3>
          <div className="space-y-4">
            {Object.entries(formData.workingHours).map(([day, hours]) => (
              <div key={day} className="bg-white/5 rounded-2xl p-3 space-y-3 md:space-y-0 md:flex md:items-center md:justify-between md:space-x-4">
                <div className="flex items-center justify-between md:justify-start md:space-x-3 md:min-w-0 md:flex-1">
                  <span className="font-medium capitalize text-sm app-text-primary w-20 md:w-auto">
                    {day === 'monday' ? 'Lunes' :
                     day === 'tuesday' ? 'Martes' :
                     day === 'wednesday' ? 'Miércoles' :
                     day === 'thursday' ? 'Jueves' :
                     day === 'friday' ? 'Viernes' :
                     day === 'saturday' ? 'Sábado' : 'Domingo'}
                  </span>
                  
                  <div className="md:hidden">
                    <Switch
                      checked={!hours.closed}
                      onCheckedChange={(checked) => updateWorkingHours(day, 'closed', !checked)}
                    />
                  </div>
                </div>
                
                <div className="flex items-center justify-center md:flex-1">
                  {!hours.closed ? (
                    <div className="flex items-center space-x-2 w-full max-w-xs">
                      <Input
                        type="time"
                        value={hours.open}
                        onChange={(e) => updateWorkingHours(day, 'open', e.target.value)}
                        className="text-xs h-8 bg-white/10 border-white/20 app-text-primary flex-1"
                      />
                      <span className="app-text-secondary text-xs">-</span>
                      <Input
                        type="time"
                        value={hours.close}
                        onChange={(e) => updateWorkingHours(day, 'close', e.target.value)}
                        className="text-xs h-8 bg-white/10 border-white/20 app-text-primary flex-1"
                      />
                    </div>
                  ) : (
                    <span className="app-text-secondary text-sm">Cerrado</span>
                  )}
                </div>
                
                <div className="hidden md:block">
                  <Switch
                    checked={!hours.closed}
                    onCheckedChange={(checked) => updateWorkingHours(day, 'closed', !checked)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Service Options */}
        <div className="glass-card p-6">
          <h3 className="text-lg font-semibold app-text-primary mb-4 flex items-center">
            <Users className="w-5 h-5 mr-2 text-orange-400" />
            Opciones de Servicio
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-white/5 rounded-2xl p-4">
              <div>
                <Label className="app-text-primary font-medium">Acepta Citas</Label>
                <p className="text-sm app-text-secondary">Los clientes pueden agendar citas</p>
              </div>
              <Switch
                checked={formData.acceptsAppointments}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, acceptsAppointments: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between bg-white/5 rounded-2xl p-4">
              <div>
                <Label className="app-text-primary font-medium">Acepta Walk-ins</Label>
                <p className="text-sm app-text-secondary">Clientes sin cita previa</p>
              </div>
              <Switch
                checked={formData.allowsWalkIns}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowsWalkIns: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between bg-white/5 rounded-2xl p-4">
              <div>
                <Label className="app-text-primary font-medium">Servicios a Domicilio</Label>
                <p className="text-sm app-text-secondary">Ofreces servicios en casa del cliente</p>
              </div>
              <Switch
                checked={formData.homeServices}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, homeServices: checked }))}
              />
            </div>
          </div>
        </div>
        
        {/* Save Button - Made more prominent */}
        <div className="mt-8 mb-8 p-6 bg-red-600/20 glass-card border border-red-500/30">
          <h3 className="text-lg font-bold app-text-primary mb-3 text-center">¿Terminaste de editar?</h3>
          <Button
            onClick={handleSave}
            disabled={updateBusinessMutation.isPending}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-6 rounded-2xl font-bold text-xl shadow-xl transform hover:scale-105 transition-all"
          >
            {updateBusinessMutation.isPending ? (
              <>
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
                Guardando Cambios...
              </>
            ) : (
              <>
                <Save className="w-7 h-7 mr-3" />
                GUARDAR
              </>
            )}
          </Button>
          <p className="text-sm app-text-secondary text-center mt-2">Toca aquí para guardar toda tu información</p>
        </div>
        
        {/* Extra bottom padding to ensure content is visible above navigation */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}