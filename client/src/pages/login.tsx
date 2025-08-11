import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { login } = useAuth();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const loginMutation = useMutation({
    mutationFn: async (data: LoginForm) => {
      return await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: (data) => {
      // Set session ID and login user
      localStorage.setItem("sessionId", data.sessionId);
      login(data.user);
      
      toast({
        title: "¡Sesión iniciada!",
        description: `Bienvenido, ${data.user.nombre}`,
      });

      // Check if user needs business setup
      if (data.needsBusinessSetup && (data.user.rol === "barbero" || data.user.rol === "duenno")) {
        setLocation("/business-setup");
      } else {
        setLocation("/");
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "No se pudo iniciar sesión",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: LoginForm) => {
    // Store credentials for auto-login (temporary solution for session management)
    localStorage.setItem('lastEmail', data.email);
    localStorage.setItem('lastPassword', data.password);
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex items-center justify-center premium-gradient p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">
            Log into
          </h1>
          <h2 className="text-3xl font-bold text-white">
            your account
          </h2>
        </div>

        {/* Form */}
        <div className="space-y-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="email"
                          placeholder="Username/Email"
                          className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder:text-gray-300 focus:border-white/40 focus:ring-0 rounded-xl"
                          {...field}
                        />
                      </div>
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
                      <div className="relative">
                        <Input
                          type="password"
                          placeholder="Password"
                          className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white placeholder:text-gray-300 focus:border-white/40 focus:ring-0 rounded-xl"
                          {...field}
                        />
                        <button
                          type="button"
                          className="absolute right-0 top-3 text-gray-400 text-sm hover:text-white pl-[5px] pr-[5px] ml-[0px] mr-[0px]"
                        >
                          Forgot?
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-red-400" />
                  </FormItem>
                )}
              />

              {/* Remember me checkbox */}
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="remember"
                  className="w-4 h-4 rounded border-gray-400 bg-transparent checked:bg-white checked:border-white"
                />
                <label htmlFor="remember" className="text-gray-300 text-sm">
                  Remember me
                </label>
              </div>

              {loginMutation.error && (
                <div className="text-red-400 text-sm text-center p-2 bg-red-900/20 rounded">
                  {loginMutation.error.message || 'Error de login. Verifica tus credenciales.'}
                </div>
              )}

              <Button
                type="submit"
                className="w-full bg-black hover:bg-gray-900 text-white py-4 rounded-full text-lg font-semibold"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? "Iniciando sesión..." : "Iniciar Sesión"}
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full bg-white hover:bg-gray-100 text-black py-4 rounded-full text-lg font-semibold border-white"
              >Log in with Facebook</Button>
            </form>
          </Form>

          <div className="text-center mt-8">
            <p className="text-gray-300">
              Don't have an account?{" "}
              <button
                onClick={() => setLocation("/register")}
                className="text-white font-medium hover:underline"
              >
                Sign Up
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}