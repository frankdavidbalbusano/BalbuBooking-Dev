import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Trophy, Star, Crown, Sparkles } from "lucide-react";
import { Achievement, UserAchievement } from "@shared/schema";

interface AchievementsDisplayProps {
  userAchievements: (UserAchievement & { achievement: Achievement })[];
  showProgress?: boolean;
  compact?: boolean;
}

const getRarityColor = (rarity: string) => {
  switch (rarity) {
    case 'common': return 'bg-gray-100 text-gray-800 border-gray-300';
    case 'rare': return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'epic': return 'bg-purple-100 text-purple-800 border-purple-300';
    case 'legendary': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
    default: return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

const getRarityIcon = (rarity: string) => {
  switch (rarity) {
    case 'common': return Star;
    case 'rare': return Trophy;
    case 'epic': return Crown;
    case 'legendary': return Sparkles;
    default: return Star;
  }
};

const getTypeLabel = (type: string) => {
  switch (type) {
    case 'milestone': return 'Hito';
    case 'social': return 'Social';
    case 'business': return 'Negocio';
    case 'quality': return 'Calidad';
    case 'consistency': return 'Consistencia';
    default: return type;
  }
};

export function AchievementsDisplay({ userAchievements, showProgress = false, compact = false }: AchievementsDisplayProps) {
  if (userAchievements.length === 0) {
    return (
      <div className="text-center py-8">
        <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Sin logros aún</h3>
        <p className="text-gray-600">Completa acciones para desbloquear tus primeros logros</p>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {userAchievements.map((userAchievement) => {
          const { achievement } = userAchievement;
          const RarityIcon = getRarityIcon(achievement.rarity);
          
          return (
            <div key={userAchievement.id} className="flex flex-col items-center p-3 bg-white rounded-lg border shadow-sm">
              <div className="flex items-center justify-center w-12 h-12 mb-2 text-2xl">
                {achievement.iconUrl || <RarityIcon className="w-6 h-6" />}
              </div>
              <h4 className="text-sm font-medium text-center text-gray-900 mb-1">
                {achievement.name}
              </h4>
              <Badge variant="outline" className={`text-xs ${getRarityColor(achievement.rarity)}`}>
                {achievement.rarity}
              </Badge>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {userAchievements.map((userAchievement) => {
        const { achievement } = userAchievement;
        const RarityIcon = getRarityIcon(achievement.rarity);
        const progressPercentage = showProgress ? 
          (userAchievement.progress || 0) / (achievement.criteria as any).value * 100 : 100;
        
        return (
          <Card key={userAchievement.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-12 h-12 bg-gray-50 rounded-lg text-2xl">
                    {achievement.iconUrl || <RarityIcon className="w-6 h-6" />}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{achievement.name}</CardTitle>
                    <div className="flex items-center space-x-2 mt-1">
                      <Badge variant="outline" className={`text-xs ${getRarityColor(achievement.rarity)}`}>
                        {achievement.rarity}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {getTypeLabel(achievement.type)}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {achievement.points} pts
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-3">
                {achievement.description}
              </CardDescription>
              
              {showProgress && progressPercentage < 100 && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Progreso</span>
                    <span className="text-gray-900">
                      {userAchievement.progress || 0} / {(achievement.criteria as any).value}
                    </span>
                  </div>
                  <Progress value={progressPercentage} className="h-2" />
                </div>
              )}
              
              <div className="text-xs text-gray-500 mt-3">
                {userAchievement.unlockedAt ? 
                  `Desbloqueado ${new Date(userAchievement.unlockedAt).toLocaleDateString()}` :
                  'En progreso'
                }
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export function AchievementBadge({ achievement, size = "md" }: { 
  achievement: Achievement; 
  size?: "sm" | "md" | "lg" 
}) {
  const RarityIcon = getRarityIcon(achievement.rarity);
  
  const sizeClasses = {
    sm: "w-8 h-8 text-lg",
    md: "w-12 h-12 text-2xl", 
    lg: "w-16 h-16 text-3xl"
  };

  return (
    <div className={`
      flex items-center justify-center rounded-full border-2 
      ${getRarityColor(achievement.rarity).replace('bg-', 'border-').replace('text-', 'bg-')}
      ${sizeClasses[size]}
    `}>
      {achievement.iconUrl || <RarityIcon className="w-1/2 h-1/2" />}
    </div>
  );
}