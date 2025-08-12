import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { ArrowLeft, User, Star, Plus, X } from "lucide-react";

export default function Signup() {
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  
  const [formData, setFormData] = useState({
    nombre: "",
    email: "",
    password: "",
    confirmPassword: "",
    rol: "" as "cliente" | "barbero" | "duenno" | "",
    acercaDe: "",
    especialidades: [] as string[],
  });

  const [newSpecialty, setNewSpecialty] = useState("");

  const [errors, setErrors] = useState<{[key: string]: string}>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    const newErrors: {[key: string]: string} = {};
    
    if (!formData.nombre.trim()) {
      newErrors.nombre = "El nombre es requerido";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "El email es requerido";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email inválido";
    }
    
    if (!formData.password) {
      newErrors.password = "La contraseña es requerida";
    } else if (formData.password.length < 6) {
      newErrors.password = "La contraseña debe tener al menos 6 caracteres";
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Las contraseñas no coinciden";
    }
    
    if (!formData.rol) {
      newErrors.rol = "Debes seleccionar un tipo de usuario";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      // Send data to backend
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          nombre: formData.nombre.trim(),
          email: formData.email.trim(),
          password: formData.password,
          rol: formData.rol,
          acercaDe: formData.acercaDe?.trim() || '',
          especialidades: formData.especialidades || []
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        setErrors({ email: data.message || 'Error creating account' });
        return;
      }

      // Login with the new user
      login(data.user);
      
      // Redirect based on user role
      if (formData.rol === 'barbero' || formData.rol === 'duenno') {
        setLocation("/business-setup");
      } else {
        setLocation("/profile-setup");
      }
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ email: 'Error de conexión. Por favor intenta de nuevo.' });
    }
  };

  return (
    <div className="mobile-container">
      <div className="min-h-screen premium-gradient">
        {/* Header */}
        <div className="flex items-center justify-between p-6 glass-card-premium border-b border-white/10">
          <button onClick={() => setLocation("/")} className="p-2 hover:bg-white/10 rounded-full">
            <ArrowLeft className="w-6 h-6 text-white/80" />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">Crear Cuenta</h1>
          <div className="w-10" />
        </div>

        <div className="p-6">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Únete a Balbu
            </h2>
            <p className="text-gray-600">
              Conecta con barberos profesionales en tu área
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="nombre">Nombre Completo</Label>
              <Input
                id="nombre"
                value={formData.nombre}
                onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                placeholder="Tu nombre completo"
                className={errors.nombre ? "border-red-500" : ""}
              />
              {errors.nombre && (
                <p className="text-sm text-red-500">{errors.nombre}</p>
              )}
            </div>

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
                placeholder="Mínimo 6 caracteres"
                className={errors.password ? "border-red-500" : ""}
              />
              {errors.password && (
                <p className="text-sm text-red-500">{errors.password}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                placeholder="Confirma tu contraseña"
                className={errors.confirmPassword ? "border-red-500" : ""}
              />
              {errors.confirmPassword && (
                <p className="text-sm text-red-500">{errors.confirmPassword}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="rol">Tipo de Usuario</Label>
              <Select
                value={formData.rol}
                onValueChange={(value: "cliente" | "barbero" | "duenno") => 
                  setFormData({ ...formData, rol: value })
                }
              >
                <SelectTrigger className={errors.rol ? "border-red-500" : ""}>
                  <SelectValue placeholder="Selecciona tu rol" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cliente">Cliente - Buscar y reservar servicios</SelectItem>
                  <SelectItem value="barbero">Barbero - Ofrecer servicios independientes</SelectItem>
                  <SelectItem value="duenno">Dueño - Gestionar barbería y equipo</SelectItem>
                </SelectContent>
              </Select>
              {errors.rol && (
                <p className="text-sm text-red-500">{errors.rol}</p>
              )}
            </div>

            {/* Acerca de section - for all users */}
            <div className="space-y-2">
              <Label htmlFor="acercaDe" className="flex items-center">
                <User className="w-4 h-4 mr-1" />
                Acerca de (Opcional)
              </Label>
              <Textarea
                id="acercaDe"
                value={formData.acercaDe}
                onChange={(e) => setFormData({ ...formData, acercaDe: e.target.value })}
                placeholder={
                  formData.rol === "cliente" 
                    ? "Cuéntanos sobre tus preferencias de estilo..."
                    : "Describe tu experiencia profesional, años en el negocio..."
                }
                className="min-h-[100px] resize-none"
                maxLength={500}
              />
              <p className="text-xs text-gray-500">{formData.acercaDe.length}/500 caracteres</p>
            </div>

            {/* Especialidades section - only for barbers/owners */}
            {(formData.rol === "barbero" || formData.rol === "duenno") && (
              <div className="space-y-2">
                <Label className="flex items-center">
                  <Star className="w-4 h-4 mr-1" />
                  Especialidades (Opcional)
                </Label>
                
                {/* Current Specialties */}
                <div className="flex flex-wrap gap-2">
                  {formData.especialidades.map((specialty, index) => (
                    <div 
                      key={index}
                      className="flex items-center bg-gray-100 border border-gray-200 rounded-full px-3 py-1 text-sm"
                    >
                      <span>{specialty}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const newSpecialties = formData.especialidades.filter((_, i) => i !== index);
                          setFormData({ ...formData, especialidades: newSpecialties });
                        }}
                        className="ml-2 text-red-500 hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add New Specialty */}
                <div className="flex gap-2">
                  <Input
                    value={newSpecialty}
                    onChange={(e) => setNewSpecialty(e.target.value)}
                    placeholder="Agregar especialidad (ej: Fade, Barba, Corte Clásico)"
                    className="flex-1"
                    maxLength={30}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        if (newSpecialty.trim() && formData.especialidades.length < 10) {
                          setFormData({ 
                            ...formData, 
                            especialidades: [...formData.especialidades, newSpecialty.trim()] 
                          });
                          setNewSpecialty("");
                        }
                      }
                    }}
                  />
                  <Button
                    type="button"
                    onClick={() => {
                      if (newSpecialty.trim() && formData.especialidades.length < 10) {
                        setFormData({ 
                          ...formData, 
                          especialidades: [...formData.especialidades, newSpecialty.trim()] 
                        });
                        setNewSpecialty("");
                      }
                    }}
                    className="bg-primary hover:bg-primary/90 text-white px-4"
                    disabled={!newSpecialty.trim() || formData.especialidades.length >= 10}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                
                <p className="text-xs text-gray-500">
                  {formData.especialidades.length}/10 especialidades - Presiona Enter o el botón + para agregar
                </p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full bg-primary text-white py-3 rounded-xl font-medium"
            >
              Crear Cuenta
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              ¿Ya tienes cuenta?{" "}
              <button
                onClick={() => setLocation("/login")}
                className="text-primary font-medium underline"
              >
                Inicia Sesión
              </button>
            </p>
          </div>

          <p className="text-xs text-gray-500 text-center mt-6">
            Al crear una cuenta, aceptas nuestros Términos de Servicio y Política de Privacidad
          </p>
        </div>
      </div>
    </div>
  );
}