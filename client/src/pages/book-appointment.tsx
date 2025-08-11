import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Clock, Calendar, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRequired } from "@/hooks/useAuthRequired";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface Service {
  id: string;
  nombre: string;
  descripcion: string;
  precio: string | number; // API returns string but we might convert to number
  duracionMin: number;
  isActive: boolean;
}

interface UserProfile {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: "barbero" | "duenno" | "cliente";
  profileImageUrl?: string;
  business?: {
    id: string;
    nombre: string;
    direccion: string;
    descripcion: string;
    telefono: string;
    imagen?: string;
  };
  services?: Service[];
}

export default function BookAppointment() {
  useAuthRequired();
  const params = useParams();
  const userId = params.userId; // This is the barber's userId from the URL
  
  console.log("🔍 BookAppointment - User ID:", userId);
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<"digital" | "in_person">("in_person");
  const [appointmentNotes, setAppointmentNotes] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  // Get barber/user data - this includes their services
  const { data: barberProfile, isLoading: barberLoading, refetch: refetchProfile } = useQuery<UserProfile>({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
    staleTime: 0, // Always fresh data for services
    gcTime: 0, // No caching to ensure latest services
    refetchOnMount: true,
    refetchOnWindowFocus: true,
  });

  // Get barber's detailed profile with working hours - using userId to find barber
  const { data: barberDetails } = useQuery<any>({
    queryKey: [`/api/barbers/user/${userId}`],
    enabled: !!userId,
  });
  
  // Calculate active services first
  const activeServices = barberProfile?.services?.filter(s => s.isActive) || [];
  
  // Force fresh data by invalidating cache on mount
  useEffect(() => {
    if (userId) {
      console.log("🔄 Forcing fresh fetch for user:", userId);
      queryClient.removeQueries({ queryKey: ["/api/users", userId] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId] });
      setTimeout(() => refetchProfile(), 100);
    }
  }, [userId, queryClient, refetchProfile]);

  // Extended debug logging
  console.log("🔍 FULL SERVICES DEBUG:", {
    hasProfile: !!barberProfile,
    profileType: typeof barberProfile,
    isArray: Array.isArray(barberProfile),
    profileKeys: barberProfile ? Object.keys(barberProfile) : [],
    servicesRaw: barberProfile?.services,
    servicesLength: barberProfile?.services?.length,
    activeCount: activeServices.length,
    allServices: barberProfile?.services?.map?.(s => ({ id: s.id, nombre: s.nombre, isActive: s.isActive })),
    rol: barberProfile?.rol,
    fullProfile: barberProfile
  });

  // Get barber's working schedule for availability
  const getBarberWorkingHours = () => {
    if (!barberDetails?.workingHours) {
      // Default fallback schedule if no working hours are set
      return { start: "09:00", end: "18:00", break_duration: 30 };
    }
    return barberDetails.workingHours as { start: string; end: string; break_duration?: number };
  };

  const getBarberWorkingDays = () => {
    if (!barberDetails?.workingDays) {
      return ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    }
    return barberDetails.workingDays as string[];
  };

  // Get existing appointments for this barber to check availability - refetch every 3 seconds
  const { data: existingAppointments = [], isLoading: appointmentsLoading } = useQuery<any[]>({
    queryKey: ["/api/appointments/barber", barberDetails?.id],
    enabled: !!barberDetails?.id,
    refetchInterval: 3000 // Refetch every 3 seconds to show real-time updates
  });

  // Helper functions for multiple services
  const getTotalDuration = () => {
    return selectedServices.reduce((total, service) => total + service.duracionMin, 0);
  };

  const getTotalPrice = () => {
    return selectedServices.reduce((total, service) => total + parseFloat(service.precio.toString()), 0);
  };

  // Helper function to get local date string without timezone conversion
  const getLocalDateString = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const toggleServiceSelection = (service: Service) => {
    setSelectedServices(prev => {
      const isSelected = prev.some(s => s.id === service.id);
      if (isSelected) {
        return prev.filter(s => s.id !== service.id);
      } else {
        return [...prev, service];
      }
    });
  };

  const bookAppointmentMutation = useMutation({
    mutationFn: async (appointmentData: any) => {
      console.log("🚀 MUTATION START: Sending appointment data", appointmentData);
      
      const sessionId = localStorage.getItem('sessionId');
      console.log("🚀 MUTATION SessionID check:", sessionId ? sessionId.slice(0, 20) + '...' : 'MISSING');
      
      const response = await apiRequest("/api/appointments", {
        method: "POST",
        body: JSON.stringify(appointmentData),
        headers: {
          "Content-Type": "application/json",
          ...(sessionId && { 'x-session-id': sessionId }),
        },
      });
      console.log("🚀 MUTATION SUCCESS: Got response", response);
      return response;
    },
    onSuccess: (response) => {
      toast({
        title: "¡Cita reservada!",
        description: `Tu cita con ${barberProfile?.nombre} ha sido reservada exitosamente`,
        variant: "default",
      });
      
      // Invalidate appointments and barber data to refresh availability
      queryClient.invalidateQueries({ queryKey: ["/api/appointments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments/barber", barberDetails?.id] });
      
      // If appointment was auto-confirmed, show option to go to chat
      setTimeout(() => {
        toast({
          title: "Chat habilitado",
          description: "Ahora puedes chatear directamente con tu barbero",
        });
      }, 2000);
      
      setLocation("/appointments");
    },
    onError: (error: any) => {
      let errorMessage = "No se pudo reservar la cita. Inténtalo de nuevo.";
      
      // Enhanced error handling
      if (error?.message?.includes('409')) {
        errorMessage = "El horario seleccionado ya no está disponible. Elige otro horario.";
      } else if (error?.message?.includes('400')) {
        errorMessage = "Los datos de la cita no son válidos. Revisa tu selección.";
      } else if (error?.message?.includes('401')) {
        errorMessage = "Debes iniciar sesión para reservar una cita.";
      } else if (error?.message?.includes('500')) {
        errorMessage = "Error del servidor. Inténtalo más tarde.";
      }
      
      toast({
        title: "Error al reservar",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  // Generate available dates starting from today with availability status - TIMEZONE FIX
  const getAvailableDates = () => {
    const dates = [];
    const today = new Date();
    const workingDays = getBarberWorkingDays();
    console.log("📅 Generating dates - showing next 30 days from today");
    
    for (let i = 0; i <= 30; i++) { // Start from today (i = 0) and show next 30 days
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      
      const dayNames = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
      const monthNames = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
      const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()];
      
      // Check if this day is a working day
      const isWorkingDay = workingDays.includes(dayOfWeek);
      
      // CRITICAL FIX: Use local date formatting to avoid timezone conversion
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const localDateString = `${year}-${month}-${day}`;
      
      // Check if this day has any available time slots
      let hasAvailableSlots = false;
      if (isWorkingDay) {
        const availableTimesForDate = getAvailableTimesForDate(localDateString);
        hasAvailableSlots = availableTimesForDate.length > 0;
      }
      
      dates.push({
        date: localDateString,
        dayName: dayNames[date.getDay()],
        dayNumber: date.getDate(),
        month: monthNames[date.getMonth()],
        isAvailable: isWorkingDay && hasAvailableSlots,
        isWorkingDay
      });
    }
    
    console.log(`📅 Generated ${dates.length} dates, last date: ${dates[dates.length - 1]?.date}`);
    return dates;
  };

  // Helper function to get available times for a specific date considering multiple services duration
  const getAvailableTimesForDate = (dateString: string) => {
    const times: string[] = [];
    const workingHours = getBarberWorkingHours();
    const totalDuration = getTotalDuration();
    
    // Don't show times if no services selected
    if (selectedServices.length === 0) {
      return times;
    }
    
    // Only show available times after services are selected
    // Calculate consecutive 30-minute slots needed for the total duration
    
    // Parse start and end times from barber's working hours
    const [startHour, startMinute] = workingHours.start.split(':').map(Number);
    const [endHour, endMinute] = workingHours.end.split(':').map(Number);
    
    // Check if this date is a working day for this barber
    const dateObj = new Date(dateString);
    const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][dateObj.getDay()];
    const workingDays = getBarberWorkingDays();
    
    if (!workingDays.includes(dayOfWeek)) {
      return []; // No available times on non-working days
    }
    
    // Generate time slots based on barber's working hours
    let currentHour = startHour;
    let currentMinute = startMinute;
    
    // If this is today, start from current time or later
    const now = new Date();
    const isToday = dateString === getLocalDateString(now);
    
    if (isToday) {
      const currentTime = now.getHours() * 60 + now.getMinutes();
      let nextAvailableTime = currentHour * 60 + currentMinute;
      
      // Find next available 30-minute slot after current time
      while (nextAvailableTime <= currentTime) {
        nextAvailableTime += 30;
      }
      
      currentHour = Math.floor(nextAvailableTime / 60);
      currentMinute = nextAvailableTime % 60;
    }
    
    // Only include times where the total service duration fits before end of working hours
    const endTime = endHour * 60 + endMinute;
    
    while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
      const currentTime = currentHour * 60 + currentMinute;
      
      // Check if there's enough time for all selected services before end of working day
      if (currentTime + totalDuration <= endTime) {
        times.push(`${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`);
      }
      
      // Increment by 30 minutes
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentMinute = 0;
        currentHour += 1;
      }
    }
    
    // Filter out booked times for this date, considering total duration of selected services
    if (existingAppointments.length > 0) {
      const conflictingTimes = new Set();
      
      existingAppointments
        .filter((apt: any) => {
          const aptDate = new Date(apt.fecha);
          const checkDate = new Date(dateString);
          // Block slots for all active appointment states
          return aptDate.toDateString() === checkDate.toDateString() && 
                 (apt.estado === 'confirmada' || apt.estado === 'próxima' || apt.estado === 'pendiente');
        })
        .forEach((apt: any) => {
          const aptDate = new Date(apt.fecha);
          
          // Get appointment duration - use total_duration (DB format) or totalDuration (API format)
          const aptDuration = apt.total_duration || apt.totalDuration || apt.serviceDuration || 30;
          
          // Mark all time slots that would conflict with this appointment
          const aptStartTime = aptDate.getHours() * 60 + aptDate.getMinutes();
          const aptEndTime = aptStartTime + aptDuration;
          
          // Check each potential start time to see if it conflicts
          times.forEach((timeSlot: string) => {
            const [hour, minute] = timeSlot.split(':').map(Number);
            const slotStartTime = hour * 60 + minute;
            const slotEndTime = slotStartTime + totalDuration;
            
            // Check if there's any overlap between the slot and existing appointment
            // This covers all overlap scenarios:
            // 1. New appointment starts during existing appointment
            // 2. New appointment ends during existing appointment  
            // 3. New appointment completely contains existing appointment
            // 4. Existing appointment completely contains new appointment
            if ((slotStartTime < aptEndTime && slotEndTime > aptStartTime)) {
              conflictingTimes.add(timeSlot);
            }
          });
        });
      
      return times.filter(time => !conflictingTimes.has(time));
    }
    
    return times;
  };

  // New function to calculate available times considering consecutive slots
  const getConsecutiveAvailableSlots = (dateString: string) => {
    const totalDuration = getTotalDuration();
    
    // Don't show times if no services selected
    if (selectedServices.length === 0) {
      return [];
    }
    
    const workingHours = getBarberWorkingHours();
    const [startHour, startMinute] = workingHours.start.split(':').map(Number);
    const [endHour, endMinute] = workingHours.end.split(':').map(Number);
    
    // Calculate how many 30-minute slots are needed
    const slotsNeeded = Math.ceil(totalDuration / 30);
    
    // Generate all possible 30-minute slots within working hours
    const allSlots: string[] = [];
    let currentHour = startHour;
    let currentMinute = startMinute;
    
    // If this is today, start from current time or later
    const now = new Date();
    const isToday = dateString === getLocalDateString(now);
    
    if (isToday) {
      const currentTime = now.getHours() * 60 + now.getMinutes();
      let nextAvailableTime = currentHour * 60 + currentMinute;
      
      if (currentTime > nextAvailableTime) {
        const nextSlot = Math.ceil(currentTime / 30) * 30;
        currentHour = Math.floor(nextSlot / 60);
        currentMinute = nextSlot % 60;
      }
    }
    
    // Generate all 30-minute slots
    while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
      allSlots.push(`${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`);
      
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentMinute = 0;
        currentHour += 1;
      }
    }
    
    // Get booked slots for this date
    const bookedSlots = new Set<string>();
    
    existingAppointments
      .filter((apt: any) => {
        const aptDate = new Date(apt.fecha);
        const checkDate = new Date(dateString);
        const aptDateString = aptDate.toISOString().split('T')[0];  // YYYY-MM-DD format
        const checkDateString = checkDate.toISOString().split('T')[0]; // YYYY-MM-DD format
        const isDateMatch = aptDateString === checkDateString;
        const isValidStatus = (apt.estado === 'confirmada' || apt.estado === 'próxima' || apt.estado === 'pendiente');
        
        console.log(`🎯 DATE FILTER DEBUG:`, {
          aptFecha: apt.fecha,
          aptDate: aptDate.toISOString(),
          aptDateString,
          checkDateString,
          dateString,
          isDateMatch,
          isValidStatus,
          estado: apt.estado
        });
        
        return isDateMatch && isValidStatus;
      })
      .forEach((apt: any) => {
        const aptDate = new Date(apt.fecha);
        const aptDuration = apt.total_duration || apt.totalDuration || apt.serviceDuration || 30;
        const aptStartTime = aptDate.getHours() * 60 + aptDate.getMinutes();
        const aptSlotsNeeded = Math.ceil(aptDuration / 30);
        
        // Mark all slots this appointment uses
        for (let i = 0; i < aptSlotsNeeded; i++) {
          const slotTime = aptStartTime + (i * 30);
          const slotHour = Math.floor(slotTime / 60);
          const slotMinute = slotTime % 60;
          const slotString = `${slotHour.toString().padStart(2, '0')}:${slotMinute.toString().padStart(2, '0')}`;
          bookedSlots.add(slotString);
        }
      });
    
    // Find available start times where we have enough consecutive slots
    const availableStartTimes: string[] = [];
    
    console.log(`🎯 CONSECUTIVE SLOTS CALCULATION for ${dateString}:`);
    console.log(`🎯 Total duration: ${totalDuration} min, Slots needed: ${slotsNeeded}`);
    console.log(`🎯 All slots (${allSlots.length}):`, allSlots);
    console.log(`🎯 Working hours: ${workingHours.start} - ${workingHours.end}`);
    const appointmentsForDateDebug = existingAppointments.filter((apt: any) => {
      const aptDate = new Date(apt.fecha);
      const checkDate = new Date(dateString);
      const aptDateString = aptDate.toISOString().split('T')[0];
      const checkDateString = checkDate.toISOString().split('T')[0];
      return aptDateString === checkDateString;
    });
    
    console.log(`🎯 EXISTING APPOINTMENTS DEBUG:`, {
      totalAppointments: existingAppointments.length,
      dateString,
      appointmentsForDate: appointmentsForDateDebug,
      appointmentsForDateCount: appointmentsForDateDebug.length,
      firstFewAppointments: existingAppointments.slice(0, 5).map((apt: any) => ({
        id: apt.id,
        fecha: apt.fecha,
        estado: apt.estado,
        total_duration: apt.total_duration,
        totalDuration: apt.totalDuration,
        serviceDuration: apt.serviceDuration
      }))
    });
    console.log(`🎯 Booked slots (${bookedSlots.size}):`, Array.from(bookedSlots));
    
    for (let i = 0; i <= allSlots.length - slotsNeeded; i++) {
      const startSlot = allSlots[i];
      let canBook = true;
      
      // Check if we have enough consecutive available slots
      for (let j = 0; j < slotsNeeded; j++) {
        if (bookedSlots.has(allSlots[i + j])) {
          canBook = false;
          break;
        }
      }
      
      if (canBook) {
        availableStartTimes.push(startSlot);
        console.log(`✅ Available slot found: ${startSlot} (needs ${slotsNeeded} consecutive slots)`);
      }
    }
    
    console.log(`🎯 Final available start times (${availableStartTimes.length}):`, availableStartTimes);
    return availableStartTimes;
  };

  // Generate available times and booked times for display
  const getTimesForDate = (dateString: string) => {
    const allTimes: string[] = [];
    const workingHours = getBarberWorkingHours();
    
    // Parse start and end times from barber's working hours
    const [startHour, startMinute] = workingHours.start.split(':').map(Number);
    const [endHour, endMinute] = workingHours.end.split(':').map(Number);
    
    // Check if this date is a working day for this barber
    const dateObj = new Date(dateString);
    const dayOfWeek = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][dateObj.getDay()];
    const workingDays = getBarberWorkingDays();
    
    if (!workingDays.includes(dayOfWeek)) {
      return { availableTimes: [], bookedTimes: [] };
    }
    
    // Generate all possible time slots
    let currentHour = startHour;
    let currentMinute = startMinute;
    
    // If this is today, start from current time or later
    const now = new Date();
    const isToday = dateString === getLocalDateString(now);
    
    if (isToday) {
      const currentTime = now.getHours() * 60 + now.getMinutes();
      let nextAvailableTime = currentHour * 60 + currentMinute;
      
      // Find next available 30-minute slot after current time
      while (nextAvailableTime <= currentTime) {
        nextAvailableTime += 30;
      }
      
      currentHour = Math.floor(nextAvailableTime / 60);
      currentMinute = nextAvailableTime % 60;
    }
    
    while (currentHour < endHour || (currentHour === endHour && currentMinute < endMinute)) {
      allTimes.push(`${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`);
      
      // Increment by 30 minutes
      currentMinute += 30;
      if (currentMinute >= 60) {
        currentMinute = 0;
        currentHour += 1;
      }
    }
    
    // Separate booked and available times
    const bookedTimeSlots = new Set<string>();
    const availableTimes: string[] = [];
    
    if (existingAppointments.length > 0) {
      const appointmentsForDate = existingAppointments
        .filter((apt: any) => {
          const aptDate = new Date(apt.fecha);
          const checkDate = new Date(dateString);
          
          // Block time slots for all active appointments (confirmada, próxima, pendiente)
          return aptDate.toDateString() === checkDate.toDateString() && 
                 (apt.estado === 'confirmada' || apt.estado === 'próxima' || apt.estado === 'pendiente');
        });
        
      appointmentsForDate.forEach((apt: any) => {
        const aptDate = new Date(apt.fecha);
        
        // Use the total_duration from the appointment if available, otherwise calculate from service
        const serviceDuration = apt.total_duration || apt.totalDuration || (barberProfile?.services?.find(s => s.id === apt.serviceId)?.duracionMin) || 30;
        
        // Mark all time slots within the service duration as booked
        const aptDateTime = new Date(apt.fecha);
        
        for (let i = 0; i < serviceDuration; i += 30) {
          const slotTime = new Date(aptDateTime.getTime() + i * 60000);
          const slotTimeStr = `${slotTime.getHours().toString().padStart(2, '0')}:${slotTime.getMinutes().toString().padStart(2, '0')}`;
          bookedTimeSlots.add(slotTimeStr);
        }
      });
    }
    
    // Split times into available and booked
    allTimes.forEach(time => {
      if (bookedTimeSlots.has(time)) {
        // This time slot is booked - don't add to available times
      } else {
        availableTimes.push(time);
      }
    });
    
    const bookedTimesInWorkingHours = Array.from(bookedTimeSlots).filter(time => allTimes.includes(time));
    
    // Remove debug logging since the problem is identified
    
    return {
      availableTimes,
      bookedTimes: bookedTimesInWorkingHours,
      allTimes
    };
  };

  // Generate available times based on barber's working hours and selected services duration
  const getAvailableTimes = () => {
    if (!selectedDate || selectedServices.length === 0) return [];
    return getConsecutiveAvailableSlots(selectedDate);
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const handleContinue = async () => {
    console.log("🚀 FUNCTION START: handleContinue called");
    console.log("🚀 Selected date:", selectedDate);
    console.log("🚀 Selected time:", selectedTime);
    console.log("🚀 Selected services:", selectedServices.length);
    
    if (selectedServices.length === 0 || !selectedDate || !selectedTime) {
      console.log("❌ VALIDATION FAILED - missing data");
      toast({
        title: "Información incompleta",
        description: "Por favor selecciona al menos un servicio, fecha y hora",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    // ABSOLUTE FINAL TIMEZONE FIX: Create Date object using local timezone
    const [year, month, day] = selectedDate.split('-').map(Number);
    const [hour, minute] = selectedTime.split(':').map(Number);
    
    // Create Date object in local timezone using the exact values
    const localDate = new Date(year, month - 1, day, hour, minute, 0, 0);
    const fechaHora = localDate;
    
    const serviceNames = selectedServices.map(s => s.nombre).join(", ");
    const totalDuration = getTotalDuration();
    const totalPrice = getTotalPrice();
    
    // Enhanced debugging for timezone issue
    console.log(`🚨 TIMEZONE FIX V5 (NATIVE DATE) - Selected: ${selectedDate} at ${selectedTime}`);
    console.log(`🚨 Date components: year=${year}, month=${month}, day=${day}, hour=${hour}, minute=${minute}`);
    console.log(`🚨 Native Date Object: ${fechaHora}`);
    console.log(`🚨 Date ISO: ${fechaHora.toISOString()}`);
    console.log(`🚨 Expected date in result: ${selectedDate}`);
    console.log(`🚨 Actual date in result: ${getLocalDateString(fechaHora)}`);
    console.log(`🚨 Match: ${getLocalDateString(fechaHora) === selectedDate ? 'YES - FINALLY FIXED WITH LOCAL DATES!' : 'NO - STILL BROKEN!'}`);
    console.log(`🚨 Total duration: ${totalDuration} min, Total price: $${totalPrice}`);
    
    const appointmentData = {
      barberId: barberDetails?.id,
      services: selectedServices.map(service => ({
        serviceId: service.id,
        serviceName: service.nombre,
        servicePrice: service.precio,
        serviceDuration: service.duracionMin
      })),
      fecha: fechaHora,
      estado: "pendiente",
      notes: appointmentNotes.trim() || `Servicios: ${serviceNames}`,
      totalPrice: totalPrice,
      totalDuration: totalDuration
    };

    try {
      console.log("🔥 BOOKING ATTEMPT - Starting API call...");
      console.log("🔥 Appointment data:", appointmentData);
      console.log("🔥 User session ID:", localStorage.getItem('sessionId'));
      
      const result = await bookAppointmentMutation.mutateAsync(appointmentData);
      console.log("🔥 BOOKING SUCCESS:", result);
      
    } catch (error) {
      console.error("🔥 BOOKING ERROR:", error);
      console.error("🔥 ERROR TYPE:", typeof error);
      const errorObj = error as Error;
      console.error("🔥 ERROR MESSAGE:", errorObj?.message);
      console.error("🔥 ERROR STACK:", errorObj?.stack);
      
      let errorMessage = "No se pudo reservar la cita. Inténtalo de nuevo.";
      
      if (errorObj?.message?.includes('Session expired')) {
        errorMessage = "Tu sesión expiró. Por favor inicia sesión de nuevo.";
        setLocation("/login");
        return;
      }
      
      if (errorObj?.message?.includes('409')) {
        errorMessage = "El horario seleccionado ya no está disponible. Elige otro horario.";
      } else if (errorObj?.message?.includes('400')) {
        errorMessage = "Los datos de la cita no son válidos. Revisa tu selección.";
      } else if (errorObj?.message?.includes('401')) {
        errorMessage = "Debes iniciar sesión para reservar una cita.";
        setLocation("/login");
        return;
      } else if (errorObj?.message?.includes('500')) {
        errorMessage = "Error del servidor. Inténtalo más tarde.";
      }

      toast({
        title: "Error al crear la cita",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // All logic AFTER hooks to avoid React hooks rule violation
  const availableDates = barberProfile ? getAvailableDates() : [];
  const availableTimes = barberProfile ? getAvailableTimes() : [];
  
  // Debug availability calculations
  useEffect(() => {
    if (selectedServices.length > 0 && selectedDate) {
      console.log(`📅 Availability check for ${selectedDate}:`);
      console.log(`🕐 Selected services duration: ${getTotalDuration()} min`);
      console.log(`🎯 Available times: ${getConsecutiveAvailableSlots(selectedDate).length} slots`);
    }
  }, [selectedServices, selectedDate, existingAppointments]);

  // Reset selected date if it becomes unavailable
  useEffect(() => {
    if (selectedDate && availableDates.length > 0) {
      const dateInfo = availableDates.find(d => d.date === selectedDate);
      if (dateInfo && !dateInfo.isAvailable) {
        setSelectedDate("");
        setSelectedTime("");
      }
    }
  }, [selectedDate, availableDates]);

  // Cache invalidation removed - services loading correctly now

  // Component loaded successfully

  if (barberLoading) {
    return (
      <div className="min-h-screen premium-gradient flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-white border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-white">Cargando información del barbero...</p>
          <p className="text-white/60 text-sm mt-2">Usuario ID: {userId}</p>
        </div>
      </div>
    );
  }

  if (!barberProfile) {
    return (
      <div className="min-h-screen premium-gradient flex items-center justify-center">
        <div className="glass-card-premium text-center p-6 max-w-md mx-4">
          <h2 className="text-xl font-semibold text-white mb-2">Error de carga</h2>
          <p className="text-gray-300 mb-4">No se pudo cargar el perfil del barbero.</p>
          <p className="text-gray-400 text-sm mb-4">Usuario ID: {userId}</p>
          <Button onClick={() => setLocation("/")} className="glass-button-premium">
            Volver
          </Button>
        </div>
      </div>
    );
  }

  if (barberProfile.rol === "cliente") {
    return (
      <div className="min-h-screen premium-gradient flex items-center justify-center">
        <div className="glass-card-premium text-center p-6 max-w-md mx-4">
          <h2 className="text-xl font-semibold text-white mb-2">No disponible</h2>
          <p className="text-gray-300 mb-4">Este usuario no ofrece servicios de barbería.</p>
          <p className="text-gray-400 text-sm mb-4">Rol del usuario: {barberProfile.rol}</p>
          <Button onClick={() => setLocation("/")} className="glass-button-premium">
            Volver
          </Button>
        </div>
      </div>
    );
  }



  return (
    <div className="min-h-screen premium-gradient">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 px-4 py-4 flex items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation(`/business/${barberDetails?.businessId}`)}
          className="mr-3 p-0 text-white hover:bg-white/10"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-semibold text-lg text-white">Reservar Cita</h1>
      </div>

      <div className="p-4 space-y-6">
        {/* Barber Info */}
        <div className="glass-card-premium">
          <div className="p-4">
            <div className="flex items-center space-x-3">
              <Avatar className="w-12 h-12">
                <AvatarImage 
                  src={barberProfile.business?.imagen || barberProfile.profileImageUrl} 
                  alt={barberProfile.nombre} 
                />
                <AvatarFallback className="bg-white/20 text-white">
                  {barberProfile?.nombre?.charAt(0)?.toUpperCase() || 'B'}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="font-semibold text-lg text-white">
                  Reservar con {barberProfile?.nombre || 'Barbero'}
                </h2>
                {barberProfile?.business && (
                  <p className="text-sm text-gray-300">{barberProfile.business.nombre}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Select Services */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">Seleccionar Servicios</h3>
          <p className="text-sm text-gray-300 mb-4">Puedes seleccionar múltiples servicios para tu cita</p>
          
          {/* Selected Services Summary */}
          {selectedServices.length > 0 && (
            <div className="glass-card-premium mb-4">
              <div className="p-4">
                <h4 className="font-semibold text-white mb-2">Servicios Seleccionados</h4>
                <div className="space-y-2">
                  {selectedServices.map((service, index) => (
                    <div key={service.id} className="flex items-center justify-between text-sm">
                      <span className="text-gray-300">{index + 1}. {service.nombre}</span>
                      <span className="text-white">${service.precio}</span>
                    </div>
                  ))}
                  <div className="border-t border-white/20 mt-3 pt-3 flex items-center justify-between">
                    <div className="flex items-center text-sm text-gray-400">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>Total: {getTotalDuration()} min</span>
                    </div>
                    <span className="text-xl font-bold text-white">${getTotalPrice()}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Always show services section - first check if we have any services */}
          {barberProfile?.services && barberProfile.services.length > 0 ? (
            <div className="glass-card-premium mb-4">
              <div className="p-4">
                <h4 className="font-semibold text-white mb-2">Servicios Disponibles ({barberProfile.services.length}):</h4>
                {barberProfile.services.map((service) => {
                  const isSelected = selectedServices.some(s => s.id === service.id);
                  return (
                    <div 
                      key={service.id} 
                      className={`glass-card-premium cursor-pointer transition-all mb-3 ${
                        isSelected ? 'bg-red-600/30 border border-red-500' : 'bg-white/10 hover:bg-white/20'
                      } ${!service.isActive ? 'opacity-50' : ''}`}
                      onClick={() => service.isActive && toggleServiceSelection(service)}
                    >
                      <div className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-white mb-1">{service.nombre}</h4>
                            <p className="text-sm text-gray-300 mb-2">{service.descripcion}</p>
                            <div className="flex items-center text-sm text-gray-400">
                              <Clock className="w-4 h-4 mr-1" />
                              <span>{service.duracionMin} min</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-xl font-bold text-white">${service.precio}</span>
                            <div className="text-xs text-gray-400 mt-1">
                              {service.isActive ? (isSelected ? '✓ Seleccionado' : 'Disponible') : 'No disponible'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="glass-card-premium mb-4">
              <div className="p-4 text-center">
                <p className="text-gray-300">Este barbero aún no tiene servicios configurados</p>
              </div>
            </div>
          )}
        </div>

        {/* Select Date */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-2">Seleccionar Fecha</h3>
          <p className="text-sm text-gray-300 mb-4">
            {selectedServices.length === 0 
              ? "Primero selecciona servicios para ver la disponibilidad exacta"
              : `Horarios calculados para ${getTotalDuration()} min (${Math.ceil(getTotalDuration() / 30)} slots de 30min)`
            }
          </p>
            <div className="flex space-x-3 overflow-x-auto pb-2">
              {availableDates.map((dateInfo) => (
                <button
                  key={dateInfo.date}
                  onClick={() => dateInfo.isAvailable && setSelectedDate(dateInfo.date)}
                  disabled={!dateInfo.isAvailable}
                  className={`flex-shrink-0 flex flex-col items-center p-3 rounded-lg border min-w-[80px] relative backdrop-blur-sm ${
                    !dateInfo.isAvailable
                      ? "bg-gray-500/20 text-gray-400 border-gray-500/30 cursor-not-allowed opacity-60"
                      : selectedDate === dateInfo.date
                      ? "bg-white/20 text-white border-white/40"
                      : "bg-white/10 text-gray-300 border-white/20 hover:bg-white/15"
                  }`}
                  title={!dateInfo.isWorkingDay ? 'Día no laborable' : !dateInfo.isAvailable ? 'Sin horarios disponibles' : ''}
                >
                  <span className="text-sm font-medium">{dateInfo.dayName}</span>
                  <span className="text-2xl font-bold">{dateInfo.dayNumber}</span>
                  <span className="text-sm">{dateInfo.month}</span>
                  {!dateInfo.isAvailable && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-0.5 h-8 bg-gray-400 rotate-45 transform"></div>
                    </div>
                  )}
                </button>
              ))}
            </div>
        </div>

        {/* Select Time - Only show when services are selected */}
        {selectedDate && selectedServices.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">Seleccionar Hora</h3>
            <p className="text-sm text-gray-300 mb-4">
              Duración total: {getTotalDuration()} min. Solo se muestran horarios con {Math.ceil(getTotalDuration() / 30)} slots consecutivos disponibles.
            </p>
            
            {/* Color legend */}
            <div className="flex items-center gap-4 mb-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-white/30 rounded border border-white/40"></div>
                <span className="text-gray-300">Disponible</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-500/30 rounded border border-gray-500/40 relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-0.5 h-4 bg-gray-400 rotate-45 transform"></div>
                  </div>
                </div>
                <span className="text-gray-300">Reservado</span>
              </div>
            </div>
            
            <div className="grid grid-cols-3 gap-3">
              {(() => {
                const availableTimes = getConsecutiveAvailableSlots(selectedDate);
                
                if (availableTimes.length === 0) {
                  return (
                    <div className="col-span-3 text-center p-4 bg-orange-500/20 border border-orange-500/30 rounded-lg">
                      <p className="text-orange-200 text-sm">
                        No hay horarios disponibles para servicios de {getTotalDuration()} minutos.
                      </p>
                      <p className="text-orange-300 text-xs mt-2">
                        Se requieren {Math.ceil(getTotalDuration() / 30)} slots consecutivos de 30 minutos.
                      </p>
                    </div>
                  );
                }
                
                return availableTimes.map((time) => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`p-3 rounded-lg border text-sm font-medium relative backdrop-blur-sm ${
                      selectedTime === time
                        ? "bg-white/20 text-white border-white/40"
                        : "bg-white/10 text-gray-300 border-white/20 hover:bg-white/15"
                    }`}
                  >
                    {formatTime(time)}
                  </button>
                ));
              })()}
            </div>
            
            {(() => {
              const timeData = getTimesForDate(selectedDate);
              const availableTimesWithoutFiltering = getTimesForDate(selectedDate).allTimes || [];
              const totalDuration = getTotalDuration();
              
              if (!timeData.allTimes || timeData.allTimes.length === 0) {
                return <p className="text-gray-300 text-center mt-4">No hay horarios de trabajo para este día</p>;
              }
              
              if (timeData.availableTimes?.length === 0) {
                if (totalDuration > 60) {
                  return (
                    <div className="text-center mt-4 p-4 bg-orange-500/20 border border-orange-500/30 rounded-lg">
                      <p className="text-orange-200 text-sm">
                        No hay horarios disponibles para servicios de {totalDuration} minutos. 
                        Los horarios existentes no tienen suficiente tiempo libre o están muy cerca del horario de cierre.
                      </p>
                      <p className="text-orange-300 text-xs mt-2">
                        Intenta seleccionar otro día o menos servicios.
                      </p>
                    </div>
                  );
                } else {
                  return <p className="text-gray-300 text-center mt-4">Todos los horarios están reservados para este día</p>;
                }
              }
              return null;
            })()}
          </div>
        )}

        {/* Optional Notes */}
        {selectedTime && (
          <div>
            <h3 className="text-lg font-semibold text-white mb-4">Notas adicionales (opcional)</h3>
            <textarea
              value={appointmentNotes}
              onChange={(e) => setAppointmentNotes(e.target.value)}
              placeholder="Agregar una nota especial para tu cita..."
              className="glass-input-premium w-full p-3 rounded-lg resize-none"
              rows={3}
              maxLength={200}
            />
            <p className="text-sm text-gray-300 mt-1">
              {appointmentNotes.length}/200 caracteres
            </p>
          </div>
        )}

        {/* Continue Button */}
        {selectedServices.length > 0 && selectedDate && selectedTime && (
          <div className="pt-4">
            <Button
              onClick={() => {
                console.log("BUTTON CLICKED! About to call handleContinue");
                handleContinue();
              }}
              disabled={isLoading}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 text-lg"
            >
              {isLoading ? "Reservando..." : "Confirmar Cita"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}