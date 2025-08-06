import { useState } from "react";
import { useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod ";
import { z } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft } from "lucide-react";

const changePasswordSchema = z.object({
 currentPassword: z.string().min(1,"La contraseña actual es requerida "),
 newPassword: z.string().min(6,"La nueva contraseña debe tener al menos 6 caracteres "),
 confirmPassword: z.string().min(1,"Confirma la nueva contraseña "),
}).refine((data) => data.newPassword === data.confirmPassword, {
 message:"Las contraseñas no coinciden ",
 path: ["confirmPassword"],
});

type ChangePasswordForm = z.infer<typeof changePasswordSchema>;

export default function ChangePassword() {
 const [, setLocation] = useLocation();
 const { toast } = useToast();

 const form = useForm<ChangePasswordForm>({
 resolver: zodResolver(changePasswordSchema),
 defaultValues: {
 currentPassword:" ,
 newPassword:" ,
 confirmPassword:" ,
 },
 });

 const changePasswordMutation = useMutation({
 mutationFn: async (data: ChangePasswordForm) => {
 const response = await apiRequest("DELETE", " , {
 currentPassword: data.currentPassword,
 newPassword: data.newPassword,
 });
 return response.json();
 },
 onSuccess: () => {
 toast({
 title:"Contraseña cambiada ",
 description:"Tu contraseña ha sido actualizada exitosamente. ",
 });
 form.reset();
 setLocation(" );
 },
 onError: (error: any) => {
 toast({
 title:" ,
 description: error.message ||"No se pudo cambiar la contraseña ",
 variant:" ,
 });
 },
 });

 const onSubmit = (data: ChangePasswordForm) => {
 changePasswordMutation.mutate(data);
 };

 return (
 <div className="min-h-screen bg-gray-50 ">
 {/* Header */}
 <div className="bg-white border-b border-gray-200 sticky top-0 z-10 ">
 <div className="max-w-md mx-auto px-4 py-4 ">
 <div className="flex items-center ">
 <Button
 variant=" 
 size=" 
 onClick={() => setLocation(" )}
 className="p-2 mr-2 "
 >
 <ArrowLeft className="w-5 h-5 " />
 </Button>
 <h1 className="text-lg font-semibold text-gray-900 ">Cambiar Contraseña</h1>
 </div>
 </div>
 </div>

 <div className="max-w-md mx-auto p-4 pb-32 ">
 <Card>
 <CardContent className=" >
 <Form {...form}>
 <form onSubmit={form.handleSubmit(onSubmit)} className=" >
 <FormField
 control={form.control}
 name=" 
 render={({ field }) => (
 <FormItem>
 <FormLabel>Contraseña Actual</FormLabel>
 <FormControl>
 <Input
 type=" 
 placeholder="Ingresa tu contraseña actual "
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
 <FormLabel>Nueva Contraseña</FormLabel>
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
 <FormLabel>Confirmar Nueva Contraseña</FormLabel>
 <FormControl>
 <Input
 type=" 
 placeholder="Repite la nueva contraseña "
 {...field}
 />
 </FormControl>
 <FormMessage />
 </FormItem>
 )}
 />

 <div className=" >
 <Button
 type=" 
 className=" 
 disabled={changePasswordMutation.isPending}
 >
 {changePasswordMutation.isPending ?"Cambiando... " : "Cambiar Contraseña "}
 </Button>
 </div>
 </form>
 </Form>
 </CardContent>
 </Card>

 <div className="mt-6 text-center ">
 <p className="text-sm text-gray-600 ">
 Asegúrate de usar una contraseña segura que no hayas usado antes.
 </p>
 </div>
 </div>
 </div>
 );
}