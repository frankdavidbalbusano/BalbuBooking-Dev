import { useState, useEffect, useMemo, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Clock, User, Check, AlertCircle, MessageCircle } from "lucide-react";
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday, isBefore, addHours, isAfter } from 'date-fns';
import { es } from 'date-fns/locale';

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
  totalDuration?: number;
  // Client info
  clientName?: string;
  clientPhone?: string;
  clientEmail?: string;
  // Barber info
  barberName?: string;
  barberPhone?: string;
  // Business info
  businessName?: string;
  businessAddress?: string;
  // User role in this appointment
  userRole?: 'client' | 'barber';
}

interface CalendarTimelineProps {
  appointments: Appointment[];
  onSelectDay: (date: Date) => void;
  onContactUser?: (appointment: Appointment) => void;
  onConfirmAppointment?: (appointmentId: string) => void;
  onRejectAppointment?: (appointmentId: string) => void;
}

// Helper function to calculate end time
const calculateEndTime = (startTime: Date, durationInMinutes: number) => {
  const endTime = new Date(startTime);
  endTime.setMinutes(endTime.getMinutes() + durationInMinutes);
  return endTime;
};

export default function CalendarTimeline({ appointments, onSelectDay, onContactUser, onConfirmAppointment, onRejectAppointment }: CalendarTimelineProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());
  const timelineRef = useRef<HTMLDivElement>(null);

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);



  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get appointments for selected date with smart timeline grouping
  const dayAppointments = useMemo(() => {
    const filtered = appointments.filter(apt => {
      const aptDate = new Date(apt.fecha);
      return isSameDay(aptDate, selectedDate);
    }).sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
    
    return filtered;
  }, [appointments, selectedDate]);

  // Create timeline with current time dial and ordered appointments
  const timelineData = useMemo(() => {
    if (dayAppointments.length === 0) {
      return {
        pastAppointments: [],
        futureAppointments: [],
        currentTime: format(currentTime, 'HH:mm'),
        hasAppointments: false
      };
    }

    const now = currentTime;
    const currentTimeMinutes = now.getHours() * 60 + now.getMinutes();
    
    // Separate past and future appointments
    const allPastAppointments = dayAppointments.filter(apt => {
      const aptTime = new Date(apt.fecha);
      const aptTimeMinutes = aptTime.getHours() * 60 + aptTime.getMinutes();
      return aptTimeMinutes < currentTimeMinutes;
    });
    
    // Show ALL past appointments (user requested this specifically)
    const pastAppointments = allPastAppointments;

    const futureAppointments = dayAppointments.filter(apt => {
      const aptTime = new Date(apt.fecha);
      const aptTimeMinutes = aptTime.getHours() * 60 + aptTime.getMinutes();
      return aptTimeMinutes >= currentTimeMinutes;
    });

    console.log(`🕐 TIMELINE DATA: Past appointments: ${pastAppointments.length}, Future: ${futureAppointments.length}`);
    console.log(`🕐 TIMELINE DATA: Past appointments:`, pastAppointments);
    console.log(`🕐 TIMELINE DATA: Future appointments:`, futureAppointments);
    
    return {
      pastAppointments,
      futureAppointments,
      currentTime: format(now, 'HH:mm'),
      hasAppointments: true
    };
  }, [dayAppointments, currentTime]);

  // Auto-scroll to current time when component loads or date changes
  useEffect(() => {
    if (timelineRef.current && isToday(selectedDate) && timelineData?.hasAppointments) {
      const scrollToCurrentTime = () => {
        const currentTimeElement = timelineRef.current?.querySelector('[data-current-time="true"]');
        if (currentTimeElement) {
          console.log(`🎯 AUTO-SCROLL: Scrolling to current time element`);
          
          // Force smooth scroll with animation
          currentTimeElement.scrollIntoView({ 
            behavior: 'smooth',
            block: 'center', // Centra el elemento en la pantalla
            inline: 'nearest'
          });
          
          // Alternative scroll method for better compatibility
          const container = timelineRef.current;
          if (container) {
            const elementTop = (currentTimeElement as HTMLElement).offsetTop;
            const containerHeight = container.clientHeight;
            const scrollPosition = elementTop - (containerHeight / 2);
            
            container.scrollTo({
              top: Math.max(0, scrollPosition),
              behavior: 'smooth'
            });
          }
        } else {
          console.log(`🎯 AUTO-SCROLL: Current time element not found`);
        }
      };

      // Longer delay to ensure everything is rendered
      const timeoutId = setTimeout(scrollToCurrentTime, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [selectedDate, timelineData?.hasAppointments]);

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    onSelectDay(date);
  };

  const getAppointmentStyle = (appointment: Appointment) => {
    const aptTime = new Date(appointment.fecha);
    const now = new Date();
    
    if (isBefore(aptTime, now)) {
      // Past appointments - transparent
      return "bg-gray-100 bg-opacity-50 text-gray-500 border-gray-200";
    }
    
    // Color logic: Verde for client appointments (when barber is booking), Rojo for barber appointments (when client is booking)
    const isClientAppointment = appointment.userRole === 'client';
    const isBarberAppointment = appointment.userRole === 'barber';
    
    switch (appointment.estado) {
      case "pendiente":
        if (isClientAppointment) {
          // Barbero viendo sus propias reservas como cliente = VERDE
          return "bg-gradient-to-br from-green-500 to-green-600 text-white border-green-600 shadow-xl backdrop-blur-md";
        } else {
          // Barbero viendo reservas de clientes = AMARILLO (pendiente de confirmar)
          return "bg-gradient-to-br from-yellow-500 to-yellow-600 text-black border-yellow-600 shadow-xl backdrop-blur-md";
        }
      case "confirmada":
      case "próxima":
        if (isClientAppointment) {
          // Barbero viendo sus propias reservas confirmadas = VERDE OSCURO
          return "bg-gradient-to-br from-green-600 to-green-700 text-white border-green-700 shadow-xl backdrop-blur-md";
        } else {
          // Barbero viendo reservas confirmadas de clientes = ROJO
          return "bg-gradient-to-br from-red-500 to-red-600 text-white border-red-600 shadow-xl backdrop-blur-md";
        }
      case "completada":
        return "bg-gray-100/80 text-gray-600 border-gray-300 backdrop-blur-sm";
      case "cancelada":
        return "bg-gray-200/80 text-gray-500 border-gray-300 backdrop-blur-sm";
      default:
        return "bg-gray-100/80 text-gray-600 border-gray-300 backdrop-blur-sm";
    }
  };

  const getAppointmentIcon = (estado: string) => {
    switch (estado) {
      case "pendiente":
        return <AlertCircle className="w-4 h-4" />;
      case "confirmada":
      case "próxima":
        return <Check className="w-4 h-4" />;
      default:
        return <User className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Month Navigation */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold app-text-primary">
          {format(currentMonth, 'MMMM yyyy', { locale: es })}
        </h2>
        <div className="flex space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Mini Calendar */}
      <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20">
        <CardContent className="p-4">
          <div className="grid grid-cols-7 gap-1 text-center">
            {['Do', 'Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa'].map((day) => (
              <div key={day} className="text-xs font-medium app-text-secondary p-2">
                {day}
              </div>
            ))}
            {days.map((day, dayIdx) => {
              const hasAppointments = appointments.some(apt => 
                isSameDay(new Date(apt.fecha), day)
              );
              
              return (
                <button
                  key={dayIdx}
                  onClick={() => handleDayClick(day)}
                  className={`
                    p-2 text-sm rounded-md transition-all duration-200
                    ${isToday(day) 
                      ? 'bg-red-500 text-white font-bold' 
                      : isSameDay(day, selectedDate)
                        ? 'bg-red-100 text-red-700 font-semibold'
                        : hasAppointments
                          ? 'bg-yellow-100 text-yellow-800 font-medium'
                          : 'hover:bg-gray-100 app-text-primary'
                    }
                  `}
                >
                  {format(day, 'd')}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Timeline View */}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold app-text-primary">
          {format(selectedDate, 'EEEE, d MMMM', { locale: es })}
        </h3>
        
        {/* Timeline with Current Time Dial */}
        <div ref={timelineRef} className="max-h-96 overflow-y-auto scroll-smooth">
          {timelineData.hasAppointments ? (
            <div className="space-y-4">
              {/* Last Past Appointment Only (for cleaner timeline view) */}
              {timelineData.pastAppointments.map((appointment) => {
                const startTime = new Date(appointment.fecha);
                const duration = appointment.totalDuration || appointment.serviceDuration || 30;
                const endTime = calculateEndTime(startTime, duration);
                
                // Debug log for time display
                console.log(`🕐 TIME DISPLAY: ${appointment.serviceName} - totalDuration: ${appointment.totalDuration}, serviceDuration: ${appointment.serviceDuration}, using: ${duration}`);
                
                return (
                  <div key={appointment.id} className="relative">
                    {/* Past appointment indicator */}
                    <div className="flex items-center mb-3">
                      <div className="text-sm font-medium text-gray-400 w-20">
                        {format(startTime, 'HH:mm')}
                      </div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full mx-3"></div>
                      <div className="h-px bg-gray-200/20 flex-1"></div>
                    </div>
                    
                    <div className="ml-8">
                      <div
                        className={`
                          relative p-4 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl opacity-60
                          ${getAppointmentStyle(appointment)}
                        `}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              {getAppointmentIcon(appointment.estado)}
                              <h4 className="font-semibold text-base">
                                {appointment.serviceName}
                              </h4>
                            </div>
                            <p className="text-sm opacity-90 font-medium">
                              {appointment.clientName}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-medium opacity-95">
                              {format(startTime, 'HH:mm')} - {format(endTime, 'HH:mm')}
                            </div>
                            <div className="text-xs opacity-75 mt-1">
                              $ {appointment.totalPrice}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="text-xs opacity-75">
                            {duration} min total
                          </div>
                          <div className="flex space-x-2">
                            {appointment.estado === "pendiente" && appointment.userRole === 'barber' && onConfirmAppointment && onRejectAppointment && (
                              <>
                                <Button
                                  onClick={() => onConfirmAppointment(appointment.id)}
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 text-xs"
                                >
                                  Confirmar
                                </Button>
                                <Button
                                  onClick={() => onRejectAppointment(appointment.id)}
                                  size="sm"
                                  variant="destructive"
                                  className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-xs font-medium"
                                >
                                  Rechazar
                                </Button>
                              </>
                            )}
                            {(appointment.estado === "confirmada" || appointment.estado === "próxima" || appointment.estado === "completada") && onContactUser && (
                              <button
                                onClick={() => onContactUser(appointment)}
                                className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
                              >
                                <MessageCircle className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </div>
                        {appointment.notes && (
                          <div className="mt-3 p-2 rounded bg-white/10 backdrop-blur-sm">
                            <p className="text-xs opacity-80 italic">
                              "{appointment.notes}"
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Current Time Line - Only show on today */}
              {isToday(selectedDate) && (
                <div className="relative my-6" data-current-time="true">
                  <div className="flex items-center">
                    <div className="flex-1 h-1 bg-red-600 rounded-full shadow-lg"></div>
                    <div className="px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-full shadow-lg mx-3">
                      AHORA
                    </div>
                    <div className="flex-1 h-1 bg-red-600 rounded-full shadow-lg"></div>
                  </div>
                  <div className="text-center text-xs text-gray-400 mt-2">
                    {timelineData.currentTime}
                  </div>
                </div>
              )}

              {/* Future Appointments */}
              {timelineData.futureAppointments.length > 0 ? (
                timelineData.futureAppointments.map((appointment) => {
                  const startTime = new Date(appointment.fecha);
                  const duration = appointment.totalDuration || appointment.serviceDuration || 30;
                  const endTime = calculateEndTime(startTime, duration);
                  
                  // Debug log for time display
                  console.log(`🕐 TIME DISPLAY: ${appointment.serviceName} - totalDuration: ${appointment.totalDuration}, serviceDuration: ${appointment.serviceDuration}, using: ${duration}`);
                  
                  return (
                    <div key={appointment.id} className="relative">
                      <div className="flex items-center mb-3">
                        <div className="text-sm font-medium text-green-600 w-20">
                          {format(startTime, 'HH:mm')}
                        </div>
                        <div className="w-2 h-2 bg-green-500 rounded-full mx-3"></div>
                        <div className="h-px bg-green-200/40 flex-1"></div>
                      </div>
                      
                      <div className="ml-8">
                        <div
                          className={`
                            relative p-4 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl
                            ${getAppointmentStyle(appointment)}
                          `}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-1">
                                {getAppointmentIcon(appointment.estado)}
                                <h4 className="font-semibold text-base">
                                  {appointment.serviceName}
                                </h4>
                              </div>
                              <p className="text-sm opacity-90 font-medium">
                                {appointment.clientName}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium opacity-95">
                                {format(startTime, 'HH:mm')} - {format(endTime, 'HH:mm')}
                              </div>
                              <div className="text-xs opacity-75 mt-1">
                                $ {appointment.totalPrice}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="text-xs opacity-75">
                              {duration} min total
                            </div>
                            <div className="flex space-x-2">
                              {appointment.estado === "pendiente" && appointment.userRole === 'barber' && onConfirmAppointment && onRejectAppointment && (
                                <>
                                  <Button
                                    onClick={() => onConfirmAppointment(appointment.id)}
                                    size="sm"
                                    className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 text-xs"
                                  >
                                    Confirmar
                                  </Button>
                                  <Button
                                    onClick={() => onRejectAppointment(appointment.id)}
                                    size="sm"
                                    variant="destructive"
                                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 text-xs font-medium"
                                  >
                                    Rechazar
                                  </Button>
                                </>
                              )}
                              {(appointment.estado === "confirmada" || appointment.estado === "próxima" || appointment.estado === "completada") && onContactUser && (
                                <button
                                  onClick={() => onContactUser(appointment)}
                                  className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                          {appointment.notes && (
                            <div className="mt-3 p-2 rounded bg-white/10 backdrop-blur-sm">
                              <p className="text-xs opacity-80 italic">
                                "{appointment.notes}"
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">
                    No tienes más citas para hoy por el momento
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-sm">
                No hay citas programadas para {format(selectedDate, 'EEEE, d MMMM', { locale: es })}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}