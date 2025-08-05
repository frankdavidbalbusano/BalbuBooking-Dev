import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
}

interface TimeSlot {
  time: string;
  available: boolean;
}

export default function BookAppointment() {
  const [, setLocation] = useLocation();
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");

  // Mock data - esto vendría del barbero seleccionado
  const barberInfo = {
    name: "Sarah Owner",
    businessName: "Classic Cuts Barbershop"
  };

  const services: Service[] = [
    {
      id: "1",
      name: "Premium Haircut",
      description: "Luxury haircut with consultation and styling",
      duration: 60,
      price: 60.00
    },
    {
      id: "2", 
      name: "Color & Cut",
      description: "Professional hair coloring with precision cut",
      duration: 120,
      price: 120.00
    },
    {
      id: "3",
      name: "Styling Package", 
      description: "Complete styling package for special occasions",
      duration: 90,
      price: 80.00
    }
  ];

  // Generar fechas para los próximos 5 días
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    for (let i = 0; i < 5; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        dayName: days[date.getDay()],
        dayNum: date.getDate(),
        month: months[date.getMonth()],
        fullDate: date.toISOString().split('T')[0]
      });
    }
    return dates;
  };

  // Horarios disponibles (horario estándar 9:00 AM - 6:00 PM)
  const timeSlots: TimeSlot[] = [
    { time: "9:00 AM", available: true },
    { time: "9:30 AM", available: true },
    { time: "10:00 AM", available: true },
    { time: "10:30 AM", available: true },
    { time: "11:00 AM", available: true },
    { time: "11:30 AM", available: true },
    { time: "12:00 PM", available: true },
    { time: "12:30 PM", available: true },
    { time: "1:00 PM", available: true },
    { time: "1:30 PM", available: true },
    { time: "2:00 PM", available: true },
    { time: "2:30 PM", available: true },
    { time: "3:00 PM", available: true },
    { time: "3:30 PM", available: true },
    { time: "4:00 PM", available: true },
    { time: "4:30 PM", available: true },
    { time: "5:00 PM", available: true },
    { time: "5:30 PM", available: true }
  ];

  const dates = generateDates();

  const handleContinue = () => {
    if (selectedService && selectedDate && selectedTime) {
      // Aquí se procesaría la reserva
      console.log("Booking:", { selectedService, selectedDate, selectedTime });
      setLocation("/appointments");
    }
  };

  const canContinue = selectedService && selectedDate && selectedTime;

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center">
          <button 
            onClick={() => setLocation("/")}
            className="mr-4 text-blue-500"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-semibold text-lg text-gray-900">Book Appointment</h1>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Barber Info */}
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Book with {barberInfo.name}</h2>
          <p className="text-gray-600">{barberInfo.businessName}</p>
        </div>

        {/* Select Service */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Service</h3>
          <div className="space-y-3">
            {services.map((service) => (
              <Card 
                key={service.id}
                className={`cursor-pointer transition-colors ${
                  selectedService?.id === service.id 
                    ? "border-blue-500 bg-blue-50" 
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setSelectedService(service)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{service.name}</h4>
                      <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                      <div className="flex items-center text-sm text-gray-500 mt-2">
                        <Clock className="w-4 h-4 mr-1" />
                        {service.duration} min
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-semibold text-blue-600">
                        ${service.price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Select Date */}
        {selectedService && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Date</h3>
            <div className="flex space-x-3 overflow-x-auto">
              {dates.map((date) => (
                <button
                  key={date.fullDate}
                  onClick={() => setSelectedDate(date.fullDate)}
                  className={`flex-shrink-0 px-4 py-3 rounded-lg border text-center min-w-[70px] ${
                    selectedDate === date.fullDate
                      ? "bg-blue-500 text-white border-blue-500"
                      : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="text-sm font-medium">{date.dayName}</div>
                  <div className="text-xl font-bold">{date.dayNum}</div>
                  <div className="text-sm">{date.month}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Select Time */}
        {selectedService && selectedDate && (
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Time</h3>
            <div className="grid grid-cols-3 gap-3">
              {timeSlots.map((slot) => (
                <button
                  key={slot.time}
                  onClick={() => slot.available && setSelectedTime(slot.time)}
                  disabled={!slot.available}
                  className={`py-3 px-4 rounded-lg border text-sm font-medium ${
                    selectedTime === slot.time
                      ? "bg-blue-500 text-white border-blue-500"
                      : slot.available
                      ? "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                      : "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                  }`}
                >
                  {slot.time}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Continue Button */}
        {canContinue && (
          <div className="pt-4">
            <Button
              onClick={handleContinue}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 text-lg font-medium"
            >
              Continue
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}