import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  UserX, 
  Eye, 
  Flag, 
  UserPlus, 
  EyeOff,
  User,
  RotateCcw
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";

interface ModerationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModerationModal({ isOpen, onClose }: ModerationModalProps) {
  const { toast } = useToast();

  // Fetch blocked users
  const { data: blockedUsers = [], isLoading: loadingBlocked } = useQuery({
    queryKey: ["/api/moderation/blocks"],
    enabled: isOpen,
  }) as { data: any[], isLoading: boolean };

  // Fetch hidden posts
  const { data: hiddenPosts = [], isLoading: loadingHidden } = useQuery({
    queryKey: ["/api/posts/hidden"],
    enabled: isOpen,
  }) as { data: any[], isLoading: boolean };

  // Fetch reported posts
  const { data: reportedPosts = [], isLoading: loadingReported } = useQuery({
    queryKey: ["/api/posts/reported"],
    enabled: isOpen,
  }) as { data: any[], isLoading: boolean };

  // Unblock user mutation
  const unblockUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiRequest("DELETE", `/api/users/${userId}/block`);
    },
    onSuccess: () => {
      // Force complete cache invalidation for posts
      queryClient.removeQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/moderation/blocks"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      
      // Also refresh the home page posts
      window.location.reload();
      
      toast({
        title: "Usuario desbloqueado",
        description: "El usuario ha sido desbloqueado exitosamente",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo desbloquear el usuario",
        variant: "destructive",
      });
    }
  });

  // Unhide post mutation
  const unhidePostMutation = useMutation({
    mutationFn: async (postId: string) => {
      return apiRequest("DELETE", `/api/posts/${postId}/hide`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts/hidden"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Publicación restaurada",
        description: "La publicación ha sido restaurada a tu feed",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo restaurar la publicación",
        variant: "destructive",
      });
    }
  });

  // Undo report mutation
  const undoReportMutation = useMutation({
    mutationFn: async (postId: string) => {
      return apiRequest("DELETE", `/api/posts/${postId}/report`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts/reported"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Reporte cancelado",
        description: "Se ha cancelado el reporte de la publicación",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo cancelar el reporte",
        variant: "destructive",
      });
    }
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="fixed inset-0 m-auto max-w-md w-[90vw] max-h-[80vh] overflow-hidden premium-post-card z-50"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'auto'
        }}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-red-500" />
            <span>Moderación de Contenido</span>
          </DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="blocked" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="blocked" className="text-sm">
              Bloqueados
              {blockedUsers.length > 0 && (
                <Badge variant="destructive" className="ml-1 text-xs">
                  {blockedUsers.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="hidden" className="text-sm">
              Ocultos
              {hiddenPosts.length > 0 && (
                <Badge variant="secondary" className="ml-1 text-xs">
                  {hiddenPosts.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="reported" className="text-sm">
              Reportados
              {reportedPosts.length > 0 && (
                <Badge variant="outline" className="ml-1 text-xs">
                  {reportedPosts.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Blocked Users Tab */}
          <TabsContent value="blocked" className="mt-4">
            <div className="max-h-80 overflow-y-auto">
              {loadingBlocked ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg animate-pulse">
                      <div className="w-10 h-10 bg-white/10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <div className="w-24 h-4 bg-white/10 rounded" />
                        <div className="w-16 h-3 bg-white/10 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : blockedUsers.length === 0 ? (
                <div className="text-center py-8">
                  <UserX className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">No tienes usuarios bloqueados</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Los usuarios que bloquees aparecerán aquí
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {blockedUsers.map((blockedUser: any) => (
                    <div key={blockedUser.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          {blockedUser.profileImageUrl ? (
                            <AvatarImage src={blockedUser.profileImageUrl} alt={blockedUser.nombre} />
                          ) : null}
                          <AvatarFallback>
                            <User className="w-5 h-5" />
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h4 className="font-medium text-foreground">{blockedUser.nombre}</h4>
                          <p className="text-sm text-muted-foreground">
                            Bloqueado {formatDistanceToNow(new Date(blockedUser.blockedAt), { locale: es })}
                          </p>
                        </div>
                      </div>
                      
                      <Button
                        onClick={() => unblockUserMutation.mutate(blockedUser.id)}
                        disabled={unblockUserMutation.isPending}
                        variant="outline"
                        size="sm"
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                      >
                        <UserPlus className="w-4 h-4 mr-1" />
                        Desbloquear
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Hidden Posts Tab */}
          <TabsContent value="hidden" className="mt-4">
            <div className="max-h-80 overflow-y-auto">
              {loadingHidden ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg animate-pulse">
                      <div className="w-12 h-12 bg-white/10 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <div className="w-32 h-4 bg-white/10 rounded" />
                        <div className="w-24 h-3 bg-white/10 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : hiddenPosts.length === 0 ? (
                <div className="text-center py-8">
                  <EyeOff className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">No tienes publicaciones ocultas</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Las publicaciones que ocultes aparecerán aquí
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {hiddenPosts.map((post: any) => (
                    <div key={post.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-purple-600 rounded-lg flex items-center justify-center">
                          {post.imageUrl ? (
                            <img src={post.imageUrl} alt="Post" className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <p className="text-white text-xs text-center p-1 line-clamp-2">
                              {post.contenido}
                            </p>
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground">{post.autor.nombre}</h4>
                          <p className="text-sm text-muted-foreground">
                            Oculto {formatDistanceToNow(new Date(post.hiddenAt), { locale: es })}
                          </p>
                        </div>
                      </div>
                      
                      <Button
                        onClick={() => unhidePostMutation.mutate(post.id)}
                        disabled={unhidePostMutation.isPending}
                        variant="outline"
                        size="sm"
                        className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200"
                      >
                        <Eye className="w-4 h-4 mr-1" />
                        Mostrar
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Reported Posts Tab */}
          <TabsContent value="reported" className="mt-4">
            <div className="max-h-80 overflow-y-auto">
              {loadingReported ? (
                <div className="space-y-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg animate-pulse">
                      <div className="w-12 h-12 bg-white/10 rounded-lg" />
                      <div className="flex-1 space-y-2">
                        <div className="w-32 h-4 bg-white/10 rounded" />
                        <div className="w-24 h-3 bg-white/10 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : reportedPosts.length === 0 ? (
                <div className="text-center py-8">
                  <Flag className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">No tienes publicaciones reportadas</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Las publicaciones que reportes aparecerán aquí
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reportedPosts.map((post: any) => (
                    <div key={post.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-purple-600 rounded-lg flex items-center justify-center">
                          {post.imageUrl ? (
                            <img src={post.imageUrl} alt="Post" className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <p className="text-white text-xs text-center p-1 line-clamp-2">
                              {post.contenido}
                            </p>
                          )}
                        </div>
                        <div>
                          <h4 className="font-medium text-foreground">{post.autor.nombre}</h4>
                          <p className="text-sm text-muted-foreground">
                            Reportado {formatDistanceToNow(new Date(post.reportedAt), { locale: es })}
                          </p>
                        </div>
                      </div>
                      
                      <Button
                        onClick={() => undoReportMutation.mutate(post.id)}
                        disabled={undoReportMutation.isPending}
                        variant="outline"
                        size="sm"
                        className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 border-orange-200"
                      >
                        <RotateCcw className="w-4 h-4 mr-1" />
                        Cancelar
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}