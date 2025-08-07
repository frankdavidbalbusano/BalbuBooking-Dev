import { useState, useEffect, useMemo } from 'react';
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

interface CalendarTimelineProps {
  appointments: Appointment[];
  onSelectDay: (date: Date) => void;
  onContactUser?: (appointment: Appointment) => void;
}

// Helper function to calculate end time
const calculateEndTime = (startTime: Date, durationInMinutes: number) => {
  const endTime = new Date(startTime);
  endTime.setMinutes(endTime.getMinutes() + durationInMinutes);
  return endTime;
};

export default function CalendarTimeline({ appointments, onSelectDay, onContactUser }: CalendarTimelineProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());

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
    return appointments.filter(apt => {
      const aptDate = new Date(apt.fecha);
      return isSameDay(aptDate, selectedDate);
    }).sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
  }, [appointments, selectedDate]);

  // Create smart timeline slots - only show hours that have appointments
  const timelineSlots = useMemo(() => {
    if (dayAppointments.length === 0) return [];

    // Group appointments by hour for smart display
    const hourlyGroups: { [hour: string]: Appointment[] } = {};
    
    dayAppointments.forEach(apt => {
      const aptTime = new Date(apt.fecha);
      const hourKey = format(aptTime, 'HH:mm');
      
      if (!hourlyGroups[hourKey]) {
        hourlyGroups[hourKey] = [];
      }
      hourlyGroups[hourKey].push(apt);
    });

    // Convert to sorted timeline slots
    return Object.entries(hourlyGroups)
      .map(([time, appointments]) => ({ time, appointments }))
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [dayAppointments]);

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
    
    switch (appointment.estado) {
      case "pendiente":
        return "bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-yellow-600 shadow-xl backdrop-blur-md";
      case "confirmada":
      case "próxima":
        return "bg-gradient-to-br from-red-700 to-red-800 text-white border-red-800 shadow-xl backdrop-blur-md";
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
        
        {/* Smart Timeline - Only shows hours with appointments */}
        {timelineSlots.length > 0 ? (
          <div className="space-y-6">
            {timelineSlots.map((slot, index) => (
              <div key={slot.time} className="relative">
                {/* Time indicator with dot */}
                <div className="flex items-center mb-3">
                  <div className="text-sm font-medium text-gray-400 w-20">
                    {slot.time}
                  </div>
                  <div className="w-2 h-2 bg-red-500 rounded-full mx-3"></div>
                  <div className="h-px bg-gray-200/20 flex-1"></div>
                </div>
                
                {/* Appointments for this time slot */}
                <div className="ml-8 space-y-3">
                  {slot.appointments.map((appointment) => {
                    const startTime = new Date(appointment.fecha);
                    const endTime = calculateEndTime(startTime, appointment.serviceDuration);
                    
                    return (
                      <div
                        key={appointment.id}
                        className={`
                          relative p-4 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl
                          ${getAppointmentStyle(appointment)}
                        `}
                      >
                        {/* Appointment header */}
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
                          
                          {/* Time range display */}
                          <div className="text-right">
                            <div className="text-sm font-medium opacity-95">
                              {format(startTime, 'HH:mm')} - {format(endTime, 'HH:mm')}
                            </div>
                            <div className="text-xs opacity-75 mt-1">
                              S/ {appointment.totalPrice}
                            </div>
                          </div>
                        </div>
                        
                        {/* Bottom section with actions */}
                        <div className="flex items-center justify-between">
                          <div className="text-xs opacity-75">
                            {appointment.serviceDuration} min
                          </div>
                          
                          {/* Chat button for confirmed appointments */}
                          {(appointment.estado === "confirmada" || appointment.estado === "próxima" || appointment.estado === "completada") && onContactUser && (
                            <button
                              onClick={() => onContactUser(appointment)}
                              className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        
                        {/* Notes if available */}
                        {appointment.notes && (
                          <div className="mt-3 p-2 rounded bg-white/10 backdrop-blur-sm">
                            <p className="text-xs opacity-80 italic">
                              "{appointment.notes}"
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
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
  );
}