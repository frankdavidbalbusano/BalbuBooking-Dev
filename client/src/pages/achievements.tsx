import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AchievementsDisplay } from "@/components/achievements-display";
import { ArrowLeft, Trophy, Star, TrendingUp, Users, Award } from "lucide-react";
import { Achievement, UserAchievement } from "@shared/schema";
import { useLocation } from "wouter";

export default function AchievementsPage() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Fetch user's achievements
  const { data: userAchievements = [], isLoading: loadingUserAchievements } = useQuery<(UserAchievement & { achievement: Achievement })[]>({
    queryKey: ["/api/users", user?.id, "achievements"],
    enabled: !!user?.id
  });

  // Fetch all available achievements  
  const { data: allAchievements = [], isLoading: loadingAllAchievements } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
  });

  const isLoading = loadingUserAchievements || loadingAllAchievements;

  // Calculate stats
  const unlockedAchievements = userAchievements.filter(ua => ua.unlockedAt);
  const totalPoints = unlockedAchievements.reduce((sum, ua) => sum + ua.achievement.points, 0);
  const achievementsByRarity = unlockedAchievements.reduce((acc, ua) => {
    acc[ua.achievement.rarity] = (acc[ua.achievement.rarity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Group achievements by type
  const achievementsByType = allAchievements.reduce((acc, achievement) => {
    if (!acc[achievement.type]) {
      acc[achievement.type] = [];
    }
    acc[achievement.type].push(achievement);
    return acc;
  }, {} as Record<string, Achievement[]>);

  // Get user's progress on all achievements
  const getAchievementProgress = (achievement: Achievement) => {
    const userAchievement = userAchievements.find(ua => ua.achievementId === achievement.id);
    return userAchievement || null;
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'milestone': return Trophy;
      case 'social': return Users;
      case 'business': return TrendingUp;
      case 'quality': return Award;
      case 'consistency': return Star;
      default: return Trophy;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'milestone': return 'Hitos';
      case 'social': return 'Social';
      case 'business': return 'Negocio';
      case 'quality': return 'Calidad';
      case 'consistency': return 'Consistencia';
      default: return type;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="max-w-md mx-auto px-4 py-4 flex items-center">
            <Button variant="ghost" size="sm" onClick={() => setLocation("/profile")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-lg font-semibold text-center text-gray-900 flex-1">Logros</h1>
          </div>
        </div>
        
        <div className="max-w-md mx-auto p-4 pb-32">
          <div className="flex items-center justify-center min-h-64">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex items-center">
          <Button variant="ghost" size="sm" onClick={() => setLocation("/profile")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="text-lg font-semibold text-center text-gray-900 flex-1">Logros</h1>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 pb-32 space-y-6">
        {/* Stats Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trophy className="w-5 h-5 text-yellow-600" />
              <span>Tu Progreso</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-900">{unlockedAchievements.length}</div>
                <div className="text-sm text-gray-600">Logros Desbloqueados</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{totalPoints}</div>
                <div className="text-sm text-gray-600">Puntos Totales</div>
              </div>
            </div>
            
            {Object.keys(achievementsByRarity).length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <div className="text-sm font-medium text-gray-700 mb-2">Por Rareza</div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(achievementsByRarity).map(([rarity, count]) => (
                    <Badge key={rarity} variant="outline" className="text-xs">
                      {rarity}: {count}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Achievements by Category */}
        <Tabs defaultValue="unlocked" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="unlocked">Desbloqueados</TabsTrigger>
            <TabsTrigger value="all">Todos</TabsTrigger>
          </TabsList>
          
          <TabsContent value="unlocked" className="space-y-4">
            {unlockedAchievements.length > 0 ? (
              <AchievementsDisplay userAchievements={unlockedAchievements} />
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Sin logros aún</h3>
                  <p className="text-gray-600">Completa acciones para desbloquear tus primeros logros</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
          
          <TabsContent value="all" className="space-y-6">
            {Object.entries(achievementsByType).map(([type, achievements]) => {
              const TypeIcon = getTypeIcon(type);
              const availableAchievements = achievements.filter(
                achievement => !achievement.targetRoles || achievement.targetRoles.includes(user?.rol || 'cliente')
              );
              
              if (availableAchievements.length === 0) return null;
              
              return (
                <Card key={type}>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <TypeIcon className="w-5 h-5" />
                      <span>{getTypeLabel(type)}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {availableAchievements.map((achievement) => {
                        const userProgress = getAchievementProgress(achievement);
                        const isUnlocked = !!userProgress?.unlockedAt;
                        
                        return (
                          <div 
                            key={achievement.id}
                            className={`p-3 rounded-lg border ${isUnlocked ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}
                          >
                            <div className="flex items-start space-x-3">
                              <div className="text-2xl">
                                {achievement.iconUrl || <TypeIcon className="w-6 h-6" />}
                              </div>
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{achievement.name}</h4>
                                <p className="text-sm text-gray-600">{achievement.description}</p>
                                <div className="flex items-center space-x-2 mt-2">
                                  <Badge variant="outline" className="text-xs">
                                    {achievement.rarity}
                                  </Badge>
                                  <span className="text-xs text-gray-500">
                                    {achievement.points} pts
                                  </span>
                                  {isUnlocked && (
                                    <Badge className="text-xs bg-green-100 text-green-800">
                                      ✓ Completado
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}