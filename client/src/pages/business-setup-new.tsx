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
import { Building2, Home, MapPin, Plus, Check, LogOut } from "lucide-react";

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
  const { user, logout } = useAuth();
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

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  if (!user || (user.rol !== "barbero" && user.rol !== "duenno")) {
    return (
      <div className="min-h-screen flex items-center justify-center premium-gradient">
        <div className="glass-card-premium w-full max-w-md p-6 text-center">
          <h2 className="text-xl font-semibold mb-2 text-white">Access Restricted</h2>
          <p className="text-gray-300">
            Only barbers and shop owners can set up a business.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen premium-gradient">
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 px-6 py-4">
        <div className="max-w-2xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-xl font-semibold text-white">Set Up My Business</h1>
            <p className="text-gray-300 mt-1">
              {user.rol === "barbero" 
                ? "Configure your barbershop information" 
                : "Configure your business information"
              }
            </p>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="text-gray-300 hover:text-red-400 hover:bg-red-500/10 glass-button-premium"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Cerrar sesión
          </Button>
        </div>
      </div>
      <div className="max-w-2xl mx-auto p-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Business Information */}
            <div className="glass-card-premium">
              <div className="p-6">
                <h3 className="flex items-center text-lg font-semibold text-white mb-4">
                  <Building2 className="w-5 h-5 mr-2 text-white/80" />
                  Business Information
                </h3>
                <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="nombre"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Business Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: The Classic Barbershop" 
                          className="glass-input-premium"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage className="text-red-300" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="descripcion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your business, special services, years of experience..."
                          className="glass-input-premium resize-none"
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-300" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Business Phone (Optional)</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: +1 305 123 4567"
                          type="tel"
                          className="glass-input-premium"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-300" />
                      <p className="text-sm text-gray-400">
                        Business-specific phone (different from personal)
                      </p>
                    </FormItem>
                  )}
                />
                </div>
              </div>
            </div>

            {/* Physical Location - Always Required */}
            <div className="glass-card-premium">
              <div className="p-6">
                <h3 className="flex items-center text-lg font-semibold text-white mb-4">
                  <MapPin className="w-5 h-5 mr-2 text-white/80" />
                  Physical Location
                </h3>
                <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="direccion"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-white">Complete Address *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Ex: 8th Street #123, Miami, FL 33101"
                          className="glass-input-premium"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage className="text-red-300" />
                    </FormItem>
                  )}
                />

                <div className="flex items-center justify-between p-4 backdrop-blur-sm border border-blue-400/30 rounded-lg bg-[#3b82f60a]">
                  <div>
                    <p className="font-medium text-blue-200">Get automatic location</p>
                    <p className="text-sm text-blue-300">Use your current location for better accuracy</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={getCurrentLocation}
                    disabled={isGettingLocation}
                    className="bg-blue-500/20 border-blue-400/30 text-blue-200 hover:bg-blue-500/30"
                  >
                    {isGettingLocation ? "Getting..." : "Use current location"}
                  </Button>
                </div>
                </div>
              </div>
            </div>

            {/* Home Service Option */}
            <div className="glass-card-premium">
              <div className="p-6">
                <h3 className="flex items-center text-lg font-semibold text-white mb-4">
                  <Home className="w-5 h-5 mr-2 text-white/80" />
                  Home Service
                </h3>
                <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-white/20 rounded-lg bg-[#3b82f617]">
                  <div className="flex-1">
                    <Label htmlFor="servicio-domicilio" className="text-base font-medium text-white">
                      Do you also offer home service?
                    </Label>
                    <p className="text-sm text-gray-300 mt-1">
                      Enable this option to serve clients in their homes in addition to your physical location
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
                  <div className="p-4 bg-green-500/20 border border-green-400/30 rounded-lg space-y-3 backdrop-blur-sm">
                    <div className="flex items-center text-green-200">
                      <Check className="w-4 h-4 mr-2" />
                      <span className="font-medium">Home service activated</span>
                    </div>
                    
                    <FormField
                      control={form.control}
                      name="radioCobertura"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-white">Coverage radius (km)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="1"
                              max="50"
                              placeholder="5"
                              className="glass-input-premium"
                              {...field}
                              onChange={(e) => field.onChange(parseInt(e.target.value) || 5)}
                            />
                          </FormControl>
                          <FormMessage className="text-red-300" />
                          <p className="text-sm text-green-300">
                            Maximum distance you'll travel to serve home clients
                          </p>
                        </FormItem>
                      )}
                    />
                  </div>
                )}
                </div>
              </div>
            </div>



            <div className="mt-8">
              <Button
                type="submit"
                variant="outline"
                className="w-full py-4 bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm rounded-xl font-medium text-lg transition-all"
                disabled={businessSetupMutation.isPending}
              >
                {businessSetupMutation.isPending ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Setting Up Business...
                  </>
                ) : (
                  "✅ Set Up My Business"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}