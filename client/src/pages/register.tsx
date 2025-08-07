import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

const registerSchema = z.object({
  nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
  email: z.string().email("Email inválido"),
  telefono: z.string().min(10, "El teléfono debe tener al menos 10 dígitos"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  rol: z.enum(["cliente", "barbero", "duenno"], {
    required_error: "Selecciona un rol",
  }),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login } = useAuth();
  const queryClient = useQueryClient();

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      nombre: "",
      email: "",
      telefono: "",
      password: "",
      rol: "cliente",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: RegisterForm) => {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Error al registrar");
      }

      return response.json();
    },
    onSuccess: async (data) => {
      // Set session ID first - CRITICAL
      if (data.sessionId) {
        localStorage.setItem("sessionId", data.sessionId);
      }
      
      // Set user data in localStorage immediately
      localStorage.setItem("user", JSON.stringify(data.user));
      
      // Login user through auth context
      login(data.user);
      
      // Force refresh auth state
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      await queryClient.refetchQueries({ queryKey: ["/api/auth/user"] });
      
      toast({
        title: "¡Cuenta creada!",
        description: "Tu cuenta ha sido creada exitosamente.",
      });

      // Redirect based on role - use window.location for hard navigation
      // This ensures the app fully refreshes with the new auth state
      if (data.user.rol === "cliente") {
        window.location.href = "/";
      } else {
        // Barberos and dueños must set up their business profile
        window.location.href = "/business-setup";
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo crear la cuenta",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegisterForm) => {
    registerMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-black p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Create your
          </h1>
          <h2 className="text-3xl font-bold text-white">
            account
          </h2>
        </div>

        {/* Form */}
        <div className="space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="nombre"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Full name"
                        className="w-full px-0 py-3 bg-transparent border-0 border-b-2 border-gray-400 text-white placeholder:text-gray-300 focus:border-white focus:ring-0 rounded-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Email"
                        className="w-full px-0 py-3 bg-transparent border-0 border-b-2 border-gray-400 text-white placeholder:text-gray-300 focus:border-white focus:ring-0 rounded-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="Password"
                        className="w-full px-0 py-3 bg-transparent border-0 border-b-2 border-gray-400 text-white placeholder:text-gray-300 focus:border-white focus:ring-0 rounded-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="telefono"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Phone"
                        className="w-full px-0 py-3 bg-transparent border-0 border-b-2 border-gray-400 text-white placeholder:text-gray-300 focus:border-white focus:ring-0 rounded-none"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="rol"
                render={({ field }) => (
                  <FormItem>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full px-0 py-3 bg-transparent border-0 border-b-2 border-gray-400 text-white focus:border-white focus:ring-0 rounded-none">
                          <SelectValue placeholder="Account type" className="text-gray-300" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-gray-800 border-gray-600">
                        <SelectItem value="cliente" className="text-white hover:bg-gray-700">Client - Book appointments</SelectItem>
                        <SelectItem value="barbero" className="text-white hover:bg-gray-700">Barber - Offer services</SelectItem>
                        <SelectItem value="duenno" className="text-white hover:bg-gray-700">Owner - Manage barbershop</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full bg-black hover:bg-gray-900 text-white py-4 rounded-full text-lg font-semibold mt-8"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? "Creating account..." : "Create Account"}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full bg-white hover:bg-gray-100 text-black py-4 rounded-full text-lg font-semibold border-white"
              >
                f Sign up with Facebook
              </Button>
            </form>
          </Form>

          <div className="text-center mt-8">
            <p className="text-gray-300">
              Already have an account?{" "}
              <button
                onClick={() => setLocation("/login")}
                className="text-white font-medium hover:underline"
              >
                Log In
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}