import { useState } from "react";
import BottomNavOption1 from "@/components/bottom-nav-option1";
import BottomNavOption2 from "@/components/bottom-nav-option2";
import BottomNavOption3 from "@/components/bottom-nav-option3";
import { Button } from "@/components/ui/button";

export default function NavDemo() {
  const [selectedOption, setSelectedOption] = useState<1 | 2 | 3>(1);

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
            Opción 1: Círculo Verde Suave con Escalado Suave
          </Button>
          
          <Button
            onClick={() => setSelectedOption(2)}
            variant={selectedOption === 2 ? "default" : "outline"}
            className="w-full"
          >
            Opción 2: Círculo Verde Vibrante con Bounce
          </Button>
          
          <Button
            onClick={() => setSelectedOption(3)}
            variant={selectedOption === 3 ? "default" : "outline"}
            className="w-full"
          >
            Opción 3: Círculo con Gradiente y Glow Effect
          </Button>
        </div>

        <div className="bg-white rounded-lg p-6 shadow-sm">
          <h2 className="text-lg font-semibold mb-4">Descripción de la opción {selectedOption}:</h2>
          
          {selectedOption === 1 && (
            <div className="space-y-2">
              <p><strong>Estilo:</strong> Minimalista y elegante</p>
              <p><strong>Círculo:</strong> Verde claro suave (emerald-100) con opacity 60%</p>
              <p><strong>Animación:</strong> Escalado suave (scale-110) + pulse suave</p>
              <p><strong>Color activo:</strong> emerald-600</p>
              <p><strong>Efecto:</strong> Transiciones suaves de 300ms</p>
            </div>
          )}
          
          {selectedOption === 2 && (
            <div className="space-y-2">
              <p><strong>Estilo:</strong> Dinámico y llamativo</p>
              <p><strong>Círculo:</strong> Verde más vibrante (emerald-200) con sombra</p>
              <p><strong>Animación:</strong> Escalado mayor (scale-125) + bounce animation</p>
              <p><strong>Color activo:</strong> emerald-700</p>
              <p><strong>Efecto:</strong> Bounce effect con sombra verde</p>
            </div>
          )}
          
          {selectedOption === 3 && (
            <div className="space-y-2">
              <p><strong>Estilo:</strong> Moderno con efectos premium</p>
              <p><strong>Círculo:</strong> Gradiente verde (emerald-100 a emerald-300)</p>
              <p><strong>Animación:</strong> Escalado medio (scale-115) + glow effect</p>
              <p><strong>Color activo:</strong> emerald-700 con drop-shadow</p>
              <p><strong>Efecto:</strong> Doble capa con blur y gradiente</p>
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-600 mb-4">
            Navega entre los tabs de abajo para ver la animación del tab activo
          </p>
          <p className="text-sm text-gray-500">
            La navegación actualmente mostrada es la <strong>Opción {selectedOption}</strong>
          </p>
        </div>
      </div>

      {/* Render the selected navigation option */}
      {selectedOption === 1 && <BottomNavOption1 />}
      {selectedOption === 2 && <BottomNavOption2 />}
      {selectedOption === 3 && <BottomNavOption3 />}
    </div>
  );
}