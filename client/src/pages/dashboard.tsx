import { useQuery } from "@tanstack/react-query";
import { 
  Calendar, 
  DollarSign, 
  Star, 
  TrendingUp, 
  Clock 
} from "lucide-react";
import MetricCard from "@/components/metric-card";
import AppointmentCard from "@/components/appointment-card";

// Mock data - in real app this would come from API
const mockBarberId = "mock-barber-id";

export default function Dashboard() {
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/barbers", mockBarberId, "metrics"],
  });

  const { data: upcomingAppointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ["/api/appointments", { barber: mockBarberId, upcoming: true }],
  });

  const currentDate = new Date().toLocaleDateString("es-ES", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleConfirmAppointment = (appointmentId: string) => {
    console.log("Confirming appointment:", appointmentId);
  };

  const handleCancelAppointment = (appointmentId: string) => {
    console.log("Cancelling appointment:", appointmentId);
  };

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="font-semibold text-lg text-gray-900">Dashboard</h1>
      </div>

      <div className="px-6 py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-1">¡Hola, Frank!</h2>
          <p className="text-gray-500 capitalize">{currentDate}</p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {metricsLoading ? (
            <>
              {[...Array(4)].map((_, i) => (
                <div key={i} className="metric-card animate-pulse">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                </div>
              ))}
            </>
          ) : (
            <>
              <MetricCard
                icon={<Calendar />}
                value={(metrics as any)?.totalAppointments || 45}
                label="Citas Totales"
                iconColor="text-primary"
              />
              <MetricCard
                icon={<DollarSign />}
                value={`$${(metrics as any)?.monthlyIncome || 1251}`}
                label="Ingresos Mes"
                iconColor="text-green-600"
              />
              <MetricCard
                icon={<Star />}
                value={(metrics as any)?.rating || 4.7}
                label="Calificación"
                iconColor="text-yellow-500"
              />
              <MetricCard
                icon={<TrendingUp />}
                value={`${(metrics as any)?.completionRate || 84}%`}
                label="Completadas"
                iconColor="text-primary"
              />
            </>
          )}
        </div>

        {/* Upcoming Appointments */}
        <div>
          <div className="flex items-center mb-4">
            <Clock className="text-gray-600 mr-3 w-5 h-5" />
            <h3 className="font-semibold text-lg text-gray-900">Próximas Citas</h3>
          </div>

          <div className="space-y-4">
            {appointmentsLoading ? (
              <>
                {[...Array(2)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 animate-pulse">
                    <div className="flex justify-between">
                      <div className="space-y-2">
                        <div className="h-6 bg-gray-200 rounded w-16"></div>
                        <div className="h-5 bg-gray-200 rounded w-12"></div>
                        <div className="h-4 bg-gray-200 rounded w-20"></div>
                      </div>
                      <div className="h-8 bg-gray-200 rounded w-24"></div>
                    </div>
                  </div>
                ))}
              </>
            ) : upcomingAppointments && Array.isArray(upcomingAppointments) && upcomingAppointments.length > 0 ? (
              upcomingAppointments.map((appointment: any) => (
                <AppointmentCard
                  key={appointment.id}
                  time={new Date(appointment.fecha).toLocaleTimeString("es-ES", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  price={`$${appointment.totalPrice}`}
                  type={appointment.service?.nombre || "Corte"}
                  status="confirmada"
                  showActions={appointment.estado === "pendiente"}
                  onConfirm={() => handleConfirmAppointment(appointment.id)}
                  onCancel={() => handleCancelAppointment(appointment.id)}
                />
              ))
            ) : (
              <>
                {/* Mock upcoming appointments */}
                <AppointmentCard
                  time="10:00"
                  price="$25"
                  type="App"
                  status="confirmada"
                />
                <AppointmentCard
                  time="14:30"
                  price="$35"
                  type="Presencial"
                  status="pendiente"
                  showActions={true}
                  onConfirm={() => handleConfirmAppointment("mock-1")}
                  onCancel={() => handleCancelAppointment("mock-1")}
                />
              </>
            )}
          </div>

          {(!upcomingAppointments || (Array.isArray(upcomingAppointments) && upcomingAppointments.length === 0)) && !appointmentsLoading && (
            <div className="text-center py-8">
              <p className="text-gray-500">No tienes citas próximas programadas.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
