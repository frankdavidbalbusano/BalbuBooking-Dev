import { useState } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, Calendar, Clock, Sun, Coffee, Moon, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const scheduleTypes = [
 {
 id:" ,
 name:" ,
 icon: Sun,
 hours:"6:00 AM - 2:00 PM ",
 description:"Perfecto para los que madrugan "
 },
 {
 id:" , 
 name:" ,
 icon: Coffee,
 hours:"9:00 AM - 6:00 PM ",
 description:"Horario comercial tradicional "
 },
 {
 id:" ,
 name:" , 
 icon: Moon,
 hours:"12:00 PM - 9:00 PM ",
 description:"Para los que prefieren la tarde "
 },
 {
 id:" ,
 name:"Solo Fines de Semana ",
 icon: Zap,
 hours:"10:00 AM - 8:00 PM ",
 description:"Disponibilidad de fin de semana "
 }
];

export default function ScheduleConfig() {
 const [, setLocation] = useLocation();
 const [selectedSchedule, setSelectedSchedule] = useState(" );
 const [showPersonalize, setShowPersonalize] = useState(false);

 const handleBack = () => {
 setLocation(" );
 };

 const handleScheduleSelect = (scheduleId: string) => {
 setSelectedSchedule(scheduleId);
 };

 const handlePersonalize = () => {
 setShowPersonalize(true);
 };

 return (
 <div className="min-h-screen bg-gray-50 ">
 {/* Header */}
 <div className="bg-blue-600 text-white p-4 flex items-center justify-between ">
 <div className="flex items-center ">
 <Button
 variant=" 
 size=" 
 onClick={handleBack}
 className="mr-3 p-0 text-white hover:bg-blue-700 "
 >
 <ArrowLeft className="w-5 h-5 " />
 </Button>
 <h1 className="font-semibold text-lg ">Disponibilidad</h1>
 </div>
 </div>

 <div className=" >
 {/* Title Section */}
 <div className="text-center mb-8 ">
 <Calendar className="w-16 h-16 text-blue-600 mx-auto mb-4 " />
 <h2 className="text-2xl font-bold text-gray-900 mb-2 ">
 Configura tu Horario
 </h2>
 <p className=" >
 Elige los días y horarios cuando estés disponible para citas
 </p>
 </div>

 {/* Common Schedules Section */}
 <div className=" >
 <div className="flex items-center justify-between mb-4 ">
 <h3 className="text-lg font-semibold text-gray-900 ">Horarios Comunes</h3>
 <Button
 variant=" 
 size=" 
 onClick={handlePersonalize}
 className="text-blue-600 border-blue-600 "
 >
 Personalizar
 </Button>
 </div>

 <div className=" >
 {scheduleTypes.map((schedule) => {
 const IconComponent = schedule.icon;
 const isSelected = selectedSchedule === schedule.id;
 
 return (
 <Card 
 key={schedule.id}
 className={`cursor-pointer transition-all ${
 isSelected 
 ? 'ring-2 ring-blue-500 bg-blue-50' 
 : 'hover:shadow-md'
 }`}
 onClick={() => handleScheduleSelect(schedule.id)}
 >
 <CardContent className=" >
 <div className="flex items-center space-x-4 ">
 <div className={`p-3 rounded-full ${
 isSelected ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-600'
 }`}>
 <IconComponent className="w-6 h-6 " />
 </div>
 
 <div className=" >
 <div className="flex items-center space-x-2 mb-1 ">
 <h4 className="font-semibold text-gray-900 ">
 {schedule.name}
 </h4>
 {isSelected && (
 <Badge variant="  className="bg-blue-600 text-white ">
 Seleccionado
 </Badge>
 )}
 </div>
 <p className="text-sm font-medium text-gray-700 mb-1 ">
 {schedule.hours}
 </p>
 <p className="text-sm text-gray-500 ">
 {schedule.description}
 </p>
 </div>
 </div>
 </CardContent>
 </Card>
 );
 })}
 </div>
 </div>

 {/* Save Button */}
 <div className=" >
 <Button 
 className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 "
 size=" 
 >
 <Clock className="w-5 h-5 mr-2 " />
 Guardar Horario
 </Button>
 
 <Button 
 variant=" 
 className="w-full py-3 "
 onClick={handleBack}
 >
 Cancelar
 </Button>
 </div>
 </div>
 </div>
 );
}