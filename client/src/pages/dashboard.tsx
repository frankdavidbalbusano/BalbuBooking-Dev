import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  MessageSquare,
  UserPlus,
  User,
  UserX,
  UserMinus
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pageTitle = usePageTitle();
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  // Redirect if not authenticated or not allowed
  if (!isAuthenticated || user?.rol === "cliente") {
    setLocation("/");
    return null;
  }

  // Fetch real appointments data
  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ['/api/appointments/barber', user?.id],
    enabled: !!user?.id && (user?.rol === 'barbero' || user?.rol === 'duenno'),
  }) as { data: any[], isLoading: boolean };

  // Fetch real posts data
  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ['/api/posts'],
    enabled: !!user?.id,
  }) as { data: any[], isLoading: boolean };

  // Fetch user profile data with followers/following counts
  const { data: userProfile = {}, isLoading: profileLoading } = useQuery({
    queryKey: ['/api/users', user?.id],
    enabled: !!user?.id,
  }) as { data: any, isLoading: boolean };

  // Fetch followers and following for the modals
  const { data: followers = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "followers"],
    enabled: !!user?.id
  }) as { data: any[] };

  const { data: following = [] } = useQuery({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id
  }) as { data: any[] };

  // Unfollow mutation
  const unfollowMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      return apiRequest(`/api/users/${targetUserId}/follow`, {
        method: "DELETE"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
    }
  });

  // Remove follower mutation
  const removeFollowerMutation = useMutation({
    mutationFn: async (followerId: string) => {
      return apiRequest(`/api/users/${followerId}/remove-follower`, {
        method: "POST"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
    }
  });

  const handleCreatePost = () => {
    setLocation("/create-post");
  };

  const handleViewAppointments = () => {
    setLocation("/appointments");
  };

  const handleManageServices = () => {
    setLocation("/my-services");
  };

  // Calculate real dashboard stats from actual data
  const today = new Date();
  const startOfWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());
  
  const todayAppointments = appointments.filter((apt: any) => {
    const aptDate = new Date(apt.fecha);
    return aptDate.toDateString() === today.toDateString();
  }).length;

  const pendingAppointments = appointments.filter((apt: any) => apt.estado === 'pendiente').length;
  
  const completedThisWeek = appointments.filter((apt: any) => {
    const aptDate = new Date(apt.fecha);
    return apt.estado === 'completada' && aptDate >= startOfWeek && aptDate <= today;
  }).length;

  const weekRevenue = appointments
    .filter((apt: any) => {
      const aptDate = new Date(apt.fecha);
      return apt.estado === 'completada' && aptDate >= startOfWeek && aptDate <= today;
    })
    .reduce((total: number, apt: any) => total + parseFloat(apt.totalPrice || '0'), 0);

  const uniqueClients = new Set(appointments.map((apt: any) => apt.clienteId)).size;

  const userPosts = posts.filter((post: any) => post.autorId === user?.id);

  const dashboardStats = {
    todayAppointments,
    weekRevenue,
    totalClients: uniqueClients,
    avgRating: 4.8, // This would need a reviews system to calculate
    pendingAppointments,
    completedThisWeek,
    followersCount: followers.length,
    followingCount: following.length,
  };

  // Get real recent appointments (today and upcoming)
  const recentAppointments = appointments
    .filter((apt: any) => new Date(apt.fecha) >= today)
    .sort((a: any, b: any) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime())
    .slice(0, 3)
    .map((apt: any) => ({
      id: apt.id,
      clientName: apt.clienteName || 'Cliente', 
      service: apt.serviceName || 'Servicio',
      time: new Date(apt.fecha).toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      status: apt.estado,
      price: parseFloat(apt.totalPrice || '0'),
    }));

  // Get real recent posts
  const recentPosts = userPosts
    .sort((a: any, b: any) => new Date(b.creadoEn).getTime() - new Date(a.creadoEn).getTime())
    .slice(0, 2)
    .map((post: any) => ({
      id: post.id,
      content: post.contenido,
      likes: post.likesCount || 0,
      comments: 0, // Would need comments system
      views: 0, // Would need views tracking
      timeAgo: formatTimeAgo(post.creadoEn),
    }));

  function formatTimeAgo(dateString: string) {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - postDate.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Hace unos minutos';
    if (diffInHours < 24) return `Hace ${diffInHours}h`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `Hace ${diffInDays}d`;
  }

  return (
    <>
      <DynamicHeader title={pageTitle} scrollContainerRef={scrollContainerRef} />
      <div ref={scrollContainerRef} className="min-h-screen bg-gray-50 pb-20 pt-16">
        {/* Header Actions */}
        <div className="max-w-md mx-auto px-4 pt-4">
          <div className="flex items-center justify-between mb-4">
            <div>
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

        <div className="max-w-md mx-auto px-4 py-6 space-y-6">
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

          {/* Followers Card with Modal */}
          <Dialog open={showFollowersModal} onOpenChange={setShowFollowersModal}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer hover:bg-gray-50 transition-colors">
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
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Seguidores</DialogTitle>
              </DialogHeader>
              <div className="max-h-80 overflow-y-auto space-y-3">
                {followers.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No tienes seguidores aún</p>
                ) : (
                  followers.map((follower: any) => (
                    <div key={follower.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={follower.profileImageUrl} alt={follower.nombre} />
                        <AvatarFallback className="bg-gray-200">
                          <User className="w-5 h-5 text-gray-500" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{follower.nombre}</p>
                        <p className="text-sm text-gray-500 capitalize">{follower.rol}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFollowerMutation.mutate(follower.id)}
                        disabled={removeFollowerMutation.isPending}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <UserX className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>

          {/* Following Card with Modal */}
          <Dialog open={showFollowingModal} onOpenChange={setShowFollowingModal}>
            <DialogTrigger asChild>
              <Card className="cursor-pointer hover:bg-gray-50 transition-colors">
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
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Siguiendo</DialogTitle>
              </DialogHeader>
              <div className="max-h-80 overflow-y-auto space-y-3">
                {following.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">No sigues a nadie aún</p>
                ) : (
                  following.map((followedUser: any) => (
                    <div key={followedUser.id} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={followedUser.profileImageUrl} alt={followedUser.nombre} />
                        <AvatarFallback className="bg-gray-200">
                          <User className="w-5 h-5 text-gray-500" />
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{followedUser.nombre}</p>
                        <p className="text-sm text-gray-500 capitalize">{followedUser.rol}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => unfollowMutation.mutate(followedUser.id)}
                        disabled={unfollowMutation.isPending}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <UserMinus className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </DialogContent>
          </Dialog>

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
    </>
  );
}