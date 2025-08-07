import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Clock, User, Check, AlertCircle, MessageCircle, X } from "lucide-react";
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

  // Update current time every 5 seconds for testing
  useEffect(() => {
    console.log('⚡ CalendarTimeline: Setting up time update interval');
    const interval = setInterval(() => {
      const newTime = new Date();
      console.log(`⏰ CalendarTimeline: Updating current time: ${newTime.getHours()}:${newTime.getMinutes().toString().padStart(2, '0')}`);
      setCurrentTime(newTime);
    }, 5000);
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
    
    // Get only the most recent past appointment (for cleaner view)
    const pastAppointments = allPastAppointments.length > 0 ? [allPastAppointments[allPastAppointments.length - 1]] : [];

    const futureAppointments = dayAppointments.filter(apt => {
      const aptTime = new Date(apt.fecha);
      const aptTimeMinutes = aptTime.getHours() * 60 + aptTime.getMinutes();
      return aptTimeMinutes >= currentTimeMinutes;
    });

    return {
      pastAppointments,
      futureAppointments,
      currentTime: format(now, 'HH:mm'),
      hasAppointments: true
    };
  }, [dayAppointments, currentTime]);

  // Generate time slots from 6:00 AM to 11:00 PM in 30-minute intervals
  const generateTimeSlots = () => {
    const slots = [];
    for (let hour = 6; hour <= 23; hour++) {
      slots.push(`${hour.toString().padStart(2, '0')}:00`);
      if (hour < 23) {
        slots.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    console.log(`📋 CalendarTimeline: Generated ${slots.length} time slots`);
    return slots;
  };

  // Calculate position for current time dial
  const getCurrentTimePosition = () => {
    const now = currentTime;
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    // Timeline starts at 6:00 AM
    if (currentHour < 6 || currentHour > 23) return -1;
    
    const totalMinutesSince6AM = (currentHour - 6) * 60 + currentMinute;
    const slotHeight = 68; // Height of each slot including spacing
    const position = (totalMinutesSince6AM / 30) * slotHeight;
    
    console.log(`🎯 CalendarTimeline: Current time ${currentHour}:${currentMinute.toString().padStart(2, '0')}, position: ${position}`);
    return position;
  };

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
        
        {/* Timeline with Current Time Dial */}
        <div className="max-h-96 overflow-y-auto space-y-1 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent relative" style={{ scrollBehavior: 'smooth' }} data-timeline-container>
          {/* Current Time Dial - only show on today's date */}
          {(() => {
            const isToday = isSameDay(selectedDate, new Date());
            const position = getCurrentTimePosition();
            console.log(`🎯 CalendarTimeline Dial check: isToday=${isToday}, position=${position}`);
            return isToday && position >= 0;
          })() && (
            <div 
              className="absolute left-0 right-0 z-30 pointer-events-none"
              style={{
                top: `${getCurrentTimePosition()}px`
              }}
            >
              <div className="flex items-center px-2">
                <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse mr-2 shadow-lg border border-white"></div>
                <div className="flex-1 h-0.5 bg-red-600 relative shadow-md">
                  <div className="absolute right-0 top-1/2 transform -translate-y-1/2">
                    <div className="bg-red-600 text-white text-xs px-2 py-1 rounded font-bold animate-pulse shadow-lg">
                      {format(currentTime, 'HH:mm')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Timeline with all slots from 6:00 AM to 11:00 PM */}
          {generateTimeSlots().map((timeSlot, index) => {
            console.log(`🕐 CalendarTimeline: Processing time slot: ${timeSlot} (index: ${index})`);
            const appointmentAtTime = dayAppointments.find(apt => 
              format(new Date(apt.fecha), 'HH:mm') === timeSlot
            );
            console.log(`📋 CalendarTimeline: Slot ${timeSlot} has appointment:`, !!appointmentAtTime);
            
            const isCurrentTimeSlot = () => {
              if (!isSameDay(selectedDate, new Date())) return false;
              const now = currentTime;
              const currentHour = now.getHours();
              const currentMinute = now.getMinutes();
              
              const [slotHour, slotMinute] = timeSlot.split(':').map(Number);
              
              // Check if current time falls within this 30-minute slot
              const slotStart = slotHour * 60 + slotMinute;
              const slotEnd = slotStart + 30;
              const currentTotalMinutes = currentHour * 60 + currentMinute;
              
              return currentTotalMinutes >= slotStart && currentTotalMinutes < slotEnd;
            };
            
            // Show empty time slots - always visible
            if (!appointmentAtTime) {
              return (
                <div
                  key={timeSlot}
                  data-time-slot={timeSlot}
                  className={`p-3 rounded-lg border border-dashed transition-all relative ${
                    isCurrentTimeSlot()
                      ? 'border-red-400/50 bg-red-600/10'
                      : 'border-gray-600/30 bg-gray-100/10 hover:bg-gray-600/20'
                  }`}
                  style={{ minHeight: '68px' }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-400 font-mono">{timeSlot}</span>
                    <span className="text-xs text-gray-500">Disponible</span>
                  </div>
                </div>
              );
            }
            
            // Show appointment slot
            const appointmentTime = new Date(appointmentAtTime.fecha);
            const isPast = isBefore(appointmentTime, new Date());
            const isPending = appointmentAtTime.estado === 'pendiente';
            const isActive = isCurrentTimeSlot() && !isPast;
            const endTime = calculateEndTime(appointmentTime, appointmentAtTime.serviceDuration);
            
            return (
              <div
                key={appointmentAtTime.id}
                data-time-slot={timeSlot}
                className={`relative p-4 rounded-xl shadow-lg transition-all duration-300 hover:shadow-xl ${
                  isActive 
                    ? 'bg-green-500 animate-pulse ring-2 ring-green-400'
                    : getAppointmentStyle(appointmentAtTime)
                }`}
                style={{ minHeight: '68px' }}
              >
                {isActive && (
                  <div className="absolute top-2 right-2">
                    <div className="bg-green-600 text-white text-xs px-2 py-1 rounded-full font-bold animate-bounce">
                      EN CURSO
                    </div>
                  </div>
                )}
                
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      {getAppointmentIcon(appointmentAtTime.estado)}
                      <h4 className="font-semibold text-base">
                        {appointmentAtTime.serviceName}
                      </h4>
                    </div>
                    <p className="text-sm opacity-90 font-medium">
                      {appointmentAtTime.clientName}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium opacity-95">
                      {format(appointmentTime, 'HH:mm')} - {format(endTime, 'HH:mm')}
                    </div>
                    <div className="text-xs opacity-75 mt-1">
                      S/ {appointmentAtTime.totalPrice}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-xs opacity-75">
                    {appointmentAtTime.serviceDuration} min
                  </div>
                  <div className="flex space-x-2">
                    {appointmentAtTime.estado === "pendiente" && onConfirmAppointment && onRejectAppointment && (
                      <>
                        <Button
                          onClick={() => onConfirmAppointment(appointmentAtTime.id)}
                          size="sm"
                          className="bg-green-500 hover:bg-green-600 text-white"
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Confirmar
                        </Button>
                        <Button
                          onClick={() => onRejectAppointment(appointmentAtTime.id)}
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-600 hover:bg-red-50"
                        >
                          <X className="w-4 h-4 mr-1" />
                          Rechazar
                        </Button>
                      </>
                    )}
                    
                    {(appointmentAtTime.estado === "confirmada" || appointmentAtTime.estado === "próxima" || appointmentAtTime.estado === "completada") && (
                      <Button
                        onClick={() => onContactUser(appointmentAtTime)}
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

                {appointmentAtTime.notes && (
                  <div className="mt-4 p-3 bg-white/10 rounded-lg">
                    <p className="text-sm">
                      <strong>Notas:</strong> {appointmentAtTime.notes}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const calculateEndTime = (startTime: Date, durationMinutes: number) => {
    const endTime = new Date(startTime);
    endTime.setMinutes(endTime.getMinutes() + durationMinutes);
    return endTime;
  };
}

export default CalendarTimeline;
