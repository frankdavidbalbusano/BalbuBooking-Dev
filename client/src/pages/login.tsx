import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const newErrors: {[key: string]: string} = {};
    
    if (!formData.email.trim()) {
      newErrors.email = "El email es requerido";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email inválido";
    }
    
    if (!formData.password) {
      newErrors.password = "La contraseña es requerida";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Simulate successful login with mock user
    const mockUser = {
      id: "1",
      nombre: "Frank Rodriguez",
      email: formData.email,
      rol: "barbero" as const,
    };

    login(mockUser);
    setLocation("/");
  };

  // Demo login buttons for testing
  const handleDemoLogin = (role: "cliente" | "barbero" | "duenno") => {
    const demoUsers = {
      cliente: {
        id: "demo-cliente",
        nombre: "Ana Cliente",
        email: "ana@cliente.com",
        rol: "cliente" as const,
      },
      barbero: {
        id: "demo-barbero",
        nombre: "Frank Barbero",
        email: "frank@barbero.com",
        rol: "barbero" as const,
      },
      duenno: {
        id: "demo-duenno",
        nombre: "Carlos Dueño",
        email: "carlos@duenno.com",
        rol: "duenno" as const,
      },
    };

    login(demoUsers[role]);
    setLocation("/");
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen bg-white">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <button onClick={() => setLocation("/")} className="p-2">
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Iniciar Sesión</h1>
          <div className="w-10" />
        </div>

        <div className="p-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Bienvenido de vuelta
            </h2>
            <p className="text-gray-600">
              Inicia sesión para acceder a tu cuenta
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="tu@email.com"
                className={errors.email ? "border-red-500" : ""}
              />
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Contraseña</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Tu contraseña"
                className={errors.password ? "border-red-500" : ""}
              />
              {errors.password && (
                <p className="text-sm text-red-500">{errors.password}</p>
              )}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300" />
                <span className="ml-2 text-sm text-gray-600">Recordarme</span>
              </label>
              <button type="button" className="text-sm text-primary font-medium">
                ¿Olvidaste tu contraseña?
              </button>
            </div>

            <Button
              type="submit"
              className="w-full bg-primary text-white py-3 rounded-xl font-medium"
            >
              Iniciar Sesión
            </Button>
          </form>

          {/* Demo Login Section */}
          <div className="mt-8">
            <div className="text-center mb-4">
              <span className="text-sm text-gray-500">--- Demo Accounts ---</span>
            </div>
            <div className="space-y-2">
              <Button
                onClick={() => handleDemoLogin("cliente")}
                variant="outline"
                className="w-full"
              >
                Demo Cliente
              </Button>
              <Button
                onClick={() => handleDemoLogin("barbero")}
                variant="outline"
                className="w-full"
              >
                Demo Barbero
              </Button>
              <Button
                onClick={() => handleDemoLogin("duenno")}
                variant="outline"
                className="w-full"
              >
                Demo Dueño
              </Button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              ¿No tienes cuenta?{" "}
              <button
                onClick={() => setLocation("/signup")}
                className="text-primary font-medium underline"
              >
                Crear Cuenta
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}