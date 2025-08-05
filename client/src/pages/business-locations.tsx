import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Plus, MapPin, Edit, Trash2, Users } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface BusinessLocation {
  id: string;
  name: string;
  address: string;
  phone: string;
  activeBarbers: number;
  status: "active" | "inactive";
}

export default function BusinessLocations() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [newLocation, setNewLocation] = useState({
    name: "",
    address: "",
    phone: "",
  });

  // Load business locations
  const { data: locations, isLoading } = useQuery({
    queryKey: ["/api/business-locations"],
  });

  // Add location mutation
  const addLocationMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/business-locations", data);
    },
    onSuccess: () => {
      toast({
        title: "Locación agregada",
        description: "La nueva locación se ha creado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/business-locations"] });
      setShowAddDialog(false);
      setNewLocation({ name: "", address: "", phone: "" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo agregar la locación",
        variant: "destructive",
      });
    },
  });

  // Delete location mutation
  const deleteLocationMutation = useMutation({
    mutationFn: async (locationId: string) => {
      return await apiRequest("DELETE", `/api/business-locations/${locationId}`);
    },
    onSuccess: () => {
      toast({
        title: "Locación eliminada",
        description: "La locación se ha eliminado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/business-locations"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo eliminar la locación",
        variant: "destructive",
      });
    },
  });

  const handleAddLocation = () => {
    if (!newLocation.name || !newLocation.address) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos requeridos",
        variant: "destructive",
      });
      return;
    }
    addLocationMutation.mutate(newLocation);
  };

  const handleDeleteLocation = (locationId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar esta locación?")) {
      deleteLocationMutation.mutate(locationId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.history.back()}
            className="p-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold">Mis Locaciones</h1>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Agregar
              </Button>
            </DialogTrigger>
            <DialogContent className="w-80">
              <DialogHeader>
                <DialogTitle>Nueva Locación</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Nombre de la Locación</Label>
                  <Input
                    id="name"
                    value={newLocation.name}
                    onChange={(e) => setNewLocation(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ej: Barbería Centro"
                  />
                </div>
                <div>
                  <Label htmlFor="address">Dirección</Label>
                  <Input
                    id="address"
                    value={newLocation.address}
                    onChange={(e) => setNewLocation(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="Calle Principal 123"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    value={newLocation.phone}
                    onChange={(e) => setNewLocation(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+1 234 567 8900"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                    Cancelar
                  </Button>
                  <Button 
                    onClick={handleAddLocation}
                    disabled={addLocationMutation.isPending}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    Agregar Locación
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="max-w-md mx-auto p-4 pb-32">
        {/* Summary Stats */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="grid grid-cols-2 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{Array.isArray(locations) ? locations.length : 0}</div>
                <div className="text-sm text-gray-500">Locaciones</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {Array.isArray(locations) ? locations.reduce((acc: number, loc: BusinessLocation) => acc + loc.activeBarbers, 0) : 0}
                </div>
                <div className="text-sm text-gray-500">Barberos Activos</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Locations List */}
        <div className="space-y-4">
          {Array.isArray(locations) && locations.map((location: BusinessLocation) => (
            <Card key={location.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-gray-900">{location.name}</h3>
                      <Badge 
                        variant={location.status === 'active' ? 'default' : 'secondary'}
                        className={location.status === 'active' ? 'bg-green-100 text-green-700' : ''}
                      >
                        {location.status === 'active' ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                    
                    <div className="space-y-1 mb-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        {location.address}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Users className="w-4 h-4 mr-2" />
                        {location.activeBarbers} barbero{location.activeBarbers !== 1 ? 's' : ''} activo{location.activeBarbers !== 1 ? 's' : ''}
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLocation(`/business-management/${location.id}`)}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Editar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setLocation(`/location-staff/${location.id}`)}
                        className="flex-1"
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Personal
                      </Button>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteLocation(location.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {Array.isArray(locations) && locations.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">No hay locaciones</h3>
                <p className="text-gray-500 mb-4">
                  Agrega tu primera locación para comenzar a gestionar tu red de barberías.
                </p>
                <Button 
                  onClick={() => setShowAddDialog(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Primera Locación
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
        
        {/* Extra bottom padding to ensure content is visible above navigation */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}