import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  User, 
  Phone, 
  Check,
  X,
  MessageCircle
} from "lucide-react";
import { useLocation } from "wouter";
import { format } from "date-fns";

interface Appointment {
  id: string;
  fecha: string;
  estado: "pendiente" | "confirmada" | "próxima" | "completada" | "cancelada";
  notes?: string;
  totalPrice: number;
  clienteId: string;
  barberId: string;
  serviceId: string;
  creadoEn: string;
  // Service info
  serviceName: string;
  serviceDuration: number;
  servicePrice: number;
  // Client info
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  // Barber info
  barberName: string;
  barberPhone?: string;
  // Business info
  businessName?: string;
  businessAddress?: string;
}

export default function Appointments() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch appointments data based on user role
  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const sessionId = localStorage.getItem('sessionId');
        
        if (!sessionId) {
          setLoading(false);
          return;
        }
        
        let endpoint = '/api/appointments';
        
        // If user is a barber, get their specific appointments
        if (user?.rol === 'barbero' || user?.rol === 'duenno') {
          endpoint = `/api/appointments/barber/${user.id}`;
        }
        
        const response = await fetch(endpoint, {
          headers: {
            'X-Session-Id': sessionId
          }
        });
        
        if (response.ok) {
          const data = await response.json();
          setAppointments(data);
        }
      } catch (error) {
        console.error('Error fetching appointments:', error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchAppointments();
    }
  }, [user]);

  // No mock data - using real appointment data only

  const getFilteredAppointments = (filter: string) => {
    const today = new Date();
    const allAppointments = appointments || [];
    const appointmentDate = (appointment: Appointment) => new Date(appointment.fecha);
    
    switch (filter) {
      case "upcoming":
        return allAppointments.filter(apt => 
          (apt.estado === "pendiente" || apt.estado === "confirmada" || apt.estado === "próxima") && 
          appointmentDate(apt) >= today
        );
      case "pending":
        return allAppointments.filter(apt => apt.estado === "pendiente");
      case "completed":
        return allAppointments.filter(apt => apt.estado === "completada");
      case "cancelled":
        return allAppointments.filter(apt => apt.estado === "cancelada");
      default:
        return allAppointments;
    }
  };

  const handleConfirmAppointment = async (appointmentId: string) => {
    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await fetch(`/api/appointments/${appointmentId}/confirm`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Id': sessionId || ''
        },
      });

      if (response.ok) {
        // Update local state optimistically
        setAppointments(prev => prev.map(apt => 
          apt.id === appointmentId ? { ...apt, estado: "confirmada" } : apt
        ));
        
        // Show success message
        alert("¡Cita confirmada exitosamente!");
      } else {
        console.error("Failed to confirm appointment");
        alert("Error al confirmar la cita");
      }
    } catch (error) {
      console.error("Error confirming appointment:", error);
      alert("Error al confirmar la cita");
    }
  };

  const handleCancelAppointment = async (appointmentId: string) => {
    const confirmed = window.confirm("¿Estás seguro de que deseas cancelar esta cita?");
    
    if (!confirmed) {
      return;
    }

    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await fetch(`/api/appointments/${appointmentId}/cancel`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Id': sessionId || ''
        },
      });

      if (response.ok) {
        // Update local state optimistically
        setAppointments(prev => prev.map(apt => 
          apt.id === appointmentId ? { ...apt, estado: "cancelada" } : apt
        ));
        
        // Show success message
        alert("Cita cancelada exitosamente");
      } else {
        console.error("Failed to cancel appointment");
        alert("Error al cancelar la cita");
      }
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      alert("Error al cancelar la cita");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmada":
        return "bg-green-100 text-green-800";
      case "próxima":
        return "bg-blue-100 text-blue-800";
      case "pendiente":
        return "bg-yellow-100 text-yellow-800";
      case "completada":
        return "bg-gray-100 text-gray-800";
      case "cancelada":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "confirmada":
        return "Confirmada";
      case "próxima":
        return "Próxima";
      case "pendiente":
        return "Pendiente";
      case "completada":
        return "Completada";
      case "cancelada":
        return "Cancelada";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-md mx-auto px-4 py-4">
            <h1 className="font-semibold text-lg text-center text-gray-900">
              {user?.rol === "cliente" ? "Mis Citas" : "Gestionar Citas"}
            </h1>
          </div>
        </div>
        <div className="max-w-md mx-auto px-4 py-8 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
          <p className="text-gray-500 mt-2">Cargando citas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="font-semibold text-lg text-gray-900">
              {user?.rol === "cliente" ? "Mis Citas" : "Gestionar Citas"}
            </h1>
            {user?.rol === "cliente" && (
              <Button 
                onClick={() => setLocation("/search")}
                className="bg-primary text-white"
              >
                Nueva Cita
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="upcoming">Próximas</TabsTrigger>
            <TabsTrigger value="pending">Pendientes</TabsTrigger>
            <TabsTrigger value="completed">Completadas</TabsTrigger>
            <TabsTrigger value="cancelled">Canceladas</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            <div className="space-y-4">
              {getFilteredAppointments(activeTab).length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No hay citas {activeTab === "upcoming" ? "próximas" : getStatusText(activeTab).toLowerCase()}
                    </h3>
                    <p className="text-gray-600">
                      {user?.rol === "cliente" 
                        ? "Busca barberos para agendar tu primera cita"
                        : "Las citas aparecerán aquí cuando los clientes las reserven"
                      }
                    </p>
                  </CardContent>
                </Card>
              ) : (
                getFilteredAppointments(activeTab).map((appointment) => (
                  <Card key={appointment.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                            <User className="w-6 h-6 text-gray-400" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900">
                              {user?.rol === "cliente" ? appointment.barberName : appointment.clientName}
                            </h3>
                            <p className="text-sm text-gray-600">{appointment.serviceName}</p>
                            {user?.rol === "cliente" && (
                              <p className="text-xs text-gray-500">{appointment.businessName}</p>
                            )}
                          </div>
                        </div>
                        <Badge className={getStatusColor(appointment.estado)}>
                          {getStatusText(appointment.estado)}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          {new Date(appointment.fecha).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="w-4 h-4 mr-2" />
                          {format(new Date(appointment.fecha), 'HH:mm')} ({appointment.serviceDuration} min)
                        </div>
                        {user?.rol === "cliente" && appointment.businessAddress && (
                          <div className="flex items-center text-sm text-gray-600 col-span-2">
                            <MapPin className="w-4 h-4 mr-2" />
                            {appointment.businessAddress}
                          </div>
                        )}
                        {user?.rol !== "cliente" && appointment.clientPhone && (
                          <div className="flex items-center text-sm text-gray-600">
                            <Phone className="w-4 h-4 mr-2" />
                            {appointment.clientPhone}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-lg font-semibold text-gray-900">
                          S/ {appointment.totalPrice}
                        </div>
                        
                        <div className="flex space-x-2">
                          {appointment.estado === "pendiente" && user?.rol !== "cliente" && (
                            <>
                              <Button
                                onClick={() => handleConfirmAppointment(appointment.id)}
                                size="sm"
                                className="bg-green-500 hover:bg-green-600 text-white"
                              >
                                <Check className="w-4 h-4 mr-1" />
                                Confirmar
                              </Button>
                              <Button
                                onClick={() => handleCancelAppointment(appointment.id)}
                                size="sm"
                                variant="outline"
                                className="text-red-600 border-red-600 hover:bg-red-50"
                              >
                                <X className="w-4 h-4 mr-1" />
                                Cancelar
                              </Button>
                            </>
                          )}
                          
                          {(appointment.estado === "confirmada" || appointment.estado === "próxima" || appointment.estado === "completada") && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-blue-600 border-blue-600 hover:bg-blue-50"
                            >
                              <MessageCircle className="w-4 h-4 mr-1" />
                              Contactar
                            </Button>
                          )}
                        </div>
                      </div>

                      {appointment.notes && (
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-700">
                            <strong>Notas:</strong> {appointment.notes}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}