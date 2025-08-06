import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  UserPlus
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState, useRef } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import DynamicHeader, { usePageTitle } from "@/components/dynamic-header";

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);

  // Set page title (usePageTitle hook doesn't take parameters)

  // Redirect if not authenticated or not allowed
  if (!isAuthenticated || user?.rol === "cliente") {
    setLocation("/");
    return null;
  }

  // Fetch real appointments data
  const { data: appointments = [], isLoading: appointmentsLoading } = useQuery({
    queryKey: ["/api/appointments/barber", user?.id],
    enabled: !!user?.id && (user?.rol === "barbero" || user?.rol === "duenno"),
  }) as { data: any[], isLoading: boolean };

  // Fetch real posts data
  const { data: posts = [], isLoading: postsLoading } = useQuery({
    queryKey: ["/api/posts"],
    enabled: !!user?.id,
  }) as { data: any[], isLoading: boolean };

  // Fetch followers data
  const { data: followers = [], isLoading: followersLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "followers"],
    enabled: !!user?.id,
  }) as { data: any[], isLoading: boolean };

  // Fetch following data
  const { data: following = [], isLoading: followingLoading } = useQuery({
    queryKey: ["/api/users", user?.id, "following"],
    enabled: !!user?.id,
  }) as { data: any[], isLoading: boolean };

  // Handle follow back
  const followMutation = useMutation({
    mutationFn: (userId: string) => 
      apiRequest("/api/users/" + userId + "/follow", "POST"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
    },
  });

  // Handle unfollow
  const unfollowMutation = useMutation({
    mutationFn: (userId: string) =>
      apiRequest("/api/users/" + userId + "/unfollow", "POST"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
    },
  });

  const handleCreatePost = () => {
    setLocation("/post/create");
  };

  const handleViewPosts = () => {
    setLocation("/posts");
  };

  const handleViewServices = () => {
    setLocation("/services");
  };

  // Calculate stats
  const totalAppointments = appointments.length;
  const totalPosts = posts.filter(post => post.userId === user?.id).length;
  const totalFollowers = followers.length;
  const totalFollowing = following.length;

  return (
    <>
      <DynamicHeader
        title="Dashboard"
        rightContent={
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCreatePost}
          >
            <Plus className="h-5 w-5" />
          </Button>
        }
      />

      <div 
        ref={scrollContainerRef}
        className="min-h-screen bg-gray-50 pb-20"
      >
        <div className="container mx-auto px-4 py-6 max-w-4xl">
          {/* User Profile Section */}
          <Card className="mb-6">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={user?.profileImageUrl} />
                  <AvatarFallback>
                    {user?.nombre?.charAt(0)?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h2 className="text-xl font-semibold text-gray-900">{user?.nombre}</h2>
                  <p className="text-gray-600">{user?.email}</p>
                  <Badge variant="secondary" className="mt-1">
                    {user?.rol === "barbero" ? "Barber" : "Owner"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Appointments</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalAppointments}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Posts</CardTitle>
                <MessageSquare className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalPosts}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Followers</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalFollowers}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Following</CardTitle>
                <UserPlus className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{totalFollowing}</div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button onClick={handleCreatePost} className="flex items-center space-x-2">
                  <Plus className="h-4 w-4" />
                  <span>Create Post</span>
                </Button>
                <Button variant="outline" onClick={handleViewPosts} className="flex items-center space-x-2">
                  <Eye className="h-4 w-4" />
                  <span>View Posts</span>
                </Button>
                <Button variant="outline" onClick={handleViewServices} className="flex items-center space-x-2">
                  <MoreHorizontal className="h-4 w-4" />
                  <span>Manage Services</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              {appointmentsLoading ? (
                <p className="text-gray-500">Loading appointments...</p>
              ) : appointments.length > 0 ? (
                <div className="space-y-3">
                  {appointments.slice(0, 5).map((appointment: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{appointment.clientName || "Client"}</p>
                        <p className="text-sm text-gray-600">{appointment.service || "Service"}</p>
                        <p className="text-xs text-gray-500">{appointment.date || "Date"}</p>
                      </div>
                      <Badge variant="outline">
                        {appointment.status || "pending"}
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500">No recent appointments</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}