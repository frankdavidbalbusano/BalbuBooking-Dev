import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Welcome() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo and Title */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Balbu</h1>
          <p className="text-lg text-gray-600">
            Tu plataforma de citas para barberías
          </p>
        </div>

        {/* Features */}
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">📅</span>
                </div>
                <span className="text-gray-700">Reserva citas fácilmente</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✂️</span>
                </div>
                <span className="text-gray-700">Encuentra los mejores barberos</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">💬</span>
                </div>
                <span className="text-gray-700">Conecta con la comunidad</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button
            onClick={() => setLocation("/register")}
            className="w-full"
            size="lg"
          >
            Crear Cuenta
          </Button>
          <Button
            onClick={() => setLocation("/login")}
            variant="outline"
            className="w-full"
            size="lg"
          >
            Iniciar Sesión
          </Button>
        </div>

        <div className="text-center text-sm text-gray-500">
          ¿Eres barbero o dueño de barbería? 
          <br />
          Únete y haz crecer tu negocio
        </div>
      </div>
    </div>
  );
}