import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useWebSocket } from "@/hooks/useWebSocket";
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
  MessageCircle,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useLocation } from "wouter";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addMonths, subMonths, isBefore, isAfter } from "date-fns";
import { es } from "date-fns/locale";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";
import CalendarTimeline from "@/components/calendar-timeline";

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
  // Client info (when user is barber)
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string;
  // Barber info (when user is client)
  barberName?: string;
  barberPhone?: string;
  // Business info
  businessName?: string;
  businessAddress?: string;
  // User role in this appointment
  userRole?: 'client' | 'barber';
}

export default function Appointments() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState("calendar");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pageTitle = usePageTitle();
  
  // Initialize WebSocket for real-time updates
  const { isConnected } = useWebSocket();
  
  // Calendar state
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());

  // Update current time every 10 seconds for better testing and every minute for production
  useEffect(() => {
    const interval = setInterval(() => {
      const newTime = new Date();
      setCurrentTime(newTime);
    }, 10000); // Update every 10 seconds for testing

    return () => clearInterval(interval);
  }, []);

  // Auto-scroll to current time when viewing today's appointments
  useEffect(() => {
    const scrollToCurrentTime = () => {
      const today = new Date();
      if (!isSameDay(selectedDate, today)) return;
      
      const currentHour = today.getHours();
      const currentMinute = today.getMinutes();
      const currentTimeSlot = `${currentHour.toString().padStart(2, '0')}:${currentMinute < 30 ? '00' : '30'}`;
      
      // Find the time slot element and scroll to it
      setTimeout(() => {
        const timeSlotElement = document.querySelector(`[data-time-slot="${currentTimeSlot}"]`);
        if (timeSlotElement) {
          timeSlotElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }, 100);
    };

    scrollToCurrentTime();
  }, [selectedDate]);

  // Fetch appointments data based on user role
  const fetchAppointments = async () => {
    try {
      const sessionId = localStorage.getItem('sessionId');
      
      if (!sessionId) {
        setLoading(false);
        return;
      }
      
      // Always use the unified endpoint that gets ALL user appointments (client AND barber)
      let endpoint = '/api/appointments';
      
      const response = await fetch(endpoint, {
        headers: {
          'X-Session-Id': sessionId
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('🔥 APPOINTMENTS DATA RECEIVED:', data);
        console.log('🔥 FIRST APPOINTMENT userRole:', data[0]?.userRole);
        setAppointments(data);
      } else {
        console.error(`🔥 APPOINTMENTS FETCH: Response not OK: ${response.status}`);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchAppointments();
    }
  }, [user]);

  // Listen for real-time appointment updates
  useEffect(() => {
    // Set up a polling mechanism to refresh appointments every few seconds when WebSocket is connected
    let intervalId: NodeJS.Timeout;
    
    if (isConnected && user) {
      // Poll every 3 seconds when WebSocket is connected to catch real-time updates
      intervalId = setInterval(() => {
        fetchAppointments();
      }, 3000);
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, [isConnected, user]);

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

  // Get appointments for selected date
  const getAppointmentsForDate = (date: Date) => {
    if (appointments.length === 0) {
      return [];
    }
    
    const filteredAppointments = appointments.filter(appointment => {
      const appointmentDate = new Date(appointment.fecha);
      return isSameDay(appointmentDate, date);
    });
    
    // Sort appointments by time (earliest first)
    return filteredAppointments.sort((a, b) => 
      new Date(a.fecha).getTime() - new Date(b.fecha).getTime()
    );
  };

  // Get days in current month with appointment indicators
  const getDaysInMonth = () => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start, end });
    
    return days.map(day => {
      const dayAppointments = getAppointmentsForDate(day);
      const hasAppointments = dayAppointments.length > 0;
      const hasPending = dayAppointments.some(apt => apt.estado === "pendiente");
      const hasConfirmed = dayAppointments.some(apt => apt.estado === "confirmada" || apt.estado === "próxima");
      
      return {
        date: day,
        appointments: dayAppointments,
        hasAppointments,
        hasPending,
        hasConfirmed
      };
    });
  };

  // Generate all time slots for the full day (6 AM to 11 PM, every 30 minutes)
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 6; hour <= 23; hour++) {
      // Add :00 and :30 for each hour
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 23) { // Don't add :30 for 23:00 (11 PM)
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return slots;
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
        const updatedAppointment = await response.json();
        // Update local state with the actual response
        setAppointments(prev => prev.map(apt => 
          apt.id === appointmentId ? { ...apt, estado: updatedAppointment.estado } : apt
        ));
        
        // Find the appointment to get client info for chat
        const appointment = appointments.find(apt => apt.id === appointmentId);
        if (appointment) {
          // Automatically open chat with client after confirmation
          try {
            const chatResponse = await fetch('/api/chat/create-conversation', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Session-Id': sessionId || ''
              },
              body: JSON.stringify({
                otherUserId: appointment.clienteId
              })
            });

            if (chatResponse.ok) {
              // Navigate to chat page with client
              setTimeout(() => {
                setLocation(`/chat/${appointment.clienteId}`);
              }, 1500); // Short delay to let user see the success message
            }
          } catch (chatError) {
            console.error("Error opening chat:", chatError);
          }
        }
        
        // Show success message
        alert("¡Cita confirmada exitosamente! Se abrirá el chat automáticamente.");
      } else {
        console.error("Failed to confirm appointment");
        alert("Error al confirmar la cita");
      }
    } catch (error) {
      console.error("Error confirming appointment:", error);
      alert("Error al confirmar la cita");
    }
  };

  const handleRejectAppointment = async (appointmentId: string) => {
    const confirmed = window.confirm("¿Estás seguro de que deseas rechazar esta cita?");
    
    if (!confirmed) {
      return;
    }

    try {
      const sessionId = localStorage.getItem('sessionId');
      const response = await fetch(`/api/appointments/${appointmentId}/reject`, {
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
        
        // Find the appointment to get client info for chat
        const appointment = appointments.find(apt => apt.id === appointmentId);
        if (appointment) {
          // Automatically open chat with client after rejection
          try {
            const chatResponse = await fetch('/api/chat/create-conversation', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Session-Id': sessionId || ''
              },
              body: JSON.stringify({
                otherUserId: appointment.clienteId
              })
            });

            if (chatResponse.ok) {
              // Navigate to chat page with client
              setTimeout(() => {
                setLocation(`/chat/${appointment.clienteId}`);
              }, 1500); // Short delay to let user see the success message
            }
          } catch (chatError) {
            console.error("Error opening chat:", chatError);
          }
        }
        
        // Show success message
        alert("Cita rechazada. Se ha notificado al cliente y se abrirá el chat.");
      } else {
        console.error("Failed to reject appointment");
        alert("Error al rechazar la cita");
      }
    } catch (error) {
      console.error("Error rejecting appointment:", error);
      alert("Error al rechazar la cita");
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

  const handleContactUser = async (appointment: Appointment) => {
    try {
      const sessionId = localStorage.getItem('sessionId');
      
      // Determine who to contact based on user role
      const otherUserId = user?.rol === "cliente" 
        ? appointment.barberId // Client wants to contact barber - but we need barber's userId
        : appointment.clienteId; // Barber wants to contact client

      // For barber contact, we need to get the actual user ID from barber ID
      let targetUserId = otherUserId;
      if (user?.rol === "cliente") {
        // Get barber user ID from appointment's barber info
        const barberResponse = await fetch(`/api/barbers/${appointment.barberId}`, {
          headers: { 'X-Session-Id': sessionId || '' }
        });
        if (barberResponse.ok) {
          const barberData = await barberResponse.json();
          targetUserId = barberData.userId;
        }
      }

      const response = await fetch('/api/chat/create-conversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Session-Id': sessionId || ''
        },
        body: JSON.stringify({
          otherUserId: targetUserId
        })
      });

      if (response.ok) {
        const data = await response.json();
        // Navigate to chat with the user ID (not conversation ID)
        setLocation(`/chat/${targetUserId}`);
      } else {
        console.error("Failed to create conversation");
        alert("Error al iniciar conversación");
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
      alert("Error al iniciar conversación");
    }
  };

  // Function to calculate current time position in the timeline
  const getCurrentTimePosition = () => {
    const now = currentTime;
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    // If before 6 AM, don't show the dial
    if (currentHour < 6) return -100;
    // If after 11 PM, position at the end
    if (currentHour >= 23) return 2000;
    
    // Simple calculation based on hour and minute
    const totalMinutesFromStart = (currentHour - 6) * 60 + currentMinute;
    
    // Each 30-minute slot has approximately 72px height (60px + 12px spacing)
    const slotHeight = 72;
    const position = (totalMinutesFromStart / 30) * slotHeight;
    
    return Math.max(0, position);
  };

  // Function to check if an appointment is currently active (during its time slot)
  const isAppointmentActive = (appointment: any) => {
    const now = currentTime;
    const appointmentStart = new Date(appointment.fecha);
    
    // Get service duration from appointment or use default 60 minutes
    const serviceDuration = appointment.serviceDuration || 60; // minutes
    const appointmentEnd = new Date(appointmentStart.getTime() + (serviceDuration * 60 * 1000));
    
    // Check if current time is between appointment start and end
    return now >= appointmentStart && now <= appointmentEnd && 
           (appointment.estado === 'confirmada' || appointment.estado === 'próxima');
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
      <>
        <div ref={scrollContainerRef} className="min-h-screen app-background pb-20 pt-8">
          <div className="max-w-md mx-auto px-4 py-8 text-center">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
            <p className="app-text-muted mt-2">Cargando citas...</p>
          </div>
        </div>
      </>
    );
  }

  // Calendar view for barbers
  const renderCalendarView = () => {
    const today = new Date();
    const daysInMonth = getDaysInMonth();
    const timeSlots = generateTimeSlots();
    const appointmentsForSelectedDate = getAppointmentsForDate(selectedDate);
    

    return (
      <div className="space-y-4">
        {/* Calendar Header */}
        <div className="glass-card-premium mx-4 mb-6">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                className="text-white hover:bg-white/10"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-xl font-semibold text-white">
                {format(currentMonth, 'MMMM yyyy', { locale: es })}
              </h2>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                className="text-white hover:bg-white/10"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Days of week header */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
                <div key={day} className="p-2 text-center text-sm font-medium text-gray-300">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-1">
              {daysInMonth.map(({ date, hasAppointments, hasPending, hasConfirmed }) => {
                const isSelected = isSameDay(date, selectedDate);
                const isToday = isSameDay(date, today);
                const isPast = isBefore(date, today);
                
                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`p-2 text-center text-sm rounded-lg relative transition-all ${
                      isSelected
                        ? 'bg-white/30 text-white ring-2 ring-white/50'
                        : isToday
                        ? 'bg-red-600/30 text-white'
                        : isPast
                        ? 'text-gray-400 hover:bg-white/5'
                        : 'text-white hover:bg-white/10'
                    }`}
                  >
                    {format(date, 'd')}
                    {hasAppointments && (
                      <div className="flex justify-center mt-1 space-x-1">
                        {hasPending && (
                          <div className="w-1.5 h-1.5 rounded-full bg-yellow-400"></div>
                        )}
                        {hasConfirmed && (
                          <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Selected Date Timeline */}
        <div className="mx-4">
          <div className="glass-card-premium p-4 mb-4">
            <h3 className="text-lg font-semibold text-white mb-2">
              {format(selectedDate, 'EEEE, d MMMM yyyy', { locale: es })}
            </h3>
            {appointmentsForSelectedDate.length === 0 ? (
              <p className="text-gray-300 text-center py-8">
                No hay citas programadas para este día
              </p>
            ) : (
              <div className="h-96 overflow-y-auto space-y-2 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent relative">
                {/* Current Time Dial - only show on today's date */}
                {isSameDay(selectedDate, new Date()) && getCurrentTimePosition() >= 0 && (
                  <div 
                    className="absolute left-0 right-0 z-20 pointer-events-none"
                    style={{
                      top: `${getCurrentTimePosition() + 20}px` // Add offset to center on slot
                    }}
                  >
                    <div className="flex items-center px-4">
                      <div className="w-4 h-4 bg-red-600 rounded-full animate-pulse mr-3 shadow-lg border-2 border-white"></div>
                      <div className="flex-1 h-1 bg-red-600 relative shadow-md rounded-full">
                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                          <div className="bg-red-600 text-white text-xs px-3 py-1 rounded-full font-bold animate-pulse shadow-lg border border-white">
                            AHORA {format(currentTime, 'HH:mm')}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {appointmentsForSelectedDate.map((appointment, index) => {
                  
                  const appointmentTime = new Date(appointment.fecha);
                  const timeSlot = format(appointmentTime, 'HH:mm');
                  const isPast = isBefore(appointmentTime, today);
                  const isPending = appointment.estado === 'pendiente';
                  const isConfirmed = appointment.estado === 'confirmada' || appointment.estado === 'próxima';
                  const isActive = isAppointmentActive(appointment);
                  
                  // Color logic: Verde for client appointments, Rojo/Amarillo for barber appointments
                  const isClientAppointment = appointment.userRole === 'client';
                  const isBarberAppointment = appointment.userRole === 'barber';
                  
                  console.log(`🔥 TIMELINE: Processing appointment ${appointment.id}, userRole: ${appointment.userRole}, isClient: ${isClientAppointment}, isBarber: ${isBarberAppointment}`);
                  
                  console.log(`📋 CalendarTimeline: Processing appointment at ${timeSlot} - isPast: ${isPast}, estado: ${appointment.estado}`);
                  console.log(`🕐 CalendarTimeline: Appointment data:`, appointment);
                  
                  return (
                    <div
                      key={appointment.id}
                      data-time-slot={timeSlot}
                      className={`p-4 rounded-lg transition-all ${
                        isActive
                          ? 'bg-green-600/40 border-2 border-green-400/70 shadow-lg ring-2 ring-green-400/30'
                          : isPast
                          ? 'bg-gray-500/20 opacity-75'
                          : isPending
                          ? 'bg-yellow-500/30 border border-yellow-400/50' // Amarillo para pendientes (tanto cliente como barbero)
                          : isConfirmed && isClientAppointment
                          ? 'bg-green-600/30 border border-green-400/50' // Verde para confirmadas (cliente)
                          : isConfirmed && isBarberAppointment
                          ? 'bg-red-600/30 border border-red-400/50' // Rojo para confirmadas (barbero)
                          : 'bg-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="text-white font-semibold">
                            {timeSlot}
                          </div>
                          <div className="flex items-center space-x-2">
                            <User className="w-4 h-4 text-gray-300" />
                            <div>
                              <p className="text-white font-medium">
                                {appointment.userRole === 'barber' 
                                  ? appointment.clientName 
                                  : appointment.barberName}
                              </p>
                              <p className="text-gray-300 text-sm">
                                {appointment.serviceName}
                              </p>
                            </div>
                          </div>
                        </div>
                        
                        {isPending && !isPast && appointment.userRole === 'barber' && (
                          <div className="flex space-x-2">
                            <Button
                              onClick={() => handleConfirmAppointment(appointment.id)}
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 text-white"
                            >
                              Confirmar
                            </Button>
                            <Button
                              onClick={() => handleRejectAppointment(appointment.id)}
                              size="sm"
                              variant="destructive"
                              className="bg-red-600 hover:bg-red-700 text-white"
                            >
                              Rechazar
                            </Button>
                          </div>
                        )}
                        
                        {isActive ? (
                          <Badge className="bg-green-600 text-white animate-pulse">
                            🟢 EN CURSO
                          </Badge>
                        ) : isConfirmed ? (
                          <Badge className="bg-green-600 text-white">
                            Confirmada
                          </Badge>
                        ) : isPending ? (
                          <Badge className={`text-white ${
                            isClientAppointment 
                              ? 'bg-green-500' 
                              : 'bg-yellow-500'
                          }`}>
                            {isClientAppointment ? 'Mi Reserva' : 'Pendiente'}
                          </Badge>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div ref={scrollContainerRef} className="min-h-screen premium-gradient pb-20 pt-8">
        {/* Action Button for clients */}
        {user?.rol === "cliente" && (
          <div className="max-w-md mx-auto px-4 pt-4">
            <Button 
              onClick={() => setLocation("/search")}
              className="w-full bg-red-600 hover:bg-red-700 text-white"
            >
              Nueva Cita
            </Button>
          </div>
        )}

        <div className="max-w-md mx-auto px-4 py-6">
        <Tabs 
          value={activeTab} 
          onValueChange={setActiveTab}
        >
          <TabsList className="grid w-full grid-cols-4 glass-card-premium sticky top-0 z-50 backdrop-blur-xl bg-white/10 shadow-lg">
            <TabsTrigger value="calendar" className="text-white data-[state=active]:bg-white/20 data-[state=active]:text-white">Calendario</TabsTrigger>
            <TabsTrigger value="upcoming" className="text-white data-[state=active]:bg-white/20 data-[state=active]:text-white">Próximas</TabsTrigger>
            <TabsTrigger value="pending" className="text-white data-[state=active]:bg-white/20 data-[state=active]:text-white">Pendientes</TabsTrigger>
            <TabsTrigger value="cancelled" className="text-white data-[state=active]:bg-white/20 data-[state=active]:text-white">Canceladas</TabsTrigger>
          </TabsList>

          <TabsContent value="calendar" className="mt-6">
            <CalendarTimeline 
              appointments={appointments}
              onSelectDay={setSelectedDate}
              onContactUser={handleContactUser}
              onConfirmAppointment={handleConfirmAppointment}
              onRejectAppointment={handleRejectAppointment}
            />
          </TabsContent>

          <TabsContent value={activeTab} className="mt-6 pt-4">
            {activeTab !== "calendar" && (
            <div className="space-y-4">
              {getFilteredAppointments(activeTab).length === 0 ? (
                <Card className="app-card">
                  <CardContent className="p-8 text-center">
                    <Calendar className="w-12 h-12 app-text-muted mx-auto mb-4" />
                    <h3 className="text-lg font-medium app-text-primary mb-2">
                      No hay citas {activeTab === "upcoming" ? "próximas" : getStatusText(activeTab).toLowerCase()}
                    </h3>
                    <p className="app-text-secondary">
                      {user?.rol === "cliente" 
                        ? "Busca barberos para agendar tu primera cita"
                        : "Las citas aparecerán aquí cuando los clientes las reserven"
                      }
                    </p>
                  </CardContent>
                </Card>
              ) : (
                getFilteredAppointments(activeTab).map((appointment) => {
                  const isClientAppointment = appointment.userRole === 'client';
                  const isBarberAppointment = appointment.userRole === 'barber';
                  

                  
                  return (
                  <Card 
                    key={appointment.id} 
                    className={`
                      relative overflow-hidden shadow-lg transition-all duration-300 hover:shadow-xl backdrop-blur-md border-0
                      ${appointment.estado === "pendiente" 
                        ? "bg-gradient-to-br from-yellow-500/90 to-yellow-600/90 text-white" // Amarillo para pendientes (tanto cliente como barbero)
                        : appointment.estado === "confirmada" || appointment.estado === "próxima"
                        ? (isClientAppointment 
                          ? "bg-gradient-to-br from-green-600/90 to-green-700/90 text-white" // Verde para confirmadas (cliente)
                          : "bg-gradient-to-br from-red-600/90 to-red-700/90 text-white") // Rojo para confirmadas (barbero)
                        : appointment.estado === "cancelada"
                        ? "bg-gradient-to-br from-gray-500/90 to-gray-600/90 text-white" // Gris para canceladas
                        : "bg-gradient-to-br from-gray-500/90 to-gray-600/90 text-white"
                      }
                    `}
                  >
                    <CardContent className="p-6 pt-[9px] pb-[9px]">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <User className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-white">
                              {appointment.userRole === 'barber' 
                                ? appointment.clientName 
                                : appointment.barberName}
                            </h3>
                            <p className="text-sm text-white/90">{appointment.serviceName}</p>
                            {user?.rol === "cliente" && (
                              <p className="text-xs text-white/75">{appointment.businessName}</p>
                            )}
                          </div>
                        </div>
                        <Badge className="bg-white/20 text-white border-white/30 backdrop-blur-sm">
                          {getStatusText(appointment.estado)}
                        </Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center text-sm text-white/90">
                          <Calendar className="w-4 h-4 mr-2" />
                          {new Date(appointment.fecha).toLocaleDateString('es-ES', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                          })}
                        </div>
                        <div className="flex items-center text-sm text-white/90">
                          <Clock className="w-4 h-4 mr-2" />
                          {format(new Date(appointment.fecha), 'HH:mm')} ({appointment.serviceDuration} min)
                        </div>
                        {user?.rol === "cliente" && appointment.businessAddress && (
                          <div className="flex items-center text-sm text-white/90 col-span-2">
                            <MapPin className="w-4 h-4 mr-2" />
                            {appointment.businessAddress}
                          </div>
                        )}
                        {user?.rol !== "cliente" && appointment.clientPhone && (
                          <div className="flex items-center text-sm text-white/90">
                            <Phone className="w-4 h-4 mr-2" />
                            {appointment.clientPhone}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="text-lg font-semibold text-white">
                          $ {appointment.totalPrice}
                        </div>
                        
                        <div className="flex space-x-2">
                          {appointment.estado === "pendiente" && appointment.userRole === 'barber' && (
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
                                onClick={() => handleRejectAppointment(appointment.id)}
                                size="sm"
                                variant="destructive"
                                className="bg-red-600 hover:bg-red-700 text-white font-medium"
                              >
                                <X className="w-4 h-4 mr-1" />
                                Rechazar
                              </Button>
                            </>
                          )}
                          
                          {(appointment.estado === "confirmada" || appointment.estado === "próxima" || appointment.estado === "completada") && (
                            <button
                              onClick={() => handleContactUser(appointment)}
                              className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
                            >
                              <MessageCircle className="w-4 h-4 text-white" />
                            </button>
                          )}
                        </div>
                      </div>

                      {appointment.notes && (
                        <div className="mt-4 p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                          <p className="text-sm text-white/90">
                            <strong>Notas:</strong> {appointment.notes}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                  );
                })
              )}
            </div>
            )}
          </TabsContent>
        </Tabs>
        </div>
      </div>
    </>
  );
}