import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { useTheme } from "@/contexts/ThemeContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";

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
  Globe,
  Lock,
  CreditCard,
  Bell,
  Shield
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import FollowersModal from "@/components/followers-modal";

export default function ProfileNew() {
  const { user, logout, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const { theme, toggleTheme } = useTheme();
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
      console.log('👥 Profile unfollow mutation:', { targetUserId, currentUserId: user?.id });
      return apiRequest("DELETE", `/api/users/${targetUserId}/follow`);
    },
    onSuccess: (data, targetUserId) => {
      console.log('👥 Profile unfollow successful, invalidating queries');
      
      // Invalidate ALL relevant queries to ensure consistency
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId, "is-following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", targetUserId] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      console.error('👥 Profile unfollow error:', error);
    }
  });

  // Remove follower mutation
  const removeFollowerMutation = useMutation({
    mutationFn: async (followerId: string) => {
      console.log('👥 Profile remove follower mutation:', { followerId, currentUserId: user?.id });
      return apiRequest("POST", `/api/users/${followerId}/remove-follower`);
    },
    onSuccess: (data, followerId) => {
      console.log('👥 Profile remove follower successful, invalidating queries');
      
      // Invalidate ALL relevant queries to ensure consistency  
      queryClient.invalidateQueries({ queryKey: ["/api/users", followerId, "is-following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "followers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id, "following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", followerId] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      console.error('👥 Profile remove follower error:', error);
    }
  });

  if (!isAuthenticated) {
    setLocation("/login");
    return null;
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const isBarberOrOwner = user.rol === "barbero" || user.rol === "duenno";

  return (
    <div className="min-h-screen premium-gradient">
      {/* Header */}
      <div className="bg-black/20 backdrop-blur-sm border-b border-white/10 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-white">Profile</h1>
          <Dialog open={showSettingsModal} onOpenChange={setShowSettingsModal}>
            <DialogTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="text-white/80 hover:text-white hover:bg-white/10 p-2 rounded-full"
              >
                <Settings className="w-6 h-6" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md bg-gray-900/95 backdrop-blur-xl border border-white/20">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2 text-white">
                  <Settings className="w-5 h-5" />
                  <span>Settings</span>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                {/* Language Toggle */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Globe className="w-5 h-5 text-green-400" />
                    <div>
                      <h4 className="font-medium text-white">Language</h4>
                      <p className="text-sm text-gray-400">
                        {language === "es" ? "Español" : "English"}
                      </p>
                    </div>
                  </div>
                  <Switch 
                    checked={language === "en"} 
                    onCheckedChange={(checked) => setLanguage(checked ? "en" : "es")}
                  />
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div className="max-w-md mx-auto p-6 space-y-6 pt-[24px] pb-[100px]">
        {/* Profile Header with Cover */}
        <div className="relative">
          {/* Cover Image */}
          <div className="h-32 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-black/20"></div>
          </div>
          
          {/* Profile Info */}
          <div className="relative -mt-16 px-6">
            <div className="flex items-end space-x-4">
              <Avatar className="w-24 h-24 border-4 border-white/20 shadow-xl">
                <AvatarImage src={user.profileImageUrl} alt={user.nombre} />
                <AvatarFallback className="bg-gray-700 text-white">
                  <User className="w-12 h-12" />
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 pb-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setLocation("/edit-profile")}
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm rounded-full px-6"
                >
                  Edit Profile
                </Button>
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              <h2 className="text-2xl font-bold text-white">{user.nombre}</h2>
              <p className="text-gray-300">{user.email}</p>
              <div className="flex items-center space-x-2">
                <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm font-medium">
                  {user.rol === "barbero" ? "Barber" : 
                   user.rol === "duenno" ? "Business Owner" : "Client"}
                </span>
                {isBarberOrOwner && (
                  <span className="bg-green-500/20 text-green-300 px-3 py-1 rounded-full text-sm">
                    Free Plan
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 gap-4">
          {/* Followers */}
          <div 
            className="glass-card-premium p-6 text-center cursor-pointer hover:bg-white/15 transition-all duration-300"
            onClick={() => setShowFollowersModal(true)}
          >
            <p className="text-3xl font-bold text-white">{followers.length}</p>
            <p className="text-white/70 text-sm mt-1">Followers</p>
          </div>

          {/* Following */}
          <div 
            className="glass-card-premium p-6 text-center cursor-pointer hover:bg-white/15 transition-all duration-300"
            onClick={() => setShowFollowingModal(true)}
          >
            <p className="text-3xl font-bold text-white">{following.length}</p>
            <p className="text-white/70 text-sm mt-1">Following</p>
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

        {/* Account Section */}
        <div>
          <h3 className="text-xl font-bold text-white mb-4">Account</h3>
          <div className="glass-card-premium overflow-hidden">
            <button 
              onClick={() => setLocation("/personal-info")}
              className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <User className="w-5 h-5 text-white/80" />
                <span className="text-white">Personal Information</span>
              </div>
              <ChevronRight className="w-5 h-5 text-white/60" />
            </button>
            <div className="border-t border-white/10">
              <button 
                onClick={() => setLocation("/change-password")}
                className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Lock className="w-5 h-5 text-white/80" />
                  <span className="text-white">Change Password</span>
                </div>
                <ChevronRight className="w-5 h-5 text-white/60" />
              </button>
            </div>
            <div className="border-t border-white/10">
              <button 
                onClick={() => setLocation("/payment-methods")}
                className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <CreditCard className="w-5 h-5 text-white/80" />
                  <span className="text-white">Payment Methods</span>
                </div>
                <ChevronRight className="w-5 h-5 text-white/60" />
              </button>
            </div>
            <div className="border-t border-white/10">
              <button 
                onClick={() => setLocation("/notifications")}
                className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Bell className="w-5 h-5 text-white/80" />
                  <span className="text-white">Notifications</span>
                </div>
                <ChevronRight className="w-5 h-5 text-white/60" />
              </button>
            </div>
            <div className="border-t border-white/10">
              <button 
                onClick={() => setLocation("/restrictions")}
                className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Shield className="w-5 h-5 text-red-400" />
                  <span className="text-white">Restricciones</span>
                </div>
                <ChevronRight className="w-5 h-5 text-white/60" />
              </button>
            </div>
            <div className="border-t border-white/10">
              <button 
                onClick={() => setLocation("/achievements")}
                className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Trophy className="w-5 h-5 text-yellow-400" />
                  <span className="text-white">Achievements</span>
                </div>
                <ChevronRight className="w-5 h-5 text-white/60" />
              </button>
            </div>
          </div>
        </div>

        {/* Business Management Row - Only for barbers and owners */}
        {isBarberOrOwner && (
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Business</h3>
            <div className="glass-card-premium overflow-hidden">
              <button 
                onClick={() => setLocation('/business-management')}
                className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Building className="w-5 h-5 text-blue-400" />
                  </div>
                  <div className="text-left">
                    <span className="text-white font-medium">My Business</span>
                    <p className="text-sm text-white/70">{userBusiness?.nombre || "Manage business"}</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-white/60" />
              </button>
            </div>
          </div>
        )}

        {/* Provider Panel - Only for barbers and owners */}
        {isBarberOrOwner && (
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Provider Panel</h3>
            <div className="glass-card-premium overflow-hidden">
              <button 
                onClick={() => setLocation("/subscription")}
                className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Crown className="w-5 h-5 text-yellow-400" />
                  <span className="text-white">Subscription</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-white/70">Free</span>
                  <ChevronRight className="w-5 h-5 text-white/60" />
                </div>
              </button>
              <div className="border-t border-white/10">
                <button 
                  onClick={() => setLocation("/dashboard")}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <BarChart3 className="w-5 h-5 text-white/80" />
                    <span className="text-white">Dashboard</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/60" />
                </button>
              </div>
              <div className="border-t border-white/10">
                <button 
                  onClick={() => setLocation("/my-feed")}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Grid3X3 className="w-5 h-5 text-white/80" />
                    <span className="text-white">My Feed</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/60" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Barber Configuration - Only for barbers and owners */}
        {isBarberOrOwner && (
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Barber Settings</h3>
            <div className="glass-card-premium overflow-hidden">
              <button 
                onClick={() => setLocation("/my-services")}
                className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Scissors className="w-5 h-5 text-white/80" />
                  <span className="text-white">My Services</span>
                </div>
                <ChevronRight className="w-5 h-5 text-white/60" />
              </button>
              <div className="border-t border-white/10">
                <button 
                  onClick={() => setLocation("/availability")}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-white/80" />
                    <span className="text-white">Availability</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/60" />
                </button>
              </div>
              <div className="border-t border-white/10">
                <button 
                  onClick={() => setLocation("/reviews")}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/10 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Star className="w-5 h-5 text-white/80" />
                    <span className="text-white">Reviews</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-white/60" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer Links */}
        <div className="text-center space-y-4 pt-6">
          <div className="space-y-2">
            <p className="text-sm text-white/60">Terms of Service</p>
            <p className="text-sm text-white/60">Help Center</p>
            <p className="text-sm text-white/60">Privacy Policy</p>
            <p className="text-sm text-white/60">Contact Us</p>
          </div>
          <Button
            variant="destructive"
            onClick={handleLogout}
            className="w-full bg-red-600/20 hover:bg-red-600/30 text-red-300 border border-red-500/30 backdrop-blur-sm rounded-xl py-3"
          >
            Log Out
          </Button>
        </div>

        {/* Extra bottom padding */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}