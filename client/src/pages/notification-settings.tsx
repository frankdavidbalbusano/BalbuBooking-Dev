import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Bell, Calendar, Users, Heart, MessageCircle, Smartphone, MessageSquare, Mail, Moon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface NotificationPreferences {
  id: string;
  userId: string;
  appointmentCreated: boolean;
  appointmentConfirmed: boolean;
  appointmentCancelled: boolean;
  appointmentRejected: boolean;
  appointmentReminder: boolean;
  newFollower: boolean;
  newLike: boolean;
  newComment: boolean;
  enablePushNotifications: boolean;
  enableSmsNotifications: boolean;
  enableEmailNotifications: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  enableQuietHours: boolean;
}

export default function NotificationSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [pushSupported, setPushSupported] = useState(false);
  const [pushSubscribed, setPushSubscribed] = useState(false);

  // Check if push notifications are supported
  useEffect(() => {
    const checkPushSupport = async () => {
      if ('serviceWorker' in navigator && 'PushManager' in window) {
        setPushSupported(true);
        
        // Check if already subscribed
        try {
          const registration = await navigator.serviceWorker.ready;
          const subscription = await registration.pushManager.getSubscription();
          setPushSubscribed(!!subscription);
        } catch (error) {
          console.error('Error checking push subscription:', error);
        }
      }
    };

    checkPushSupport();
  }, []);

  const { data: preferences, isLoading } = useQuery({
    queryKey: ['/api/notifications/preferences'],
    queryFn: async () => {
      const response = await fetch('/api/notifications/preferences', {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch preferences');
      return response.json();
    }
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (updatedPrefs: Partial<NotificationPreferences>) => {
      const response = await fetch('/api/notifications/preferences', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(updatedPrefs)
      });
      if (!response.ok) throw new Error('Failed to update preferences');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications/preferences'] });
      toast({
        title: "Configuración Actualizada",
        description: "Tus preferencias de notificaciones han sido guardadas.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo actualizar la configuración.",
        variant: "destructive"
      });
    }
  });

  const subscribePushMutation = useMutation({
    mutationFn: async () => {
      if (!pushSupported) throw new Error('Push notifications not supported');
      
      const registration = await navigator.serviceWorker.ready;
      
      // Get VAPID public key from server
      const vapidResponse = await fetch('/api/push-notifications/vapid-key', {
        credentials: 'include'
      });
      const { publicKey } = await vapidResponse.json();
      
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: publicKey
      });

      // Send subscription to server
      const response = await fetch('/api/push-notifications/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          endpoint: subscription.endpoint,
          keys: subscription.toJSON().keys
        })
      });
      if (!response.ok) throw new Error('Failed to subscribe to push notifications');
      return response.json();
    },
    onSuccess: () => {
      setPushSubscribed(true);
      toast({
        title: "Notificaciones Push Activadas",
        description: "Ahora recibirás notificaciones push en tu dispositivo.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo activar las notificaciones push.",
        variant: "destructive"
      });
    }
  });

  const unsubscribePushMutation = useMutation({
    mutationFn: async () => {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      
      if (subscription) {
        await subscription.unsubscribe();
        
        // Remove from server
        const response = await fetch('/api/push-notifications/unsubscribe', {
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            endpoint: subscription.endpoint
          })
        });
        if (!response.ok) throw new Error('Failed to unsubscribe from push notifications');
        return response.json();
      }
    },
    onSuccess: () => {
      setPushSubscribed(false);
      toast({
        title: "Notificaciones Push Desactivadas",
        description: "Ya no recibirás notificaciones push.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo desactivar las notificaciones push.",
        variant: "destructive"
      });
    }
  });

  const handlePreferenceChange = (key: keyof NotificationPreferences, value: boolean | string) => {
    const updatedPrefs = { ...preferences, [key]: value };
    updatePreferencesMutation.mutate(updatedPrefs);
  };

  const handlePushToggle = () => {
    if (pushSubscribed) {
      unsubscribePushMutation.mutate();
    } else {
      subscribePushMutation.mutate();
    }
  };

  if (isLoading || !preferences) {
    return (
      <div className="min-h-screen app-bg flex items-center justify-center">
        <div className="text-center">
          <Bell className="w-8 h-8 app-text-muted mx-auto mb-2 animate-pulse" />
          <p className="app-text-secondary">Cargando configuración...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen app-bg">
      <div className="max-w-2xl mx-auto p-4">
        <div className="mb-6">
          <h1 className="text-2xl font-bold app-text-primary mb-2">Configuración de Notificaciones</h1>
          <p className="app-text-secondary">Personaliza qué notificaciones quieres recibir y cómo.</p>
        </div>

        <div className="space-y-6">
          {/* Delivery Methods */}
          <Card className="app-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 app-text-primary">
                <Smartphone className="w-5 h-5" />
                Métodos de Entrega
              </CardTitle>
              <CardDescription className="app-text-secondary">
                Elige cómo quieres recibir las notificaciones
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 app-text-muted" />
                  <div>
                    <Label className="app-text-primary">Notificaciones Push</Label>
                    <p className="text-sm app-text-secondary">
                      {pushSupported ? "Notificaciones instantáneas en tu dispositivo" : "No compatible con este navegador"}
                    </p>
                  </div>
                </div>
                <Button
                  onClick={handlePushToggle}
                  disabled={!pushSupported || subscribePushMutation.isPending || unsubscribePushMutation.isPending}
                  variant={pushSubscribed ? "outline" : "default"}
                  size="sm"
                >
                  {subscribePushMutation.isPending || unsubscribePushMutation.isPending 
                    ? "Procesando..." 
                    : pushSubscribed ? "Desactivar" : "Activar"
                  }
                </Button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-5 h-5 app-text-muted" />
                  <Label className="app-text-primary">SMS</Label>
                </div>
                <Switch
                  checked={preferences.enableSmsNotifications}
                  onCheckedChange={(checked) => handlePreferenceChange('enableSmsNotifications', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 app-text-muted" />
                  <Label className="app-text-primary">Email</Label>
                </div>
                <Switch
                  checked={preferences.enableEmailNotifications}
                  onCheckedChange={(checked) => handlePreferenceChange('enableEmailNotifications', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Appointment Notifications */}
          <Card className="app-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 app-text-primary">
                <Calendar className="w-5 h-5" />
                Notificaciones de Citas
              </CardTitle>
              <CardDescription className="app-text-secondary">
                Mantente informado sobre el estado de tus citas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="app-text-primary">Nueva cita creada</Label>
                <Switch
                  checked={preferences.appointmentCreated}
                  onCheckedChange={(checked) => handlePreferenceChange('appointmentCreated', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="app-text-primary">Cita confirmada</Label>
                <Switch
                  checked={preferences.appointmentConfirmed}
                  onCheckedChange={(checked) => handlePreferenceChange('appointmentConfirmed', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="app-text-primary">Cita cancelada</Label>
                <Switch
                  checked={preferences.appointmentCancelled}
                  onCheckedChange={(checked) => handlePreferenceChange('appointmentCancelled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="app-text-primary">Cita rechazada</Label>
                <Switch
                  checked={preferences.appointmentRejected}
                  onCheckedChange={(checked) => handlePreferenceChange('appointmentRejected', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label className="app-text-primary">Recordatorio de cita</Label>
                <Switch
                  checked={preferences.appointmentReminder}
                  onCheckedChange={(checked) => handlePreferenceChange('appointmentReminder', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Notifications */}
          <Card className="app-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 app-text-primary">
                <Users className="w-5 h-5" />
                Notificaciones Sociales
              </CardTitle>
              <CardDescription className="app-text-secondary">
                Interacciones y actividad en tu perfil
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Users className="w-4 h-4 app-text-muted" />
                  <Label className="app-text-primary">Nuevos seguidores</Label>
                </div>
                <Switch
                  checked={preferences.newFollower}
                  onCheckedChange={(checked) => handlePreferenceChange('newFollower', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Heart className="w-4 h-4 app-text-muted" />
                  <Label className="app-text-primary">Me gusta en publicaciones</Label>
                </div>
                <Switch
                  checked={preferences.newLike}
                  onCheckedChange={(checked) => handlePreferenceChange('newLike', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-4 h-4 app-text-muted" />
                  <Label className="app-text-primary">Comentarios</Label>
                </div>
                <Switch
                  checked={preferences.newComment}
                  onCheckedChange={(checked) => handlePreferenceChange('newComment', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Quiet Hours */}
          <Card className="app-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 app-text-primary">
                <Moon className="w-5 h-5" />
                Horario de Silencio
              </CardTitle>
              <CardDescription className="app-text-secondary">
                Define un horario en el que no quieres recibir notificaciones
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="app-text-primary">Activar horario de silencio</Label>
                <Switch
                  checked={preferences.enableQuietHours}
                  onCheckedChange={(checked) => handlePreferenceChange('enableQuietHours', checked)}
                />
              </div>

              {preferences.enableQuietHours && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm app-text-secondary mb-2 block">Desde</Label>
                    <input
                      type="time"
                      value={preferences.quietHoursStart}
                      onChange={(e) => handlePreferenceChange('quietHoursStart', e.target.value)}
                      className="w-full p-2 border rounded-md app-bg app-text-primary border-gray-300 dark:border-gray-600"
                    />
                  </div>
                  <div>
                    <Label className="text-sm app-text-secondary mb-2 block">Hasta</Label>
                    <input
                      type="time"
                      value={preferences.quietHoursEnd}
                      onChange={(e) => handlePreferenceChange('quietHoursEnd', e.target.value)}
                      className="w-full p-2 border rounded-md app-bg app-text-primary border-gray-300 dark:border-gray-600"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}