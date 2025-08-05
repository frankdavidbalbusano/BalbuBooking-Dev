import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Building2, Home, MapPin, Plus, Check } from "lucide-react";

const businessSetupSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  descripcion: z.string().optional(),
  phone: z.string().optional(), // Business phone is optional
  direccion: z.string().min(5, "La dirección es obligatoria para ubicación física"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  ofreceServicioDomicilio: z.boolean().default(false),
  radioCobertura: z.number().min(1).max(50).optional(),
});

type BusinessSetupForm = z.infer<typeof businessSetupSchema>;

export default function BusinessSetupNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [offreceServicioDomicilio, setOfreceServicioDomicilio] = useState(false);

  const form = useForm<BusinessSetupForm>({
    resolver: zodResolver(businessSetupSchema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      phone: "",
      direccion: "",
      ofreceServicioDomicilio: false,
      radioCobertura: 5,
    },
  });

  const businessSetupMutation = useMutation({
    mutationFn: async (data: BusinessSetupForm) => {
      const businessData = {
        ...data,
        // Always offer physical service + optional home service
        tipoServicio: data.ofreceServicioDomicilio ? "fisico_y_domicilio" : "fisico",
        ofreceServicioDomicilio: data.ofreceServicioDomicilio
      };
      
      const response = await apiRequest("POST", "/api/businesses", businessData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "¡Negocio configurado!",
        description: "Tu negocio ha sido configurado exitosamente.",
      });
      
      // Invalidate user data to refresh
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      
      setLocation("/");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo configurar el negocio",
        variant: "destructive",
      });
    },
  });

  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    
    if (!navigator.geolocation) {
      toast({
        title: "Error",
        description: "Tu navegador no soporta geolocalización",
        variant: "destructive",
      });
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        form.setValue("latitude", position.coords.latitude);
        form.setValue("longitude", position.coords.longitude);
        
        toast({
          title: "Ubicación obtenida",
          description: "Se ha establecido tu ubicación actual",
        });
        
        setIsGettingLocation(false);
      },
      (error) => {
        console.error("Error getting location:", error);
        toast({
          title: "Error de ubicación",
          description: "No se pudo obtener tu ubicación. Verifica los permisos.",
          variant: "destructive",
        });
        setIsGettingLocation(false);
      }
    );
  };

  const onSubmit = (data: BusinessSetupForm) => {
    businessSetupMutation.mutate(data);
  };

  if (!user || (user.rol !== "barbero" && user.rol !== "duenno")) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-2">Acceso restringido</h2>
            <p className="text-gray-600">
              Solo barberos y dueños de barbería pueden configurar un negocio.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b px-6 py-4">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-xl font-semibold">Configurar Mi Negocio</h1>
          <p className="text-gray-600 mt-1">
            {user.rol === "barbero" 
              ? "Configura la información de tu barbería" 
              : "Configura la información de tu negocio"
            }
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Business Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Building2 className="w-5 h-5 mr-2" />
                  Información del Negocio
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del Negocio *</FormLabel>
                      <FormControl>
                        <Input placeholder="Ej: Barbería El Clásico" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="descripcion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Descripción (Opcional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe tu negocio, servicios especiales, años de experiencia..."
                          className="resize-none"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teléfono del Negocio (Opcional)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ej: +1 305 123 4567"
                          type="tel"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                      <p className="text-sm text-gray-500">
                        Teléfono específico del negocio (diferente al personal)
                      </p>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Physical Location - Always Required */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Ubicación Física
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="direccion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Dirección Completa *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ej: Calle 8 #123, Miami, FL 33101"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-medium text-blue-900">Obtener ubicación automática</p>
                    <p className="text-sm text-blue-700">Usa tu ubicación actual para mayor precisión</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={getCurrentLocation}
                    disabled={isGettingLocation}
                  >
                    {isGettingLocation ? "Obteniendo..." : "Usar ubicación actual"}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Home Service Option */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Home className="w-5 h-5 mr-2" />
                  Servicio a Domicilio
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <Label htmlFor="servicio-domicilio" className="text-base font-medium">
                      ¿También ofreces servicio a domicilio?
                    </Label>
                    <p className="text-sm text-gray-600 mt-1">
                      Activar esta opción te permitirá atender clientes en sus hogares además de tu ubicación física
                    </p>
                  </div>
                  <Switch
                    id="servicio-domicilio"
                    checked={offreceServicioDomicilio}
                    onCheckedChange={(checked) => {
                      setOfreceServicioDomicilio(checked);
                      form.setValue("ofreceServicioDomicilio", checked);
                    }}
                  />
                </div>

                {offreceServicioDomicilio && (
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg space-y-3">
                    <div className="flex items-center text-green-800">
                      <Check className="w-4 h-4 mr-2" />
                      <span className="font-medium">Servicio a domicilio activado</span>
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="radioCobertura"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Radio de cobertura (km)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              max="50"
                              placeholder="5"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 5)}
                            />
                          </FormControl>
                          <FormMessage />
                          <p className="text-sm text-green-700">
                            Distancia máxima que viajarás para atender clientes a domicilio
                          </p>
                        </FormItem>
                      )}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Summary */}
            <Card className="border-primary">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-2">Resumen de tu servicio:</h3>
                <div className="flex items-center space-x-2 text-sm">
                  <Check className="w-4 h-4 text-green-600" />
                  <span>Ubicación física</span>
                </div>
                {offreceServicioDomicilio && (
                  <div className="flex items-center space-x-2 text-sm mt-1">
                    <Plus className="w-4 h-4 text-blue-600" />
                    <span>Servicio a domicilio (radio: {form.watch("radioCobertura") || 5} km)</span>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex space-x-4">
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
                className="flex-1"
                disabled={businessSetupMutation.isPending}
              >
                {businessSetupMutation.isPending ? "Configurando..." : "Configurar Negocio"}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}