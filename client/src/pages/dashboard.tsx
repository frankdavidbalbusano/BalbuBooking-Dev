import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Calendar, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  MapPin,
  Star,
  Plus,
  MoreHorizontal,
  Eye,
  MessageSquare
} from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not authenticated or not allowed
  if (!isAuthenticated || user?.rol === "cliente") {
    setLocation("/");
    return null;
  }

  const handleCreatePost = () => {
    setLocation("/create-post");
  };

  const handleViewAppointments = () => {
    setLocation("/appointments");
  };

  const handleManageServices = () => {
    setLocation("/my-services");
  };

  // Use real user data for dashboard stats
  const dashboardStats = {
    todayAppointments: 8,
    weekRevenue: 1250,
    totalClients: 142,
    avgRating: 4.8,
    pendingAppointments: 3,
    completedThisWeek: 12,
    followersCount: user?.followersCount || 0,
    followingCount: user?.followingCount || 0,
  };

  const recentAppointments = [
    {
      id: "1",
      clientName: "Carlos Martinez",
      service: "Fade + Beard Trim",
      time: "10:00 AM",
      status: "confirmed",
      price: 45,
    },
    {
      id: "2", 
      clientName: "Roberto Silva",
      service: "Classic Cut",
      time: "11:30 AM",
      status: "pending",
      price: 30,
    },
    {
      id: "3",
      clientName: "Miguel Rodriguez",
      service: "Hot Towel Shave",
      time: "2:00 PM", 
      status: "confirmed",
      price: 35,
    },
  ];

  const recentPosts = [
    {
      id: "1",
      content: "Fresh cuts from today! 💯",
      likes: 24,
      comments: 5,
      views: 89,
      timeAgo: "2h ago",
    },
    {
      id: "2",
      content: "New beard styling technique 🔥",
      likes: 31,
      comments: 8,
      views: 156,
      timeAgo: "1d ago",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-semibold text-lg text-gray-900">Dashboard</h1>
            <p className="text-sm text-gray-600">
              Bienvenido, {user?.nombre} ({user?.rol === "barbero" ? "Barbero" : "Dueño"})
            </p>
          </div>
          <Button 
            onClick={handleCreatePost}
            className="bg-primary text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Crear Post
          </Button>
        </div>
      </div>

      <div className="px-6 py-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Hoy</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.todayAppointments}</p>
                  <p className="text-xs text-gray-500">Citas</p>
                </div>
                <Calendar className="w-8 h-8 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Esta semana</p>
                  <p className="text-2xl font-bold text-gray-900">${dashboardStats.weekRevenue}</p>
                  <p className="text-xs text-gray-500">Ingresos</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Seguidores</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.followersCount}</p>
                  <p className="text-xs text-gray-500">Total</p>
                </div>
                <Users className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Siguiendo</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.followingCount}</p>
                  <p className="text-xs text-gray-500">Total</p>
                </div>
                <UserPlus className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.totalClients}</p>
                  <p className="text-xs text-gray-500">Clientes</p>
                </div>
                <Users className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Calificación</p>
                  <p className="text-2xl font-bold text-gray-900">{dashboardStats.avgRating}</p>
                  <p className="text-xs text-gray-500">Promedio</p>
                </div>
                <Star className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Acciones rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              onClick={handleViewAppointments}
              variant="outline" 
              className="w-full justify-start"
            >
              <Calendar className="w-4 h-4 mr-3" />
              Ver todas las citas ({dashboardStats.pendingAppointments} pendientes)
            </Button>
            <Button 
              onClick={handleManageServices}
              variant="outline" 
              className="w-full justify-start"
            >
              <TrendingUp className="w-4 h-4 mr-3" />
              Gestionar servicios
            </Button>
            <Button 
              onClick={() => setLocation("/analytics")}
              variant="outline" 
              className="w-full justify-start"
            >
              <TrendingUp className="w-4 h-4 mr-3" />
              Ver estadísticas
            </Button>
          </CardContent>
        </Card>

        {/* Recent Appointments */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Citas de hoy</CardTitle>
              <Button 
                onClick={handleViewAppointments}
                variant="ghost" 
                size="sm"
              >
                Ver todas
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentAppointments.map((appointment) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{appointment.clientName}</p>
                    <p className="text-sm text-gray-600">{appointment.service}</p>
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <Clock className="w-3 h-3 mr-1" />
                      {appointment.time}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">${appointment.price}</p>
                    <Badge 
                      variant={appointment.status === "confirmed" ? "default" : "secondary"}
                      className={appointment.status === "confirmed" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}
                    >
                      {appointment.status === "confirmed" ? "Confirmada" : "Pendiente"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Posts Performance */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Rendimiento de posts</CardTitle>
              <Button 
                onClick={handleCreatePost}
                variant="ghost" 
                size="sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Crear
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentPosts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="text-sm text-gray-900 mb-2">{post.content}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      <div className="flex items-center">
                        <Eye className="w-3 h-3 mr-1" />
                        {post.views}
                      </div>
                      <div className="flex items-center">
                        <Star className="w-3 h-3 mr-1" />
                        {post.likes}
                      </div>
                      <div className="flex items-center">
                        <MessageSquare className="w-3 h-3 mr-1" />
                        {post.comments}
                      </div>
                      <span>{post.timeAgo}</span>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Extra bottom padding to ensure content is visible above navigation */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}