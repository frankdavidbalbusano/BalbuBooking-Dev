import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Scissors, Sparkles, Crown, Plus, Check, Clock } from "lucide-react";

interface ServiceTemplate {
  id: string;
  name: string;
  description: string;
  suggestedPrice: number;
  suggestedDuration: number;
  icon: React.ComponentType<{ className?: string }>;
  category: string;
}

const serviceTemplates: ServiceTemplate[] = [
  {
    id: "corte-clasico",
    name: "Corte Clásico",
    description: "Corte de cabello tradicional con tijeras y maquinilla",
    suggestedPrice: 15,
    suggestedDuration: 30,
    icon: Scissors,
    category: "Cortes"
  },
  {
    id: "corte-fade",
    name: "Fade Cut",
    description: "Corte degradado moderno con diferentes niveles",
    suggestedPrice: 20,
    suggestedDuration: 45,
    icon: Sparkles,
    category: "Cortes"
  },
  {
    id: "arreglo-barba",
    name: "Arreglo de Barba",
    description: "Recorte y arreglo profesional de barba",
    suggestedPrice: 12,
    suggestedDuration: 25,
    icon: Scissors,
    category: "Barba"
  },
  {
    id: "corte-barba",
    name: "Corte + Barba",
    description: "Servicio completo de corte de cabello y arreglo de barba",
    suggestedPrice: 25,
    suggestedDuration: 60,
    icon: Crown,
    category: "Combo"
  },
  {
    id: "lavado-corte",
    name: "Lavado + Corte",
    description: "Lavado de cabello con champú profesional y corte",
    suggestedPrice: 18,
    suggestedDuration: 40,
    icon: Sparkles,
    category: "Combo"
  },
  {
    id: "afeitado-clasico",
    name: "Afeitado Clásico",
    description: "Afeitado tradicional con navaja y toallas calientes",
    suggestedPrice: 15,
    suggestedDuration: 30,
    icon: Scissors,
    category: "Barba"
  }
];

interface ServiceTemplateSelectorProps {
  onSelectTemplate: (template: ServiceTemplate) => void;
  onCustomService: () => void;
  onBack: () => void;
}

export default function ServiceTemplateSelector({ 
  onSelectTemplate, 
  onCustomService, 
  onBack 
}: ServiceTemplateSelectorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const categories = Array.from(new Set(serviceTemplates.map(t => t.category)));

  const handleSelectTemplate = (template: ServiceTemplate) => {
    setSelectedTemplate(template.id);
    setTimeout(() => {
      onSelectTemplate(template);
    }, 200);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="mr-3 p-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Agregar Servicio</h1>
            <p className="text-sm text-gray-600">Elige una opción predefinida o crea un servicio personalizado</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-6 pb-32">
        {/* Custom Service Option */}
        <Card 
          className="mb-6 cursor-pointer hover:shadow-md transition-all border-2 border-dashed border-gray-300 hover:border-blue-400"
          onClick={onCustomService}
        >
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Plus className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">Crear Servicio Personalizado</h3>
                <p className="text-sm text-gray-600">Define tu propio servicio desde cero</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Service Templates by Category */}
        {categories.map(category => (
          <div key={category} className="mb-8">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">{category}</h2>
            <div className="grid grid-cols-1 gap-4">
              {serviceTemplates
                .filter(template => template.category === category)
                .map(template => {
                  const IconComponent = template.icon;
                  const isSelected = selectedTemplate === template.id;
                  
                  return (
                    <Card 
                      key={template.id}
                      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                        isSelected 
                          ? 'border-blue-500 bg-blue-50 scale-95' 
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => handleSelectTemplate(template)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            isSelected 
                              ? 'bg-blue-500 text-white' 
                              : 'bg-gray-100 text-gray-600'
                          }`}>
                            {isSelected ? (
                              <Check className="w-6 h-6" />
                            ) : (
                              <IconComponent className="w-6 h-6" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <h3 className="font-semibold text-gray-900">{template.name}</h3>
                              <Badge variant="secondary" className="text-xs">
                                ${template.suggestedPrice}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <span className="flex items-center">
                                <Clock className="w-3 h-3 mr-1" />
                                {template.suggestedDuration} min
                              </span>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}