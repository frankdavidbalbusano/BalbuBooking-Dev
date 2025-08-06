import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  User, 
  Edit3,
  ChevronRight,
  Crown,
  BarChart3,
  Grid3X3,
  Scissors,
  Calendar,
  Star,
  Building,
  UserMinus,
  UserX,
  Trophy,
  Settings,
  Moon,
  Sun,
  Globe
} from "lucide-react";
// import FollowersModal from "@/components/followers-modal"; // Temporarily disabled due to syntax errors

export default function ProfileNew() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  
  // Fetch user's business data
  const { data: userBusiness } = useQuery({
    queryKey: ["/api/user/business"],
    enabled: !!user?.id && (user?.rol === "barbero" || user?.rol === "duenno")
  });

  // Fetch followers and following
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
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"]});
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"]});
    }
  });

  // Remove follower mutation
  const removeFollowerMutation = useMutation({
    mutationFn: async (followerId: string) => {
      return apiRequest(`/api/users/${followerId}/remove-follower`, {
        method: "DELETE"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"]});
    }
  });

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <CardContent className="p-6 text-center">
            <h2 className="text-xl font-semibold mb-4">Please log in to view your profile</h2>
            <Button onClick={() => setLocation("/login")}>
              Go to Login
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isBarberOrOwner = user.rol === "barbero" || user.rol === "duenno";

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowSettingsModal(true)}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        {/* User Info Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <Avatar className="h-20 w-20">
                <AvatarImage src={user.profileImageUrl} alt={user.nombre} />
                <AvatarFallback>
                  {user.nombre?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900">{user.nombre}</h2>
                    <p className="flex items-center space-x-2 mt-1">
                      <span className="text-sm text-gray-600">{user.email}</span>
                      {user.rol === "duenno" && <Crown className="h-4 w-4 text-yellow-500" />}
                      {user.rol === "barbero" && <Scissors className="h-4 w-4 text-blue-500" />}
                    </p>
                  </div>
                  
                  {isBarberOrOwner && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation("/profile-edit")}
                    >
                      <Edit3 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{user.followersCount}</div>
              <div className="text-sm text-gray-600">Followers</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-gray-900">{user.followingCount}</div>
              <div className="text-sm text-gray-600">Following</div>
            </CardContent>
          </Card>
        </div>

        {/* Business Info for Barbers/Owners */}
        {isBarberOrOwner && userBusiness && (
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Business</h3>
                <Building className="h-5 w-5 text-gray-600" />
              </div>
              <div className="space-y-2">
                <div>
                  <span className="font-medium">Name:</span> {userBusiness.nombre}
                </div>
                <div>
                  <span className="font-medium">Address:</span> {userBusiness.direccion}
                </div>
                {userBusiness.telefono && (
                  <div>
                    <span className="font-medium">Phone:</span> {userBusiness.telefono}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button 
            variant="outline" 
            className="w-full justify-between"
            onClick={() => setShowFollowersModal(true)}
          >
            <span>View Followers</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
          
          <Button 
            variant="outline" 
            className="w-full justify-between"
            onClick={() => setShowFollowingModal(true)}
          >
            <span>View Following</span>
            <ChevronRight className="h-4 w-4" />
          </Button>

          {isBarberOrOwner && (
            <Button 
              variant="outline" 
              className="w-full justify-between"
              onClick={() => setLocation("/dashboard")}
            >
              <span>Business Dashboard</span>
              <BarChart3 className="h-4 w-4" />
            </Button>
          )}

          <Button 
            variant="destructive" 
            className="w-full"
            onClick={logout}
          >
            Logout
          </Button>
        </div>

        {/* Settings Modal */}
        <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Settings</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Globe className="h-4 w-4" />
                  <span>Language</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm">ES</span>
                  <Switch
                    checked={language === "en"}
                    onCheckedChange={(checked) => setLanguage(checked ? "en" : "es")}
                  />
                  <span className="text-sm">EN</span>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Followers Modal */}
        {showFollowersModal && (
          <FollowersModal
            isOpen={showFollowersModal}
            onClose={() => setShowFollowersModal(false)}
            followers={followers}
            onRemoveFollower={(followerId) => removeFollowerMutation.mutate(followerId)}
            canRemove={true}
          />
        )}

        {/* Following Modal */}
        {showFollowingModal && (
          <FollowersModal
            isOpen={showFollowingModal}
            onClose={() => setShowFollowingModal(false)}
            followers={following}
            onRemoveFollower={(userId) => unfollowMutation.mutate(userId)}
            canRemove={true}
            title="Following"
          />
        )}
      </div>
    </div>
  );
}