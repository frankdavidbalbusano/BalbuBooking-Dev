import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Camera, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function CreatePost() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);

  // Redirect if not authenticated or not barber/owner
  if (!user || (user.rol !== "barbero" && user.rol !== "duenno")) {
    setLocation("/");
    return null;
  }

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setUploadProgress(0);
    
    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 100);

      // Create post data
      const postData = {
        content: content.trim(),
        imageUrls: selectedImage && imagePreview ? [imagePreview] : []
      };

      // Call API to create post
      const response = await apiRequest("POST", "/api/posts", postData);
      
      if (response.ok) {
        // Complete progress
        clearInterval(progressInterval);
        setUploadProgress(100);
        
        // Show success overlay
        setShowSuccess(true);
        
        // Invalidate posts query to refresh the feed
        queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
        
        // Reset form
        setContent("");
        setSelectedImage(null);
        setImagePreview(null);
        
        // Show success for 2 seconds, then navigate
        setTimeout(() => {
          setShowSuccess(false);
          setLocation("/");
        }, 2000);
      }
    } catch (error) {
      console.error("Error creating post:", error);
      toast({
        title: "Error al publicar",
        description: "No se pudo publicar tu post. Intenta de nuevo.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="app-background min-h-screen">
      {/* Header */}
      <div className="bg-black border-b border-gray-600 px-6 py-4 flex items-center relative">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLocation("/")}
          className="mr-3 p-0 text-white hover:bg-gray-800"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="font-semibold text-lg text-white">Create Post</h1>
        
        {/* Instagram-style Progress Bar */}
        {isSubmitting && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-200">
            <div 
              className="h-full bg-blue-500 transition-all duration-300 ease-out"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        )}
      </div>

      <div className="px-6 py-6 pb-32">
        <Card className="app-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Avatar className="w-10 h-10">
                <AvatarImage src={user.profileImageUrl} alt={user.nombre} />
                <AvatarFallback className="bg-muted">
                  <User className="w-5 h-5 app-text-muted" />
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-semibold app-text-primary">{user.nombre}</h3>
                <p className="text-sm app-text-secondary capitalize">{user.rol}</p>
              </div>
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Content */}
              <div>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="¿Qué quieres compartir con tu comunidad?"
                  className="min-h-[120px] resize-none app-card app-text-primary placeholder:app-text-muted border-gray-600 focus:border-blue-500"
                  maxLength={500}
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-xs app-text-muted">
                    {content.length}/500 caracteres
                  </span>
                </div>
              </div>

              {/* Image Upload */}
              <div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="flex items-center justify-center w-full p-4 border-2 border-dashed border-gray-600 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-900/30 transition-colors"
                >
                  <div className="text-center">
                    <Camera className="w-8 h-8 app-text-muted mx-auto mb-2" />
                    <p className="text-sm app-text-secondary">
                      Agregar imagen
                    </p>
                    <p className="text-xs app-text-muted">
                      PNG, JPG hasta 10MB
                    </p>
                  </div>
                </label>
              </div>

              {/* Image Preview */}
              {imagePreview && (
                <div className="relative">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full rounded-lg max-h-64 object-cover"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      setSelectedImage(null);
                      setImagePreview(null);
                    }}
                    className="absolute top-2 right-2"
                  >
                    Eliminar
                  </Button>
                </div>
              )}

              {/* Fixed Bottom Button */}
              <div className="fixed bottom-20 left-4 right-4 z-10">
                <Button
                  type="submit"
                  disabled={!content.trim() || isSubmitting}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl shadow-lg"
                >
                  {isSubmitting ? "Publicando..." : "Publicar"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Success Overlay - Instagram style */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="app-card rounded-lg p-8 max-w-sm mx-4 text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold app-text-primary mb-2">
              ¡Post Publicado!
            </h3>
            <p className="app-text-secondary">
              Tu post ya está visible en el feed
            </p>
          </div>
        </div>
      )}
    </div>
  );
}