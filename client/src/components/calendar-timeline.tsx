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

const timeSlots = [
  '8:00', '9:00', '10:00', '11:00', '12:00', 
  '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'
];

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

  // Get appointments for selected date
  const dayAppointments = useMemo(() => {
    return appointments.filter(apt => {
      const aptDate = new Date(apt.fecha);
      return isSameDay(aptDate, selectedDate);
    }).sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime());
  }, [appointments, selectedDate]);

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

  // Calculate current time position for the timeline
  const getCurrentTimePosition = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    
    if (hours < 8 || hours > 18) return null;
    
    // Each hour slot is roughly 80px, calculate position
    const basePosition = (hours - 8) * 80;
    const minuteOffset = (minutes / 60) * 80;
    
    return basePosition + minuteOffset;
  };

  const currentTimePosition = getCurrentTimePosition();

  return (
    <div className="space-y-4">
      {/* Calendar Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold app-text-primary">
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
        <CardContent className="p-4 bg-[#0000008a]">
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
        
        <Card className="glass-card backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl">
          <CardContent className="p-0">
            <div className="relative">
              {/* Time slots */}
              <div className="space-y-0">
                {timeSlots.map((time, index) => {
                  const slotAppointments = dayAppointments.filter(apt => {
                    const aptTime = new Date(apt.fecha);
                    const slotHour = parseInt(time.split(':')[0]);
                    return aptTime.getHours() === slotHour;
                  });

                  return (
                    <div 
                      key={time} 
                      className="flex border-b border-gray-100 relative"
                      style={{ minHeight: '80px' }}
                    >
                      {/* Time label */}
                      <div className="w-16 p-3 text-sm app-text-secondary font-medium border-r border-gray-100">
                        {time}
                      </div>
                      
                      {/* Appointment area */}
                      <div className="flex-1 p-2 relative">
                        {slotAppointments.length > 0 ? (
                          <div className="space-y-2">
                            {slotAppointments.map((appointment) => (
                              <div
                                key={appointment.id}
                                className={`
                                  p-3 rounded-lg border-l-4 transition-all duration-300 relative
                                  ${getAppointmentStyle(appointment)}
                                `}
                              >
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                      {getAppointmentIcon(appointment.estado)}
                                      <span className="font-semibold text-sm">
                                        {appointment.serviceName}
                                      </span>
                                    </div>
                                    <div className="text-xs opacity-90 space-y-1">
                                      <div className="flex items-center space-x-1">
                                        <User className="w-3 h-3" />
                                        <span>{appointment.clientName}</span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <Clock className="w-3 h-3" />
                                        <span>
                                          {format(new Date(appointment.fecha), 'HH:mm')} - 
                                          {format(addHours(new Date(appointment.fecha), appointment.serviceDuration / 60), 'HH:mm')}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right flex flex-col items-end space-y-1">
                                    <div className="font-bold text-sm">
                                      S/ {appointment.totalPrice}
                                    </div>
                                    <div className="text-xs opacity-75">
                                      {appointment.serviceDuration}min
                                    </div>
                                    {/* Chat icon for confirmed appointments */}
                                    {(appointment.estado === "confirmada" || appointment.estado === "próxima" || appointment.estado === "completada") && onContactUser && (
                                      <button
                                        onClick={() => onContactUser(appointment)}
                                        className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition-all duration-200 backdrop-blur-sm"
                                      >
                                        <MessageCircle className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                                {appointment.notes && (
                                  <div className="mt-2 text-xs opacity-80 italic">
                                    "{appointment.notes}"
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                            Sin citas programadas
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Current time indicator */}
              {isSameDay(selectedDate, currentTime) && currentTimePosition !== null && (
                <div
                  className="absolute left-0 right-0 z-10 pointer-events-none"
                  style={{ top: `${currentTimePosition + 24}px` }}
                >
                  <div className="flex items-center">
                    <div className="w-16 flex justify-center">
                      <div className="w-3 h-3 bg-red-500 rounded-full border-2 border-white shadow-lg" />
                    </div>
                    <div className="flex-1 h-0.5 bg-red-500 shadow-sm" />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}