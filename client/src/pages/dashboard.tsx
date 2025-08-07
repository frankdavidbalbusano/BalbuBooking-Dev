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
  UserMinus,
  Bell
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";
import FollowersModal from "@/components/followers-modal";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pageTitle = usePageTitle();
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  // Debug auth status
  console.log("Dashboard auth status:", { isAuthenticated, userRole: user?.rol, userId: user?.id });
  
  // Show loading while auth is being determined
  if (isAuthenticated === undefined || !user) {
    return (
      <div className="min-h-screen premium-gradient flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
          <p>Cargando dashboard...</p>
        </div>
      </div>
    );
  }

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
      console.log('👥 Dashboard unfollow mutation:', { targetUserId, currentUserId: user?.id });
      return apiRequest("DELETE", `/api/users/${targetUserId}/follow`);
    },
    onSuccess: (data, targetUserId) => {
      console.log('👥 Dashboard unfollow successful, invalidating queries');
      
      // Invalidate ALL relevant queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId, "is-following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      console.error('👥 Dashboard unfollow error:', error);
    }
  });

  // Remove follower mutation
  const removeFollowerMutation = useMutation({
    mutationFn: async (followerId: string) => {
      console.log('👥 Dashboard remove follower mutation:', { followerId, currentUserId: user?.id });
      return apiRequest("POST", `/api/users/${followerId}/remove-follower`);
    },
    onSuccess: (data, followerId) => {
      console.log('👥 Dashboard remove follower successful, invalidating queries');
      
      // Invalidate ALL relevant queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["/api/users", followerId, "is-following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", followerId] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      console.error('👥 Dashboard remove follower error:', error);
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

  const userPosts = Array.isArray(posts) ? posts.filter((post: any) => post.autorId === user?.id) : [];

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

  // Get real recent appointments - ordered by priority: pending, confirmed, upcoming
  const recentAppointments = appointments
    .filter((apt: any) => {
      const aptDate = new Date(apt.fecha);
      const currentDate = new Date();
      currentDate.setHours(0, 0, 0, 0);
      return aptDate >= currentDate; // Today and future appointments
    })
    .sort((a: any, b: any) => {
      // Priority order: pendiente > confirmada > completada
      const statusPriority = { pendiente: 0, confirmada: 1, completada: 2 };
      const aPriority = statusPriority[a.estado as keyof typeof statusPriority] ?? 3;
      const bPriority = statusPriority[b.estado as keyof typeof statusPriority] ?? 3;
      
      if (aPriority !== bPriority) {
        return aPriority - bPriority;
      }
      
      // If same status, sort by date/time
      return new Date(a.fecha).getTime() - new Date(b.fecha).getTime();
    })
    .slice(0, 4) // Show more appointments
    .map((apt: any) => ({
      id: apt.id,
      clientName: apt.clienteName || 'Cliente', 
      service: apt.serviceName || 'Servicio',
      date: new Date(apt.fecha).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit'
      }),
      time: new Date(apt.fecha).toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      status: apt.estado,
      price: parseFloat(apt.totalPrice || '0'),
      isToday: new Date(apt.fecha).toDateString() === today.toDateString(),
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
      <div ref={scrollContainerRef} className="min-h-screen premium-gradient pb-20 pt-8">
        {/* Header Actions */}
        <div className="max-w-md mx-auto px-4 pt-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-white/80">
                Bienvenido, {user?.nombre} ({user?.rol === "barbero" ? "Barbero" : "Dueño"})
              </p>
            </div>
            <Button 
              onClick={handleCreatePost}
              className="bg-white/10 border-white/20 text-white hover:bg-white hover:text-black transition-all duration-300"
            >
              <Plus className="w-4 h-4 mr-2" />
              Crear Post
            </Button>
          </div>
        </div>

        <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="premium-dashboard-card">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">Today</p>
                  <p className="text-2xl font-bold text-white">{dashboardStats.todayAppointments}</p>
                  <p className="text-xs text-gray-400">Appointments</p>
                </div>
                <Calendar className="w-8 h-8 text-blue-400" />
              </div>
            </div>
          </div>

          <div className="premium-dashboard-card">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">This week</p>
                  <p className="text-2xl font-bold text-white">${dashboardStats.weekRevenue}</p>
                  <p className="text-xs text-gray-400">Revenue</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-400" />
              </div>
            </div>
          </div>

          {/* Followers Card with Modal */}
          <div 
            className="premium-dashboard-card cursor-pointer hover:opacity-80 transition-colors"
            onClick={() => setShowFollowersModal(true)}
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">Followers</p>
                  <p className="text-2xl font-bold text-white">{dashboardStats.followersCount}</p>
                  <p className="text-xs text-gray-400">Total</p>
                </div>
                <Users className="w-8 h-8 text-blue-400" />
              </div>
            </div>
          </div>

          {/* Following Card with Modal */}
          <div 
            className="premium-dashboard-card cursor-pointer hover:opacity-80 transition-colors"
            onClick={() => setShowFollowingModal(true)}
          >
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">Following</p>
                  <p className="text-2xl font-bold text-white">{dashboardStats.followingCount}</p>
                  <p className="text-xs text-gray-400">Total</p>
                </div>
                <UserPlus className="w-8 h-8 text-purple-400" />
              </div>
            </div>
          </div>

          <div className="premium-dashboard-card">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">Total</p>
                  <p className="text-2xl font-bold text-white">{dashboardStats.totalClients}</p>
                  <p className="text-xs text-gray-400">Clients</p>
                </div>
                <Users className="w-8 h-8 text-green-400" />
              </div>
            </div>
          </div>

          <div className="premium-dashboard-card">
            <div className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-300">Rating</p>
                  <p className="text-2xl font-bold text-white">{dashboardStats.avgRating}</p>
                  <p className="text-xs text-gray-400">Average</p>
                </div>
                <Star className="w-8 h-8 text-yellow-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-card-premium">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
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
            <Button 
              onClick={() => setLocation("/notification-settings")}
              variant="outline" 
              className="w-full justify-start"
            >
              <Bell className="w-4 h-4 mr-3" />
              Configurar notificaciones
            </Button>
            </div>
          </div>
        </div>

        {/* Recent Appointments */}
        <div className="glass-card-premium">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Próximas Citas</h3>
              <Button 
                onClick={handleViewAppointments}
                variant="ghost" 
                size="sm"
                className="text-blue-400 hover:text-blue-300"
              >
                Ver todas
              </Button>
            </div>
            <div className="space-y-3">
              {recentAppointments.length > 0 ? (
                recentAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                      appointment.status === 'pendiente' 
                        ? 'bg-yellow-50/10 border-yellow-400/30' 
                        : appointment.status === 'confirmada'
                        ? 'bg-red-50/10 border-red-400/30'
                        : 'bg-green-50/10 border-green-400/30'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-white">{appointment.clientName}</p>
                        {appointment.isToday && (
                          <Badge className="bg-blue-600 text-white text-xs px-2 py-0.5">
                            Hoy
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-300 mb-1">{appointment.service}</p>
                      <div className="flex items-center text-xs text-gray-400">
                        <Clock className="w-3 h-3 mr-1" />
                        {appointment.date} - {appointment.time}
                      </div>
                    </div>
                    <div className="text-right flex flex-col items-end gap-2">
                      <p className="font-semibold text-white">${appointment.price.toFixed(2)}</p>
                      <Badge 
                        className={`text-xs px-2 py-1 ${
                          appointment.status === 'pendiente' 
                            ? 'bg-yellow-600 text-white' 
                            : appointment.status === 'confirmada'
                            ? 'bg-red-600 text-white'
                            : 'bg-green-600 text-white'
                        }`}
                      >
                        {appointment.status === 'pendiente' ? 'Pendiente' : 
                         appointment.status === 'confirmada' ? 'Confirmada' : 'Completada'}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 bg-white/10 rounded-full mx-auto flex items-center justify-center mb-3">
                    <Calendar className="w-6 h-6 text-white/60" />
                  </div>
                  <p className="text-white/60 text-sm">No hay citas próximas</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* My Posts Grid */}
        <div className="glass-card-premium">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">Mis Publicaciones</h3>
              <Button 
                onClick={() => setLocation("/my-feed-grid")}
                variant="ghost" 
                size="sm"
                className="text-blue-400 hover:text-blue-300"
              >
                Ver todas
              </Button>
            </div>
            
            {userPosts.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {userPosts.slice(0, 9).map((post: any) => (
                  <div
                    key={post.id}
                    className="aspect-square bg-white/5 rounded-lg overflow-hidden cursor-pointer hover:bg-white/10 transition-all duration-300 relative group"
                    onClick={() => setLocation(`/post/${post.id}`)}
                  >
                    {post.imageUrls && post.imageUrls.length > 0 ? (
                      <img
                        src={post.imageUrls[0]}
                        alt="Post"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500/20 to-purple-500/20">
                        <span className="text-white/60 text-2xl">📝</span>
                      </div>
                    )}
                    
                    {/* Hover overlay with stats */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="flex items-center space-x-4 text-white text-sm">
                        <div className="flex items-center">
                          <Star className="w-4 h-4 mr-1" />
                          {post.likesCount || 0}
                        </div>
                        <div className="flex items-center">
                          <MessageSquare className="w-4 h-4 mr-1" />
                          {post.commentsCount || 0}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-white/10 rounded-full mx-auto flex items-center justify-center mb-4">
                  <Plus className="w-8 h-8 text-white/60" />
                </div>
                <p className="text-white/60 text-sm mb-4">Aún no has creado publicaciones</p>
                <Button 
                  onClick={handleCreatePost}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  size="sm"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Crear primera publicación
                </Button>
              </div>
            )}
          </div>
        </div>
        
        {/* Extra bottom padding to ensure content is visible above navigation */}
        <div className="h-32"></div>
        </div>
      </div>

      {/* Followers Modal */}
      <FollowersModal
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
        title="Seguidores"
        users={followers}
        type="followers"
        currentUserId={user?.id}
      />

      {/* Following Modal */}
      <FollowersModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        title="Siguiendo"
        users={following}
        type="following"
        currentUserId={user?.id}
      />
    </>
  );
}