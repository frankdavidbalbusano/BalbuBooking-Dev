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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Building2, Home, MapPin, LogOut } from "lucide-react";

const businessSetupSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  descripcion: z.string().optional(),
  phone: z.string().min(10, "El teléfono debe tener al menos 10 dígitos"),
  tipoServicio: z.enum(["fisico", "domicilio"]),
  direccion: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  radioCobertura: z.number().min(1).max(50).optional(),
});

type BusinessSetupForm = z.infer<typeof businessSetupSchema>;

export default function BusinessSetup() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, logout } = useAuth();
  const queryClient = useQueryClient();
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  const form = useForm<BusinessSetupForm>({
    resolver: zodResolver(businessSetupSchema),
    defaultValues: {
      nombre: "",
      descripcion: "",
      phone: "",
      tipoServicio: "fisico",
      direccion: "",
      radioCobertura: 5,
    },
  });

  const tipoServicio = form.watch("tipoServicio");

  const businessSetupMutation = useMutation({
    mutationFn: async (data: BusinessSetupForm) => {
      const response = await apiRequest("POST", "/api/businesses", data);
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

  const getLocation = async () => {
    setIsGettingLocation(true);
    try {
      if (!navigator.geolocation) {
        throw new Error("Geolocalización no disponible");
      }

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000,
        });
      });

      form.setValue("latitude", position.coords.latitude);
      form.setValue("longitude", position.coords.longitude);
      
      toast({
        title: "Ubicación obtenida",
        description: "Se ha configurado tu ubicación actual.",
      });
    } catch (error) {
      toast({
        title: "Error de ubicación",
        description: "No se pudo obtener tu ubicación. Ingresa la dirección manualmente.",
        variant: "destructive",
      });
    } finally {
      setIsGettingLocation(false);
    }
  };

  const onSubmit = (data: BusinessSetupForm) => {
    if (data.tipoServicio === "fisico" && !data.direccion) {
      toast({
        title: "Dirección requerida",
        description: "Para barberías físicas, la dirección es obligatoria.",
        variant: "destructive",
      });
      return;
    }

    if (data.tipoServicio === "domicilio" && (!data.latitude || !data.longitude)) {
      toast({
        title: "Ubicación requerida",
        description: "Para servicios a domicilio, necesitas configurar tu ubicación.",
        variant: "destructive",
      });
      return;
    }

    businessSetupMutation.mutate(data);
  };

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  if (!user) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-md mx-auto p-4">
        {/* Logout button at the top */}
        <div className="mb-4 flex justify-end">
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="text-gray-600 hover:text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar sesión
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-center">
              Configuración de Negocio
            </CardTitle>
            <p className="text-sm text-gray-600 text-center">
              Para completar tu registro como {user.rol === "barbero" ? "barbero" : "dueño de barbería"}, 
              necesitas configurar tu negocio o servicios.
            </p>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre del negocio</FormLabel>
                      <FormControl>
                        <Input placeholder="Barbería Los Hermanos" {...field} />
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
                      <FormLabel>Descripción (opcional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe tu negocio o servicios..."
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
                      <FormLabel>Teléfono del negocio</FormLabel>
                      <FormControl>
                        <Input placeholder="+1 234 567 8900" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Service Type Toggle */}
                <div className="space-y-4">
                  <Label>Tipo de servicio</Label>
                  <FormField
                    control={form.control}
                    name="tipoServicio"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <Building2 className={`h-5 w-5 ${field.value === 'fisico' ? 'text-blue-600' : 'text-gray-400'}`} />
                              <Label className="text-sm font-medium">
                                {field.value === 'fisico' ? 'Barbería Física' : 'Servicios a Domicilio'}
                              </Label>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className={`text-sm ${field.value === 'fisico' ? 'font-medium text-blue-600' : 'text-gray-500'}`}>
                                Físico
                              </span>
                              <Switch
                                checked={field.value === 'domicilio'}
                                onCheckedChange={(checked) => field.onChange(checked ? 'domicilio' : 'fisico')}
                              />
                              <span className={`text-sm ${field.value === 'domicilio' ? 'font-medium text-blue-600' : 'text-gray-500'}`}>
                                Domicilio
                              </span>
                              <Home className={`h-5 w-5 ${field.value === 'domicilio' ? 'text-blue-600' : 'text-gray-400'}`} />
                            </div>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Conditional fields based on service type */}
                {tipoServicio === "fisico" && (
                  <FormField
                    control={form.control}
                    name="direccion"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dirección de la barbería</FormLabel>
                        <FormControl>
                          <Input placeholder="Calle 123, Ciudad, País" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {tipoServicio === "domicilio" && (
                  <>
                    <div className="space-y-4">
                      <Label>Ubicación para servicios a domicilio</Label>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={getLocation}
                        disabled={isGettingLocation}
                        className="w-full"
                      >
                        <MapPin className="h-4 w-4 mr-2" />
                        {isGettingLocation ? "Obteniendo ubicación..." : "Usar mi ubicación actual"}
                      </Button>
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
                        </FormItem>
                      )}
                    />
                  </>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={businessSetupMutation.isPending}
                >
                  {businessSetupMutation.isPending
                    ? "Configurando..."
                    : "Completar configuración"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}