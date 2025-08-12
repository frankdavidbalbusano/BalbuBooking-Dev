import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Calendar, Sun, Coffee, Moon, Zap, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Schedule {
  id: string;
  name: string;
  timeRange: string;
  icon: any;
  description?: string;
}

export default function Availability() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSchedule, setSelectedSchedule] = useState<string>("estandar"); // Default to "Estándar"
  const [autoConfirmBookings, setAutoConfirmBookings] = useState<boolean>(false);

  // Get current user settings
  const { data: userSettings, isLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: !!user?.id,
  });

  // Update the auto confirm state when user data loads
  useEffect(() => {
    if (userSettings && 'autoConfirmBookings' in userSettings) {
      setAutoConfirmBookings(userSettings.autoConfirmBookings as boolean);
    }
  }, [userSettings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (settings: { autoConfirmBookings: boolean; scheduleType?: string }) => {
      return await apiRequest("PATCH", "/api/users/settings", settings);
    },
    onSuccess: () => {
      toast({
        title: "Configuración guardada",
        description: "Tus ajustes de disponibilidad han sido actualizados",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
    onError: (error) => {
      console.error("Error updating settings:", error);
      toast({
        title: "Error",
        description: "No se pudo guardar la configuración. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const schedules: Schedule[] = [
    {
      id: "mananero",
      name: "Mañanero",
      timeRange: "6:00 AM - 2:00 PM",
      icon: Sun,
      description: "Horario matutino para empezar temprano el día"
    },
    {
      id: "estandar",
      name: "Estándar", 
      timeRange: "9:00 AM - 6:00 PM",
      icon: Coffee,
      description: "Horario de trabajo tradicional y más común"
    },
    {
      id: "vespertino",
      name: "Vespertino",
      timeRange: "12:00 PM - 9:00 PM", 
      icon: Moon,
      description: "Horario de tarde para atender después del trabajo"
    },
    {
      id: "fines_semana",
      name: "Solo Fines de Semana",
      timeRange: "10:00 AM - 8:00 PM",
      icon: Zap,
      description: "Disponible únicamente sábados y domingos"
    }
  ];

  const handleSave = () => {
    updateSettingsMutation.mutate({
      autoConfirmBookings,
      scheduleType: selectedSchedule
    });
  };

  const handleToggleAutoConfirm = (checked: boolean) => {
    setAutoConfirmBookings(checked);
    // Save immediately when toggled
    updateSettingsMutation.mutate({
      autoConfirmBookings: checked,
      scheduleType: selectedSchedule
    });
  };

  return (
    <div className="min-h-screen premium-gradient pb-20">
      {/* Header */}
      <div className="glass-card px-6 py-4 mb-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button 
              onClick={() => setLocation("/profile")}
              className="mr-4 app-text-primary hover:bg-white/10 rounded-full p-1 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-lg app-text-primary">Disponibilidad</h1>
          </div>
          <button className="p-2 app-text-secondary hover:bg-white/10 rounded-full transition-colors">
            <Calendar className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        
        {/* Auto Confirm Bookings Setting */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg app-text-primary mb-1">
                Confirmación Automática
              </h3>
              <p className="text-sm app-text-secondary">
                Las citas se confirman automáticamente cuando hay disponibilidad
              </p>
            </div>
            <Switch
              checked={autoConfirmBookings}
              onCheckedChange={handleToggleAutoConfirm}
              disabled={updateSettingsMutation.isPending}
            />
          </div>
        </div>

        {/* Header Info */}
        <div className="text-center">
          <Calendar className="w-12 h-12 app-text-primary mx-auto mb-4" />
          <h2 className="text-xl font-semibold app-text-primary mb-2">Configura tu Horario</h2>
          <p className="app-text-secondary">
            Elige los días y horarios cuando estés disponible para citas
          </p>
        </div>

        {/* Schedule Options */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold app-text-primary">Horarios Comunes</h3>
            <Button variant="outline" size="sm" className="app-text-primary border-white/20 hover:bg-white/10">
              Personalizar
            </Button>
          </div>

          <div className="space-y-3">
            {schedules.map((schedule) => {
              const Icon = schedule.icon;
              const isSelected = selectedSchedule === schedule.id;
              
              return (
                <div
                  key={schedule.id}
                  className={`cursor-pointer transition-colors glass-card p-4 ${
                    isSelected 
                      ? "border-red-500/50 bg-red-500/10" 
                      : "hover:bg-white/10"
                  }`}
                  onClick={() => setSelectedSchedule(schedule.id)}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-full ${
                      isSelected ? "bg-red-600 text-white" : "bg-white/10 app-text-secondary"
                    }`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold app-text-primary">{schedule.name}</h4>
                      <p className="text-sm app-text-secondary font-medium">{schedule.timeRange}</p>
                      {schedule.description && (
                        <p className="text-xs app-text-secondary mt-1 opacity-80">{schedule.description}</p>
                      )}
                    </div>
                    {isSelected && (
                      <div className="w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center">
                        <Check className="w-3 h-3" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Additional Options */}
        <div className="space-y-4">
          <div className="glass-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium app-text-primary">Días de la semana</h4>
                <p className="text-sm app-text-secondary">Lunes a Viernes</p>
              </div>
              <div className="w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center">
                <Check className="w-3 h-3" />
              </div>
            </div>
          </div>

          <div className="glass-card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium app-text-primary">Descansos automáticos</h4>
                <p className="text-sm app-text-secondary">30 min entre citas</p>
              </div>
              <div className="w-5 h-5 bg-red-600 text-white rounded-full flex items-center justify-center">
                <Check className="w-3 h-3" />
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4">
          <Button
            onClick={handleSave}
            className="w-full bg-red-600 hover:bg-red-700 text-white py-3 text-lg font-medium"
            disabled={updateSettingsMutation.isPending}
          >
            {updateSettingsMutation.isPending ? "Guardando..." : "Guardar Configuración"}
          </Button>
        </div>

        {/* Note */}
        <div className="text-center">
          <p className="text-sm app-text-secondary opacity-80">
            Los clientes verán estos horarios al reservar contigo
          </p>
        </div>
      </div>
    </div>
  );
}