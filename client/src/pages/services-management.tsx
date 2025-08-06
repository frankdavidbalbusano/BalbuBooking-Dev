import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Edit, Trash2, Clock, DollarSign } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ServiceTemplateSelector from "@/components/service-template-selector";

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number;
  active: boolean;
}

interface ServiceTemplate {
  id: string;
  name: string;
  description: string;
  suggestedPrice: number;
  suggestedDuration: number;
  icon: React.ComponentType<{ className?: string }>;
  category: string;
}

export default function ServicesManagement() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showTemplateSelector, setShowTemplateSelector] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    price: "",
    duration: "",
    active: true,
  });

  // Load services
  const { data: services, isLoading } = useQuery({
    queryKey: ["/api/my-services"],
  });

  // Add/Edit service mutation
  const saveServiceMutation = useMutation({
    mutationFn: async (data: any) => {
      if (editingService) {
        return await apiRequest("PUT", `/api/services/${editingService.id}`, data);
      } else {
        return await apiRequest("POST", "/api/services", data);
      }
    },
    onSuccess: () => {
      toast({
        title: editingService ? "Servicio actualizado" : "Servicio agregado",
        description: "Los cambios se han guardado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/my-services"] });
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo guardar el servicio",
        variant: "destructive",
      });
    },
  });

  // Delete service mutation
  const deleteServiceMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      return await apiRequest("DELETE", `/api/services/${serviceId}`);
    },
    onSuccess: () => {
      toast({
        title: "Servicio eliminado",
        description: "El servicio se ha eliminado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/my-services"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo eliminar el servicio",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setServiceForm({
      name: "",
      description: "",
      price: "",
      duration: "",
      active: true,
    });
    setEditingService(null);
    setShowAddDialog(false);
    setShowTemplateSelector(false);
  };

  const handleSelectTemplate = (template: ServiceTemplate) => {
    setServiceForm({
      name: template.name,
      description: template.description,
      price: template.suggestedPrice.toString(),
      duration: template.suggestedDuration.toString(),
      active: true,
    });
    setShowTemplateSelector(false);
    setShowAddDialog(true);
  };

  const handleAddServiceClick = () => {
    setShowTemplateSelector(true);
  };

  const handleCustomService = () => {
    setServiceForm({
      name: "",
      description: "",
      price: "",
      duration: "",
      active: true,
    });
    setShowTemplateSelector(false);
    setShowAddDialog(true);
  };

  const handleSaveService = () => {
    if (!serviceForm.name || !serviceForm.price || !serviceForm.duration) {
      toast({
        title: "Error",
        description: "Por favor completa todos los campos requeridos",
        variant: "destructive",
      });
      return;
    }

    const data = {
      name: serviceForm.name,
      description: serviceForm.description,
      price: parseFloat(serviceForm.price),
      duration: parseInt(serviceForm.duration),
      active: serviceForm.active,
    };

    saveServiceMutation.mutate(data);
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      description: service.description,
      price: service.price.toString(),
      duration: service.duration.toString(),
      active: service.active,
    });
    setShowAddDialog(true);
  };

  const handleDeleteService = (serviceId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar este servicio?")) {
      deleteServiceMutation.mutate(serviceId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  // Show template selector when adding a new service
  if (showTemplateSelector) {
    return (
      <ServiceTemplateSelector
        onSelectTemplate={handleSelectTemplate}
        onCustomService={handleCustomService}
        onBack={() => setShowTemplateSelector(false)}
      />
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
          <h1 className="text-lg font-semibold">Mis Servicios</h1>
          <Button 
            size="sm" 
            className="bg-blue-600 hover:bg-blue-700"
            onClick={handleAddServiceClick}
          >
            <Plus className="w-4 h-4 mr-2" />
            Agregar
          </Button>
        </div>
      </div>

      {/* Service Form Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="w-80">
          <DialogHeader>
            <DialogTitle>
              {editingService ? "Editar Servicio" : "Nuevo Servicio"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Nombre del Servicio</Label>
              <Input
                id="name"
                value={serviceForm.name}
                onChange={(e) => setServiceForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ej: Corte de Cabello"
              />
            </div>
            <div>
              <Label htmlFor="description">Descripción</Label>
              <Textarea
                id="description"
                value={serviceForm.description}
                onChange={(e) => setServiceForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe el servicio..."
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="price">Precio ($)</Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  value={serviceForm.price}
                  onChange={(e) => setServiceForm(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="25.00"
                />
              </div>
              <div>
                <Label htmlFor="duration">Duración (min)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={serviceForm.duration}
                  onChange={(e) => setServiceForm(prev => ({ ...prev, duration: e.target.value }))}
                  placeholder="30"
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <Label>Servicio Activo</Label>
              <Switch
                checked={serviceForm.active}
                onCheckedChange={(checked) => setServiceForm(prev => ({ ...prev, active: checked }))}
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={resetForm}>
                Cancelar
              </Button>
              <Button 
                onClick={handleSaveService}
                disabled={saveServiceMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {editingService ? "Actualizar" : "Agregar"} Servicio
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="max-w-md mx-auto p-4 pb-32">
        {/* Summary Stats */}
        <Card className="mb-4">
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">{Array.isArray(services) ? services.length : 0}</div>
                <div className="text-sm text-gray-500">Total</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {Array.isArray(services) ? services.filter((s: Service) => s.active).length : 0}
                </div>
                <div className="text-sm text-gray-500">Activos</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-600">
                  {Array.isArray(services) ? services.filter((s: Service) => !s.active).length : 0}
                </div>
                <div className="text-sm text-gray-500">Inactivos</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services List */}
        <div className="space-y-4">
          {Array.isArray(services) && services.map((service: Service) => (
            <Card key={service.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-gray-900">{service.name}</h3>
                      <Badge 
                        variant={service.active ? 'default' : 'secondary'}
                        className={service.active ? 'bg-green-100 text-green-700' : ''}
                      >
                        {service.active ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                    
                    {service.description && (
                      <p className="text-sm text-gray-600 mb-3">{service.description}</p>
                    )}

                    <div className="flex items-center space-x-4 mb-3">
                      <div className="flex items-center text-sm text-gray-600">
                        <DollarSign className="w-4 h-4 mr-1" />
                        ${service.price}
                      </div>
                      <div className="flex items-center text-sm text-gray-600">
                        <Clock className="w-4 h-4 mr-1" />
                        {service.duration} min
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEditService(service)}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Editar
                      </Button>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteService(service.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 ml-2"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {Array.isArray(services) && services.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <DollarSign className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 mb-2">No hay servicios</h3>
                <p className="text-gray-500 mb-4">
                  Agrega tu primer servicio para que los clientes puedan agendar citas contigo.
                </p>
                <Button 
                  onClick={() => setShowAddDialog(true)}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Primer Servicio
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