import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod ";
import { z } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

const registerSchema = z.object({
 nombre: z.string().min(2,"El nombre debe tener al menos 2 caracteres "),
 email: z.string().email("Email inválido "),
 telefono: z.string().min(10,"El teléfono debe tener al menos 10 dígitos "),
 password: z.string().min(6,"La contraseña debe tener al menos 6 caracteres "),
 rol: z.enum([" , " , "duenno"], {
 required_error:"Selecciona un rol ",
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
 nombre:" ,
 email:" ,
 telefono:" ,
 password:" ,
 rol:" ,
 },
 });

 const registerMutation = useMutation({
 mutationFn: async (data: RegisterForm) => {
 const response = await fetch(" , {
 method:" ,
 headers: {
" : " ,
 },
 body: JSON.stringify(data),
 credentials:" ,
 });

 if (!response.ok) {
 const error = await response.json();
 throw new Error(error.message ||"Error al registrar ");
 }

 return response.json();
 },
 onSuccess: async (data) => {
 // Set session ID first - CRITICAL
 if (data.sessionId) {
 localStorage.setItem(" , data.sessionId);
 }
 
 // Set user data in localStorage immediately
 localStorage.setItem(" , JSON.stringify(data.user));
 
 // Login user through auth context
 login(data.user);
 
 // Force refresh auth state
 await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"]} });
 await queryClient.refetchQueries({ queryKey: ["/api/auth/user"]} });
 
 toast({
 title:"¡Cuenta creada! ",
 description:"Tu cuenta ha sido creada exitosamente. ",
 });

 // Redirect based on role - use window.location for hard navigation
 // This ensures the app fully refreshes with the new auth state
 if (data.user.rol ===" ) {
 window.location.href =" ;
 } else {
 // Barberos and dueños must set up their business profile
 window.location.href =" ;
 }
 },
 onError: (error: any) => {
 toast({
 title:" ,
 description: error.message ||"No se pudo crear la cuenta ",
 variant:" ,
 });
 },
 });

 const onSubmit = (data: RegisterForm) => {
 registerMutation.mutate(data);
 };

 return (
 <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 ">
 <Card className="w-full max-w-md ">
 <CardHeader className=" >
 <CardTitle className="text-2xl font-bold text-gray-900 ">
 Crear Cuenta
 </CardTitle>
 <p className=" >Únete a la comunidad Balbu</p>
 </CardHeader>
 <CardContent>
 <Form {...form}>
 <form onSubmit={form.handleSubmit(onSubmit)} className=" >
 <FormField
 control={form.control}
 name=" 
 render={({ field }) => (
 <FormItem>
 <FormLabel>Nombre completo</FormLabel>
 <FormControl>
 <Input
 placeholder="Ingresa tu nombre completo "
 {...field}
 />
 </FormControl>
 <FormMessage />
 </FormItem>
 )}
 />

 <FormField
 control={form.control}
 name=" 
 render={({ field }) => (
 <FormItem>
 <FormLabel>Email</FormLabel>
 <FormControl>
 <Input
 type=" 
 placeholder="tu@email.com "
 {...field}
 />
 </FormControl>
 <FormMessage />
 </FormItem>
 )}
 />

 <FormField
 control={form.control}
 name=" 
 render={({ field }) => (
 <FormItem>
 <FormLabel>Contraseña</FormLabel>
 <FormControl>
 <Input
 type=" 
 placeholder="Mínimo 6 caracteres "
 {...field}
 />
 </FormControl>
 <FormMessage />
 </FormItem>
 )}
 />

 <FormField
 control={form.control}
 name=" 
 render={({ field }) => (
 <FormItem>
 <FormLabel>Teléfono</FormLabel>
 <FormControl>
 <Input
 placeholder="Tu número de teléfono "
 {...field}
 />
 </FormControl>
 <FormMessage />
 </FormItem>
 )}
 />

 <FormField
 control={form.control}
 name=" 
 render={({ field }) => (
 <FormItem>
 <FormLabel>¿Qué tipo de cuenta quieres?</FormLabel>
 <Select onValueChange={field.onChange} defaultValue={field.value}>
 <FormControl>
 <SelectTrigger>
 <SelectValue placeholder="Selecciona tu rol " />
 </SelectTrigger>
 </FormControl>
 <SelectContent>
 <SelectItem value=" >Cliente - Reservar citas</SelectItem>
 <SelectItem value=" >Barbero - Ofrecer servicios</SelectItem>
 <SelectItem value=" >Dueño - Manejar barbería</SelectItem>
 </SelectContent>
 </Select>
 <FormMessage />
 </FormItem>
 )}
 />

 <Button
 type=" 
 className=" 
 disabled={registerMutation.isPending}
 >
 {registerMutation.isPending ?"Creando cuenta... " : "Crear Cuenta "}
 </Button>
 </form>
 </Form>

 <div className="mt-6 text-center ">
 <p className="text-sm text-gray-600 ">
 ¿Ya tienes cuenta?{" }
 <button
 onClick={() => setLocation(" )}
 className="text-primary font-medium hover:underline "
 >
 Inicia sesión
 </button>
 </p>
 </div>
 </CardContent>
 </Card>
 </div>
 );
}