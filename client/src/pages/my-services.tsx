import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Scissors, Clock, DollarSign, Edit, Trash2 } from "lucide-react";
import { useLocation } from "wouter";

interface Service {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  duracionMin: number;
  isActive: boolean;
}

export default function MyServices() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    precio: "",
    duracion: "",
    activo: true,
  });

  const { data: services = [], isLoading } = useQuery<Service[]>({
    queryKey: ["/api/services/my-services"],
  });

  const createServiceMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/services", {
        ...data,
        precio: parseFloat(data.precio),
        duracion: parseInt(data.duracion),
      });
    },
    onSuccess: () => {
      toast({
        title: "Servicio creado",
        description: "El servicio se ha creado exitosamente",
      });
      setShowCreateForm(false);
      setFormData({ nombre: "", descripcion: "", precio: "", duracion: "", activo: true });
      queryClient.invalidateQueries({ queryKey: ["/api/services/my-services"] });
    },
    onError: (error) => {
      toast({
        title: "Error al crear servicio",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateServiceMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PUT", `/api/services/${id}`, {
        ...data,
        precio: parseFloat(data.precio),
        duracion: parseInt(data.duracion),
      });
    },
    onSuccess: () => {
      toast({
        title: "Servicio actualizado",
        description: "El servicio se ha actualizado exitosamente",
      });
      setEditingService(null);
      setFormData({ nombre: "", descripcion: "", precio: "", duracion: "", activo: true });
      queryClient.invalidateQueries({ queryKey: ["/api/services/my-services"] });
    },
    onError: (error) => {
      toast({
        title: "Error al actualizar servicio",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (serviceId: string) => {
      return await apiRequest("DELETE", `/api/services/${serviceId}`);
    },
    onSuccess: () => {
      toast({
        title: "Servicio eliminado",
        description: "El servicio se ha eliminado exitosamente",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/services/my-services"] });
    },
    onError: (error) => {
      toast({
        title: "Error al eliminar servicio",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingService) {
      updateServiceMutation.mutate({ id: editingService.id, data: formData });
    } else {
      createServiceMutation.mutate(formData);
    }
  };

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setFormData({
      nombre: service.nombre,
      descripcion: service.descripcion || "",
      precio: service.precio.toString(),
      duracion: service.duracionMin.toString(),
      activo: service.isActive
      precio: service.precio.toString(),
      duracion: service.duracion.toString(),
      activo: service.activo,
    });
    setShowCreateForm(true);
  };

  const handleDelete = (serviceId: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar este servicio?")) {
      deleteServiceMutation.mutate(serviceId);
    }
  };

  const resetForm = () => {
    setShowCreateForm(false);
    setEditingService(null);
    setFormData({ nombre: "", descripcion: "", precio: "", duracion: "", activo: true });
  };

  if (isLoading) {
    return (
      <div className="mobile-container flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="mobile-container">
      <div className="px-6 py-4 pb-32">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <button
              onClick={() => setLocation("/profile")}
              className="mr-4"
            >
              <ArrowLeft className="w-6 h-6 text-primary" />
            </button>
            <h1 className="text-lg font-semibold">Mis Servicios</h1>
          </div>
          {!showCreateForm && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="p-2 text-primary"
            >
              <Plus className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Create/Edit Form */}
        {showCreateForm && (
          <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">
                {editingService ? "Editar Servicio" : "Crear Servicio"}
              </h2>
              <button
                onClick={resetForm}
                className="text-gray-500"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nombre">Nombre del Servicio</Label>
                <Input
                  id="nombre"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Ej: Corte de Cabello"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="descripcion">Descripción (Opcional)</Label>
                <Textarea
                  id="descripcion"
                  value={formData.descripcion}
                  onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })}
                  placeholder="Describe tu servicio..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="precio">Precio ($)</Label>
                  <Input
                    id="precio"
                    type="number"
                    step="0.01"
                    value={formData.precio}
                    onChange={(e) => setFormData({ ...formData, precio: e.target.value })}
                    placeholder="25.00"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duracion">Duración (min)</Label>
                  <Input
                    id="duracion"
                    type="number"
                    value={formData.duracion}
                    onChange={(e) => setFormData({ ...formData, duracion: e.target.value })}
                    placeholder="30"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="activo">Servicio Activo</Label>
                <Switch
                  id="activo"
                  checked={formData.activo}
                  onCheckedChange={(checked) => setFormData({ ...formData, activo: checked })}
                />
              </div>

              <div className="flex space-x-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={createServiceMutation.isPending || updateServiceMutation.isPending}
                >
                  {editingService ? "Actualizar" : "Crear Servicio"}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Services List */}
        {services.length === 0 && !showCreateForm ? (
          <div className="text-center py-12">
            <Scissors className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No tienes servicios</h3>
            <p className="text-gray-600 mb-6">
              Crea tu primer servicio para que los clientes puedan reservar contigo
            </p>
            <Button
              onClick={() => setShowCreateForm(true)}
              className="bg-primary text-white"
            >
              Crear Servicio
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {services.map((service: Service) => (
              <div
                key={service.id}
                className="bg-white rounded-xl border border-gray-200 p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">
                      {service.nombre}
                    </h3>
                    {service.descripcion && (
                      <p className="text-sm text-gray-600 mb-2">
                        {service.descripcion}
                      </p>
                    )}
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleEdit(service)}
                      className="p-1 text-gray-400 hover:text-primary"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(service.id)}
                      className="p-1 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 mr-1" />
                      <span>${service.precio}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>{service.duracionMin} min</span>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs ${
                    service.isActive 
                      ? "bg-green-100 text-green-800" 
                      : "bg-gray-100 text-gray-600"
                  }`}>
                    {service.isActive ? "Activo" : "Inactivo"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Extra bottom padding to ensure content is visible above navigation */}
        <div className="h-32"></div>
      </div>
    </div>
  );
}