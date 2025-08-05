import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { X, Camera, Image, FileText, MapPin } from "lucide-react";
import { useLocation } from "wouter";

export default function CreatePost() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    content: "",
    location: "",
    hashtags: "",
    images: [] as File[],
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: any) => {
      // In a real app, you would upload images first and get URLs
      const postData = {
        content: data.content,
        location: data.location,
        hashtags: data.hashtags.split(" ").filter((tag: string) => tag.startsWith("#")),
        imageUrl: data.images.length > 0 ? "mock-image-url" : null,
      };
      return await apiRequest("POST", "/api/posts", postData);
    },
    onSuccess: () => {
      toast({
        title: "Post compartido",
        description: "Tu post se ha compartido exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts/my-posts"] });
      setLocation("/my-feed");
    },
    onError: (error) => {
      toast({
        title: "Error al compartir post",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.content.trim()) {
      toast({
        title: "Contenido requerido",
        description: "Por favor escribe algo para compartir",
        variant: "destructive",
      });
      return;
    }
    createPostMutation.mutate(formData);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length + formData.images.length > 3) {
      toast({
        title: "Límite de imágenes",
        description: "Puedes subir máximo 3 imágenes",
        variant: "destructive",
      });
      return;
    }
    setFormData({ ...formData, images: [...formData.images, ...files] });
  };

  const removeImage = (index: number) => {
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({ ...formData, images: newImages });
  };

  const useCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In a real app, you would reverse geocode these coordinates
          setFormData({ ...formData, location: "Current Location" });
          toast({
            title: "Ubicación agregada",
            description: "Se ha agregado tu ubicación actual",
          });
        },
        (error) => {
          toast({
            title: "Error de ubicación",
            description: "No se pudo obtener tu ubicación",
            variant: "destructive",
          });
        }
      );
    }
  };

  return (
    <div className="mobile-container">
      <div className="bg-primary text-white">
        <div className="flex items-center justify-between px-6 py-4">
          <button onClick={() => setLocation("/dashboard")}>
            <X className="w-6 h-6" />
          </button>
          <h1 className="text-lg font-semibold">Share Your Work</h1>
          <div className="w-6" />
        </div>
      </div>

      <div className="px-6 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* User Info */}
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-gray-600">F</span>
            </div>
            <div>
              <p className="font-semibold text-gray-900">Frank</p>
              <p className="text-sm text-primary">Barber</p>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-2">
            <Textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="What's your latest work? Share your skills with the community..."
              rows={4}
              className="border-none resize-none text-lg"
              maxLength={500}
            />
            <div className="text-right text-sm text-gray-500">
              {formData.content.length}/500
            </div>
          </div>

          {/* Location */}
          <div className="space-y-3">
            <div className="flex items-center text-primary">
              <MapPin className="w-5 h-5 mr-2" />
              <span className="font-medium">Location (optional)</span>
              <button
                type="button"
                onClick={useCurrentLocation}
                className="ml-auto text-sm"
              >
                Use current location
              </button>
            </div>
            <Input
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Where was this work done?"
            />
          </div>

          {/* Hashtags */}
          <div className="space-y-3">
            <Label className="text-primary font-medium"># Tags (optional)</Label>
            <Input
              value={formData.hashtags}
              onChange={(e) => setFormData({ ...formData, hashtags: e.target.value })}
              placeholder="fade fresh barber haircut"
            />
            <p className="text-sm text-gray-500">
              Separate tags with spaces. # will be added automatically.
            </p>
          </div>

          {/* Image Upload */}
          <div className="space-y-3">
            <div className="flex items-center text-primary">
              <Camera className="w-5 h-5 mr-2" />
              <span className="font-medium">Photos (0/{formData.images.length})</span>
            </div>
            
            <div className="flex space-x-3">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                id="camera-upload"
              />
              <label
                htmlFor="camera-upload"
                className="flex-1 flex items-center justify-center py-3 px-4 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer hover:border-primary"
              >
                <Camera className="w-5 h-5 mr-2 text-gray-400" />
                <span className="text-gray-600">Camera</span>
              </label>
              
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="hidden"
                id="gallery-upload"
              />
              <label
                htmlFor="gallery-upload"
                className="flex-1 flex items-center justify-center py-3 px-4 border-2 border-dashed border-gray-200 rounded-lg cursor-pointer hover:border-primary"
              >
                <Image className="w-5 h-5 mr-2 text-gray-400" />
                <span className="text-gray-600">Gallery</span>
              </label>
              
              <button
                type="button"
                className="flex-1 flex items-center justify-center py-3 px-4 border-2 border-dashed border-gray-200 rounded-lg"
              >
                <FileText className="w-5 h-5 mr-2 text-gray-400" />
                <span className="text-gray-600">Files</span>
              </button>
            </div>

            {/* Image Preview */}
            {formData.images.length > 0 && (
              <div className="grid grid-cols-3 gap-2">
                {formData.images.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={URL.createObjectURL(image)}
                      alt={`Upload ${index + 1}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <Button
            type="submit"
            className="w-full bg-primary text-white py-3 rounded-xl"
            disabled={createPostMutation.isPending}
          >
            {createPostMutation.isPending ? "Sharing..." : "Share Post"}
          </Button>
        </form>
      </div>
    </div>
  );
}