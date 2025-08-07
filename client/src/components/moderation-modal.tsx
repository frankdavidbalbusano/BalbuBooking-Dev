import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Shield, 
  UserX, 
  AlertTriangle, 
  Eye, 
  UserPlus, 
  User,
  Clock,
  Ban
} from "lucide-react";

interface ModerationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModerationModal({ isOpen, onClose }: ModerationModalProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("blocked");

  // Fetch blocked users
  const { data: blockedUsers = [] } = useQuery({
    queryKey: ["/api/users/blocked"],
    enabled: isOpen
  }) as { data: any[] };

  // Fetch reported posts
  const { data: reportedPosts = [] } = useQuery({
    queryKey: ["/api/posts/reported"],
    enabled: isOpen
  }) as { data: any[] };

  // Fetch hidden posts
  const { data: hiddenPosts = [] } = useQuery({
    queryKey: ["/api/posts/hidden"],
    enabled: isOpen
  }) as { data: any[] };

  const handleUnblockUser = async (userId: string, userName: string) => {
    try {
      await apiRequest("DELETE", `/api/users/${userId}/block`);
      queryClient.invalidateQueries({ queryKey: ["/api/users/blocked"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Usuario desbloqueado",
        description: `${userName} ha sido desbloqueado`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo desbloquear el usuario",
        variant: "destructive",
      });
    }
  };

  const handleUnhidePost = async (postId: string) => {
    try {
      await apiRequest("DELETE", `/api/posts/${postId}/hide`);
      queryClient.invalidateQueries({ queryKey: ["/api/posts/hidden"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Post restaurado",
        description: "El post ha sido restaurado a tu feed",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo restaurar el post",
        variant: "destructive",
      });
    }
  };

  const handleUndoReport = async (postId: string) => {
    try {
      await apiRequest("DELETE", `/api/posts/${postId}/report`);
      queryClient.invalidateQueries({ queryKey: ["/api/posts/reported"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      toast({
        title: "Reporte retirado",
        description: "Has retirado tu reporte de este post",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo retirar el reporte",
        variant: "destructive",
      });
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Hace unos minutos';
    if (diffInHours < 24) return `Hace ${diffInHours}h`;
    const diffInDays = Math.floor(diffInHours / 24);
    return `Hace ${diffInDays}d`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg premium-post-card max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-red-500" />
            <span>Moderación de Contenido</span>
          </DialogTitle>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="blocked" className="flex items-center space-x-2">
              <UserX className="w-4 h-4" />
              <span>Bloqueados</span>
              {blockedUsers.length > 0 && (
                <Badge variant="destructive" className="ml-1">
                  {blockedUsers.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="hidden" className="flex items-center space-x-2">
              <Eye className="w-4 h-4" />
              <span>Ocultos</span>
              {hiddenPosts.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {hiddenPosts.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="reported" className="flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4" />
              <span>Reportados</span>
              {reportedPosts.length > 0 && (
                <Badge variant="outline" className="ml-1">
                  {reportedPosts.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>
          
          <div className="max-h-96 overflow-y-auto mt-4">
            <TabsContent value="blocked">
              {blockedUsers.length === 0 ? (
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
                    <Card key={blockedUser.id} className="premium-post-card">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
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
                              <p className="text-sm text-muted-foreground">@{blockedUser.nombre.toLowerCase().replace(/\s+/g, '')}</p>
                              <div className="flex items-center text-xs text-muted-foreground mt-1">
                                <Ban className="w-3 h-3 mr-1" />
                                <span>Bloqueado {formatTimeAgo(blockedUser.blockedAt || new Date().toISOString())}</span>
                              </div>
                            </div>
                          </div>
                          
                          <Button
                            onClick={() => handleUnblockUser(blockedUser.id, blockedUser.nombre)}
                            variant="outline"
                            size="sm"
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                          >
                            <UserPlus className="w-4 h-4 mr-1" />
                            Desbloquear
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="hidden">
              {hiddenPosts.length === 0 ? (
                <div className="text-center py-8">
                  <Eye className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">No tienes posts ocultos</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Los posts que ocultes aparecerán aquí
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {hiddenPosts.map((post: any) => (
                    <Card key={post.id} className="premium-post-card">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <Avatar className="w-8 h-8">
                                {post.autor?.profileImageUrl ? (
                                  <AvatarImage src={post.autor.profileImageUrl} alt={post.autor.nombre} />
                                ) : null}
                                <AvatarFallback>
                                  <User className="w-4 h-4" />
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h5 className="font-medium text-sm text-foreground">{post.autor?.nombre}</h5>
                                <div className="flex items-center text-xs text-muted-foreground">
                                  <Clock className="w-3 h-3 mr-1" />
                                  <span>Oculto {formatTimeAgo(post.hiddenAt || new Date().toISOString())}</span>
                                </div>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{post.contenido}</p>
                          </div>
                          
                          <Button
                            onClick={() => handleUnhidePost(post.id)}
                            variant="outline"
                            size="sm"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200 ml-3"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            Mostrar
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="reported">
              {reportedPosts.length === 0 ? (
                <div className="text-center py-8">
                  <AlertTriangle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500">No has reportado ningún post</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Los posts que reportes aparecerán aquí
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {reportedPosts.map((post: any) => (
                    <Card key={post.id} className="premium-post-card">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <Avatar className="w-8 h-8">
                                {post.autor?.profileImageUrl ? (
                                  <AvatarImage src={post.autor.profileImageUrl} alt={post.autor.nombre} />
                                ) : null}
                                <AvatarFallback>
                                  <User className="w-4 h-4" />
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <h5 className="font-medium text-sm text-foreground">{post.autor?.nombre}</h5>
                                <div className="flex items-center text-xs text-muted-foreground">
                                  <AlertTriangle className="w-3 h-3 mr-1" />
                                  <span>Reportado {formatTimeAgo(post.reportedAt || new Date().toISOString())}</span>
                                </div>
                              </div>
                            </div>
                            <p className="text-sm text-muted-foreground truncate">{post.contenido}</p>
                            <Badge variant="destructive" className="mt-2">
                              Reportado por contenido inapropiado
                            </Badge>
                          </div>
                          
                          <Button
                            onClick={() => handleUndoReport(post.id)}
                            variant="outline"
                            size="sm"
                            className="text-orange-600 hover:text-orange-700 hover:bg-orange-50 border-orange-200 ml-3"
                          >
                            <AlertTriangle className="w-4 h-4 mr-1" />
                            Retirar
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}