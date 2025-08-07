import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, User, Ban, EyeOff, Flag, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface RestrictedUser {
  id: string;
  nombre: string;
  email: string;
  profileImageUrl?: string;
  restrictionType: "blocked" | "hidden" | "reported";
  createdAt: string;
}

export default function Restrictions() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch blocked users
  const { data: blockedUsers, isLoading: loadingBlocked } = useQuery<RestrictedUser[]>({
    queryKey: ["/api/users/blocked"],
    enabled: !!user,
  });

  // Fetch hidden users
  const { data: hiddenUsers, isLoading: loadingHidden } = useQuery<RestrictedUser[]>({
    queryKey: ["/api/users/hidden"],
    enabled: !!user,
  });

  // Fetch reported users
  const { data: reportedUsers, isLoading: loadingReported } = useQuery<RestrictedUser[]>({
    queryKey: ["/api/users/reported"],
    enabled: !!user,
  });

  // Unblock/unhide/unreport mutation
  const undoRestrictionMutation = useMutation({
    mutationFn: async ({ userId, action }: { userId: string; action: string }) => {
      return apiRequest(`/api/users/${userId}/${action}`, "DELETE");
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Restricción eliminada",
        description: "El usuario ha sido restaurado exitosamente",
      });
      
      // Invalidate all restriction queries
      queryClient.invalidateQueries({ queryKey: ["/api/users/blocked"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/hidden"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/reported"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "No se pudo eliminar la restricción",
        variant: "destructive",
      });
    },
  });

  const handleUndoRestriction = (userId: string, restrictionType: string) => {
    const actionMap: { [key: string]: string } = {
      "blocked": "unblock",
      "hidden": "unhide", 
      "reported": "unreport"
    };
    
    undoRestrictionMutation.mutate({
      userId,
      action: actionMap[restrictionType]
    });
  };

  const renderUserList = (users: RestrictedUser[] | undefined, isLoading: boolean, emptyMessage: string) => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full"></div>
        </div>
      );
    }

    if (!users || users.length === 0) {
      return (
        <div className="text-center py-12">
          <User className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <p className="text-white/70">{emptyMessage}</p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {users.map((restrictedUser) => (
          <div key={restrictedUser.id} className="bg-white/5 rounded-2xl p-4 border border-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={restrictedUser.profileImageUrl} alt={restrictedUser.nombre} />
                  <AvatarFallback className="bg-gradient-to-br from-red-500 to-red-700 text-white">
                    {restrictedUser.nombre.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-medium text-white">{restrictedUser.nombre}</h4>
                  <p className="text-sm text-white/70">{restrictedUser.email}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleUndoRestriction(restrictedUser.id, restrictedUser.restrictionType)}
                disabled={undoRestrictionMutation.isPending}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
              >
                <Undo2 className="w-4 h-4" />
              </Button>
            </div>
            <div className="mt-2 text-xs text-white/50">
              Restringido el {new Date(restrictedUser.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-700 pt-12 pb-6">
        <div className="px-6">
          <div className="flex items-center justify-between mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="p-2 text-white hover:text-white/80 hover:bg-white/20 rounded-full"
            >
              <ArrowLeft className="w-6 h-6" />
            </Button>
            <h1 className="text-2xl font-bold text-white">Restricciones</h1>
            <div className="w-10"></div>
          </div>
          <p className="text-white/80 text-center">
            Administra usuarios bloqueados, ocultos y reportados
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 py-6 pb-24">
        <Tabs defaultValue="blocked" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-white/10 rounded-2xl p-1 mb-6">
            <TabsTrigger 
              value="blocked" 
              className="rounded-xl data-[state=active]:bg-red-600 data-[state=active]:text-white text-white/70"
            >
              <Ban className="w-4 h-4 mr-2" />
              Bloqueados
            </TabsTrigger>
            <TabsTrigger 
              value="hidden"
              className="rounded-xl data-[state=active]:bg-red-600 data-[state=active]:text-white text-white/70"
            >
              <EyeOff className="w-4 h-4 mr-2" />
              Ocultos
            </TabsTrigger>
            <TabsTrigger 
              value="reported"
              className="rounded-xl data-[state=active]:bg-red-600 data-[state=active]:text-white text-white/70"
            >
              <Flag className="w-4 h-4 mr-2" />
              Reportados
            </TabsTrigger>
          </TabsList>

          <TabsContent value="blocked" className="space-y-4">
            <div className="bg-black/90 backdrop-blur-xl rounded-3xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Ban className="w-5 h-5 mr-2 text-red-400" />
                Usuarios Bloqueados
              </h3>
              <p className="text-white/70 text-sm mb-6">
                Los usuarios bloqueados no pueden contactarte ni ver tu contenido
              </p>
              {renderUserList(blockedUsers, loadingBlocked, "No has bloqueado a ningún usuario")}
            </div>
          </TabsContent>

          <TabsContent value="hidden" className="space-y-4">
            <div className="bg-black/90 backdrop-blur-xl rounded-3xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <EyeOff className="w-5 h-5 mr-2 text-yellow-400" />
                Usuarios Ocultos
              </h3>
              <p className="text-white/70 text-sm mb-6">
                Los posts de estos usuarios no aparecen en tu feed
              </p>
              {renderUserList(hiddenUsers, loadingHidden, "No has ocultado a ningún usuario")}
            </div>
          </TabsContent>

          <TabsContent value="reported" className="space-y-4">
            <div className="bg-black/90 backdrop-blur-xl rounded-3xl border border-white/10 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <Flag className="w-5 h-5 mr-2 text-orange-400" />
                Usuarios Reportados
              </h3>
              <p className="text-white/70 text-sm mb-6">
                Usuarios que has reportado por contenido inapropiado
              </p>
              {renderUserList(reportedUsers, loadingReported, "No has reportado a ningún usuario")}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}