import { useState } from "react";
import BottomNavOption1 from "@/components/bottom-nav-option1";
import BottomNavOption2 from "@/components/bottom-nav-option2";
import BottomNavOption3 from "@/components/bottom-nav-option3";
import { Button } from "@/components/ui/button";

export default function NavDemo() {
  const [selectedOption, setSelectedOption] = useState<1 | 2 | 3>(1);
  
  // Track active tab state from the selected navigation option
  const getCurrentTabName = () => {
    // This will be updated by the child components
    const demoLocation = "/"; // Default to home
    const tabNames = {
      "/": "Inicio",
      "/appointments": "Citas", 
      "/dashboard": "Dashboard",
      "/chat": "Chat",
      "/profile": "Perfil"
    };
    return tabNames[demoLocation as keyof typeof tabNames] || "Inicio";
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6 text-center">
          Elige tu Navegación Favorita
        </h1>
        
        <div className="space-y-4 mb-8">
          <Button
            onClick={() => setSelectedOption(1)}
            variant={selectedOption === 1 ? "default" : "outline"}
            className="w-full"
          >
            Opción 1: Círculo Azul Suave con Escalado Suave
          </Button>
          
          <Button
            onClick={() => setSelectedOption(2)}
            variant={selectedOption === 2 ? "default" : "outline"}
            className="w-full"
          >
            Opción 2: Círculo Azul Vibrante con Bounce
          </Button>
          
          <Button
            onClick={() => setSelectedOption(3)}
            variant={selectedOption === 3 ? "default" : "outline"}
            className="w-full"
          >
            Opción 3: Círculo con Gradiente Azul y Glow Effect
          </Button>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Descripción de la opción {selectedOption}:</h2>
          
          {selectedOption === 1 && (
            <div className="space-y-2">
              <p><strong>Estilo:</strong> Minimalista y elegante</p>
              <p><strong>Círculo:</strong> Azul claro suave (blue-100) con opacity 60%</p>
              <p><strong>Animación:</strong> Escalado suave (scale-110) + pulse suave</p>
              <p><strong>Color activo:</strong> blue-600</p>
              <p><strong>Efecto:</strong> Transiciones suaves de 300ms</p>
            </div>
          )}
          
          {selectedOption === 2 && (
            <div className="space-y-2">
              <p><strong>Estilo:</strong> Dinámico y llamativo</p>
              <p><strong>Círculo:</strong> Azul más vibrante (blue-200) con sombra</p>
              <p><strong>Animación:</strong> Escalado mayor (scale-125) + bounce animation</p>
              <p><strong>Color activo:</strong> blue-700</p>
              <p><strong>Efecto:</strong> Bounce effect con sombra azul</p>
            </div>
          )}
          
          {selectedOption === 3 && (
            <div className="space-y-2">
              <p><strong>Estilo:</strong> Moderno con efectos premium</p>
              <p><strong>Círculo:</strong> Gradiente azul (blue-100 a blue-300)</p>
              <p><strong>Animación:</strong> Escalado medio (scale-115) + glow effect</p>
              <p><strong>Color activo:</strong> blue-700 con drop-shadow</p>
              <p><strong>Efecto:</strong> Doble capa con blur y gradiente</p>
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-4">
            Navega entre los tabs de abajo para ver la animación del tab activo
          </p>
          <p className="text-sm text-gray-500 mb-4">
            La navegación actualmente mostrada es la <strong>Opción {selectedOption}</strong>
          </p>
          
          {/* Current active tab indicator */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Tab activo:</strong> {getCurrentTabName()}
            </p>
          </div>
        </div>
      </div>

      {/* Render the selected navigation option */}
      {selectedOption === 1 && <BottomNavOption1 />}
      {selectedOption === 2 && <BottomNavOption2 />}
      {selectedOption === 3 && <BottomNavOption3 />}
    </div>
  );
}