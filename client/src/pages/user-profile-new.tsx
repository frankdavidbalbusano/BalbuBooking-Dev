import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Clock, Star, Share, Edit, Phone, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useAuthRequired } from "@/hooks/useAuthRequired";

interface Service {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  duracionMin: number;
  isActive: boolean;
}

interface Business {
  id: string;
  nombre: string;
  direccion: string;
  descripcion: string;
  telefono: string;
  tipoServicio: string;
  ofreceServicioDomicilio: boolean;
  radioDomicilio: number;
  imagen?: string;
}

interface Review {
  id: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface UserProfile {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: "barbero" | "duenno" | "cliente";
  profileImageUrl?: string;
  // Barber specific
  especialidades?: string;
  experiencia?: string;
  tarifa?: number;
  business?: Business;
  services?: Service[];
  // Ratings
  rating?: number;
  reviewsCount?: number;
  reviews?: Review[];
}

export default function UserProfile() {
  useAuthRequired();
  const { userId } = useParams<{ userId: string }>();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: userProfile, isLoading, error } = useQuery({
    queryKey: ["/api/users", userId],
    enabled: !!userId,
  });

  const handleShare = () => {
    if (navigator.share && userProfile) {
      navigator.share({
        title: userProfile.business?.nombre || `${userProfile.nombre}'s Profile`,
        text: `Check out ${userProfile.nombre} on Balbu`,
        url: window.location.href
      }).catch(console.error);
    } else {
      navigator.clipboard.writeText(window.location.href)
        .then(() => alert("Link copied to clipboard!"))
        .catch(() => alert("Could not copy link"));
    }
  };

  const handleCall = () => {
    const phone = userProfile?.telefono || userProfile?.business?.telefono;
    if (phone) {
      window.location.href = `tel:${phone}`;
    }
  };

  const handleMessage = () => {
    setLocation(`/chat/${userId}`);
  };

  const handleBookAppointment = () => {
    setLocation(`/book-appointment/${userId}`);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "text-yellow-500 fill-current" : "text-gray-300"
        }`}
      />
    ));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !userProfile) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Profile not found</h2>
          <p className="text-gray-600 mb-4">The user profile you're looking for doesn't exist.</p>
          <Button onClick={() => setLocation("/")} variant="outline">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const isOwnProfile = user?.id === userProfile.id;
  const canEdit = isOwnProfile && (user?.rol === "barbero" || user?.rol === "duenno") && userProfile.business;
  const canBookAppointment = !isOwnProfile && (userProfile.rol === "barbero" || userProfile.rol === "duenno");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-blue-600 text-white px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/")}
            className="mr-1 p-0 text-white hover:bg-blue-700"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <Avatar className="w-10 h-10 border-2 border-white/20">
            <AvatarImage 
              src={userProfile.profileImageUrl} 
              alt={userProfile.nombre} 
              className="object-cover"
            />
            <AvatarFallback className="bg-white/20 text-white font-bold">
              {userProfile.nombre.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <h1 className="font-semibold text-lg">
            {userProfile.nombre}
          </h1>
        </div>
        <div className="flex items-center space-x-2">
          {canEdit && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/business-profile-edit")}
              className="p-2 text-white hover:bg-blue-700"
            >
              <Edit className="w-5 h-5" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleShare}
            className="p-2 text-white hover:bg-blue-700"
          >
            <Share className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="premium-post-card pb-20">
        {/* Business Info Header */}
        {userProfile.business && (
          <div className="px-4 py-6">
            <div className="flex items-start space-x-4 mb-4">
              <Avatar className="w-16 h-16">
                <AvatarImage 
                  src={userProfile.business.imagen} 
                  alt={userProfile.business.nombre} 
                  className="object-cover"
                />
                <AvatarFallback className="bg-muted text-xl font-bold text-muted-foreground">
                  {userProfile.business.nombre.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-foreground mb-1">
                  {userProfile.business.nombre}
                </h2>
                {userProfile.rol !== "cliente" && (
                  <Badge variant="secondary" className="mb-3">
                    {userProfile.rol === "barbero" ? "Barber" : "Business Owner"}
                  </Badge>
                )}
                <div className="flex items-center space-x-1 mb-2">
                  {renderStars(Math.floor(userProfile.rating || 4.5))}
                  <span className="ml-2 text-sm font-medium text-muted-foreground">
                    {userProfile.rating || "4.5"} ({userProfile.reviewsCount || 2} reviews)
                  </span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{userProfile.business.direccion}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* About Section */}
        <div className="px-4 pb-6">
          <h3 className="text-lg font-semibold text-foreground mb-3">About</h3>
          <p className="text-muted-foreground leading-relaxed">
            {userProfile.business?.descripcion || 
             userProfile.especialidades || 
             `Specializing in classic cuts and modern styles with ${userProfile.experiencia || "10+"} years of experience.`}
          </p>
        </div>

        {/* Business Section */}
        {userProfile.business && (
          <div className="px-4 pb-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Business</h3>
            <div className="flex items-center space-x-4 bg-muted rounded-lg p-4">
              <div className="w-12 h-12 bg-background rounded-lg flex items-center justify-center overflow-hidden">
                {userProfile.business.imagen ? (
                  <img 
                    src={userProfile.business.imagen} 
                    alt={userProfile.business.nombre} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-bold text-muted-foreground text-lg">
                    {userProfile.business.nombre.substring(0, 2).toUpperCase()}
                  </span>
                )}
              </div>
              <div>
                <h4 className="font-semibold text-foreground">{userProfile.business.nombre}</h4>
                <p className="text-sm text-muted-foreground">{userProfile.business.direccion}</p>
              </div>
            </div>
          </div>
        )}

        {/* Services Section */}
        {userProfile.services && userProfile.services.length > 0 && (
          <div className="px-4 pb-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Services</h3>
            <div className="space-y-4">
              {userProfile.services.filter(s => s.isActive).map((service) => (
                <div key={service.id} className="flex items-center justify-between py-4 border-b border-border last:border-b-0">
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground mb-1">{service.nombre}</h4>
                    <p className="text-sm text-muted-foreground mb-2">{service.descripcion}</p>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{service.duracionMin} min</span>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <span className="text-lg font-bold text-blue-600">${service.precio}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="px-4 pb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">
              Reviews ({userProfile.reviewsCount || 2})
            </h3>
            {!isOwnProfile && (
              <Button variant="outline" size="sm" className="text-blue-600">
                Add Review
              </Button>
            )}
          </div>
          
          {/* Sample Reviews */}
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-muted text-muted-foreground">C1</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-medium text-foreground">Client 1</span>
                  <span className="text-sm text-muted-foreground">Jul 14, 2025</span>
                </div>
                <div className="flex items-center space-x-1 mb-2">
                  {renderStars(5)}
                </div>
                <p className="text-sm text-muted-foreground">
                  {userProfile.business?.nombre ? `${userProfile.business.nombre.split(' ')[0]} gave me the best haircut I've ever had! Highly recommend their services.` 
                   : "Great service, very professional and skilled. Will definitely come back."}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Avatar className="w-10 h-10">
                <AvatarFallback className="bg-muted text-muted-foreground">C2</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-medium text-foreground">Client 2</span>
                  <span className="text-sm text-muted-foreground">Jul 19, 2025</span>
                </div>
                <div className="flex items-center space-x-1 mb-2">
                  {renderStars(4)}
                </div>
                <p className="text-sm text-muted-foreground">
                  Great service, very professional and skilled. Will definitely come back.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="px-4 pb-6">
          <h3 className="text-lg font-semibold text-foreground mb-4">Contact</h3>
          <div className="space-y-3">
            {(userProfile.telefono || userProfile.business?.telefono) && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Phone</span>
                <span className="font-medium text-foreground">{userProfile.telefono || userProfile.business?.telefono}</span>
              </div>
            )}
            {userProfile.business?.ofreceServicioDomicilio && (
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Home Service</span>
                <span className="font-medium text-green-600">Available</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {!isOwnProfile && (
          <div className="px-4 pb-6">
            {canBookAppointment && (
              <Button 
                onClick={handleBookAppointment}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white mb-4"
                size="lg"
              >
                Book Appointment
              </Button>
            )}
            <div className="grid grid-cols-2 gap-3">
              <Button 
                onClick={handleCall}
                variant="outline" 
                className="flex items-center justify-center space-x-2"
                disabled={!userProfile.telefono && !userProfile.business?.telefono}
              >
                <Phone className="w-4 h-4" />
                <span>Call</span>
              </Button>
              <Button 
                onClick={handleMessage}
                variant="outline" 
                className="flex items-center justify-center space-x-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}