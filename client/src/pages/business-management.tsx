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
    queryKey: ["/api/my-business"],
  });

  // Update form data when business data loads
  useEffect(() => {
    if (business) {
      setFormData({
        name: business.nombre || "",
        description: business.descripcion || business.description || "",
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
      return await apiRequest("PUT", "/api/businesses/my-business", businessData);
    },
    onSuccess: () => {
      toast({
        title: "Negocio actualizado",
        description: "Los cambios se han guardado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/my-business"] });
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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.history.back()}
            className="p-2 hover:bg-gray-100"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-gray-900">Gestión de Negocio</h1>
          <Button
            onClick={handleSave}
            disabled={updateBusinessMutation.isPending}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold text-sm shadow-lg"
            size="sm"
          >
            <Save className="w-4 h-4 mr-1" />
            GUARDAR
          </Button>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 pb-32 space-y-4">
        {/* Business Image Upload */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Camera className="w-5 h-5 mr-2" />
              Imagen del Negocio
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center space-y-4">
              {/* Image Preview */}
              <div className="w-32 h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                {formData.logoUrl ? (
                  <img
                    src={formData.logoUrl}
                    alt="Logo del negocio"
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <div className="text-center">
                    <Camera className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">Sin imagen</p>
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
                  className="flex items-center"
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
                    className="text-red-600 hover:text-red-700"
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
              
              <p className="text-xs text-gray-500 text-center">
                Formatos: JPG, PNG. Máximo 5MB.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Información Básica</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Nombre del Negocio</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Barbería El Corte"
              />
            </div>
            
            <div>
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe tu negocio..."
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Phone className="w-5 h-5 mr-2" />
              Información de Contacto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="address">Dirección</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Calle Principal 123"
              />
            </div>
            
            <div>
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+1 234 567 8900"
              />
            </div>
            
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="contacto@barberia.com"
              />
            </div>
            
            <div>
              <Label htmlFor="website">Sitio Web</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                placeholder="www.mibarberia.com"
              />
            </div>
          </CardContent>
        </Card>

        {/* Working Hours */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Horarios de Trabajo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(formData.workingHours).map(([day, hours]) => (
              <div key={day} className="flex items-center justify-between space-x-4">
                <div className="flex items-center space-x-3 min-w-0 flex-1">
                  <span className="font-medium capitalize w-20 text-sm">
                    {day === 'monday' ? 'Lunes' :
                     day === 'tuesday' ? 'Martes' :
                     day === 'wednesday' ? 'Miércoles' :
                     day === 'thursday' ? 'Jueves' :
                     day === 'friday' ? 'Viernes' :
                     day === 'saturday' ? 'Sábado' : 'Domingo'}
                  </span>
                  
                  {!hours.closed ? (
                    <div className="flex items-center space-x-2 flex-1">
                      <Input
                        type="time"
                        value={hours.open}
                        onChange={(e) => updateWorkingHours(day, 'open', e.target.value)}
                        className="text-xs h-8"
                      />
                      <span className="text-gray-500 text-xs">-</span>
                      <Input
                        type="time"
                        value={hours.close}
                        onChange={(e) => updateWorkingHours(day, 'close', e.target.value)}
                        className="text-xs h-8"
                      />
                    </div>
                  ) : (
                    <span className="text-gray-500 text-sm">Cerrado</span>
                  )}
                </div>
                
                <Switch
                  checked={!hours.closed}
                  onCheckedChange={(checked) => updateWorkingHours(day, 'closed', !checked)}
                />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Service Options */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Users className="w-5 h-5 mr-2" />
              Opciones de Servicio
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Acepta Citas</Label>
                <p className="text-sm text-gray-500">Los clientes pueden agendar citas</p>
              </div>
              <Switch
                checked={formData.acceptsAppointments}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, acceptsAppointments: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label>Acepta Walk-ins</Label>
                <p className="text-sm text-gray-500">Clientes sin cita previa</p>
              </div>
              <Switch
                checked={formData.allowsWalkIns}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowsWalkIns: checked }))}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label>Servicios a Domicilio</Label>
                <p className="text-sm text-gray-500">Ofreces servicios en casa del cliente</p>
              </div>
              <Switch
                checked={formData.homeServices}
                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, homeServices: checked }))}
              />
            </div>
          </CardContent>
        </Card>
        
        {/* Save Button - Made more prominent */}
        <div className="mt-8 mb-8 p-4 bg-blue-50 rounded-xl border-2 border-blue-200">
          <h3 className="text-lg font-bold text-blue-900 mb-3 text-center">¿Terminaste de editar?</h3>
          <Button
            onClick={handleSave}
            disabled={updateBusinessMutation.isPending}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-xl font-bold text-xl shadow-xl transform hover:scale-105 transition-all"
          >
            {updateBusinessMutation.isPending ? (
              <>
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
                Guardando Cambios...
              </>
            ) : (
              <>
                <Save className="w-7 h-7 mr-3" />
                GUARDAR TODOS LOS CAMBIOS
              </>
            )}
          </Button>
          <p className="text-sm text-blue-700 text-center mt-2">Toca aquí para guardar toda tu información</p>
        </div>
        
        {/* Extra bottom padding to ensure content is visible above navigation */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}