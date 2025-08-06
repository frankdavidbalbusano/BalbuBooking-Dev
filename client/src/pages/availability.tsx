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
    <div className="pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button 
              onClick={() => setLocation("/profile")}
              className="mr-4 text-blue-500"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="font-semibold text-lg text-gray-900">Disponibilidad</h1>
          </div>
          <button className="p-2 text-gray-400">
            <Calendar className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        
        {/* Auto Confirm Bookings Setting */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-lg text-gray-900 mb-1">
                  Confirmación Automática
                </h3>
                <p className="text-sm text-gray-600">
                  Las citas se confirman automáticamente cuando hay disponibilidad
                </p>
              </div>
              <Switch
                checked={autoConfirmBookings}
                onCheckedChange={handleToggleAutoConfirm}
                disabled={updateSettingsMutation.isPending}
              />
            </div>
          </CardContent>
        </Card>

        {/* Header Info */}
        <div className="text-center">
          <Calendar className="w-12 h-12 text-blue-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Configura tu Horario</h2>
          <p className="text-gray-600">
            Elige los días y horarios cuando estés disponible para citas
          </p>
        </div>

        {/* Schedule Options */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Horarios Comunes</h3>
            <Button variant="outline" size="sm" className="text-blue-500 border-blue-500">
              Personalizar
            </Button>
          </div>

          <div className="space-y-3">
            {schedules.map((schedule) => {
              const Icon = schedule.icon;
              const isSelected = selectedSchedule === schedule.id;
              
              return (
                <Card
                  key={schedule.id}
                  className={`cursor-pointer transition-colors ${
                    isSelected 
                      ? "border-blue-500 bg-blue-50" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                  onClick={() => setSelectedSchedule(schedule.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-4">
                      <div className={`p-3 rounded-full ${
                        isSelected ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600"
                      }`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{schedule.name}</h4>
                        <p className="text-sm text-gray-600 font-medium">{schedule.timeRange}</p>
                        {schedule.description && (
                          <p className="text-xs text-gray-500 mt-1">{schedule.description}</p>
                        )}
                      </div>
                      {isSelected && (
                        <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center">
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Additional Options */}
        <div className="space-y-4">
          <Card className="border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Días de la semana</h4>
                  <p className="text-sm text-gray-600">Lunes a Viernes</p>
                </div>
                <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-gray-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Descansos automáticos</h4>
                  <p className="text-sm text-gray-600">30 min entre citas</p>
                </div>
                <div className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Save Button */}
        <div className="pt-4">
          <Button
            onClick={handleSave}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 text-lg font-medium"
          >
            Guardar Configuración
          </Button>
        </div>

        {/* Note */}
        <div className="text-center">
          <p className="text-sm text-gray-500">
            Los clientes verán estos horarios al reservar contigo
          </p>
        </div>
      </div>
    </div>
  );
}