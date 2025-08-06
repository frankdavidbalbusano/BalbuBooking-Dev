import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Camera, User } from "lucide-react";
import { useLocation } from "wouter";

export default function EditProfile() {
 const [, setLocation] = useLocation();
 const { toast } = useToast();
 const queryClient = useQueryClient();
 
 const { data: user, isLoading } = useQuery({
 queryKey: ["/api/auth/user"],
 });

 const [formData, setFormData] = useState({
 nombre: user?.nombre ||" ,
 email: user?.email ||" ,
 telefono: user?.telefono ||" ,
 profileImageUrl: user?.profileImageUrl ||" ,
 });

 const updateProfileMutation = useMutation({
 mutationFn: async (data: any) => {
 return await apiRequest("DELETE", " , data);
 },
 onSuccess: () => {
 toast({
 title:"Perfil actualizado ",
 description:"Tus cambios se han guardado exitosamente ",
 });
 queryClient.invalidateQueries({ queryKey: ["/api/auth/user"]} });
 setLocation(" );
 },
 onError: (error) => {
 toast({
 title:"Error al actualizar perfil ",
 description: error.message,
 variant:" ,
 });
 },
 });

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 updateProfileMutation.mutate(formData);
 };

 // Update form data when user data is loaded
 useEffect(() => {
 if (user) {
 setFormData({
 nombre: user.nombre ||" ,
 email: user.email ||" ,
 telefono: user.telefono ||" ,
 profileImageUrl: user.profileImageUrl ||" ,
 });
 }
 }, [user]);

 const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (file) {
 // For now, we'll just store the image URL as a placeholder
 // In a real app, you'd upload to a file storage service
 const reader = new FileReader();
 reader.onload = () => {
 setFormData({ ...formData, profileImageUrl: reader.result as string });
 };
 reader.readAsDataURL(file);
 }
 };

 if (isLoading) {
 return (
 <div className="mobile-container flex items-center justify-center min-h-screen ">
 <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full "></div>
 </div>
 );
 }

 return (
 <div className=" >
 <div className="px-6 py-4 pb-32 ">
 {/* Header */}
 <div className="flex items-center mb-8 ">
 <button
 onClick={() => setLocation(" )}
 className=" 
 >
 <ArrowLeft className="w-6 h-6 text-primary " />
 </button>
 <h1 className="text-lg font-semibold ">Editar Perfil</h1>
 </div>

 <form onSubmit={handleSubmit} className=" >
 {/* Profile Photo */}
 <div className="flex flex-col items-center space-y-4 ">
 <h2 className="text-xl font-bold text-gray-900 ">Foto de Perfil</h2>
 
 <div className=" >
 <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center ">
 {formData.profileImageUrl ? (
 <img
 src={formData.profileImageUrl}
 alt=" 
 className="w-full h-full rounded-full object-cover "
 />
 ) : (
 <User className="w-8 h-8 text-gray-400 " />
 )}
 </div>
 
 <input
 type=" 
 accept="image/* "
 onChange={handleImageUpload}
 className=" 
 id=" 
 />
 <label
 htmlFor=" 
 className="absolute bottom-0 right-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center cursor-pointer "
 >
 <Camera className="w-4 h-4 text-white " />
 </label>
 </div>
 
 <p className="text-sm text-gray-500 text-center ">
 Toca el ícono de la cámara para cambiar tu foto
 </p>
 </div>

 {/* Personal Information */}
 <div className=" >
 <h2 className="text-xl font-bold text-gray-900 ">Información Personal</h2>
 
 <div className=" >
 <div className=" >
 <Label htmlFor=" >Nombre Completo</Label>
 <Input
 id=" 
 value={formData.nombre}
 onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
 placeholder=" 
 required
 />
 </div>

 <div className=" >
 <Label htmlFor=" >Email</Label>
 <Input
 id=" 
 type=" 
 value={formData.email}
 onChange={(e) => setFormData({ ...formData, email: e.target.value })}
 placeholder="fg@gmail.com "
 required
 />
 </div>

 <div className=" >
 <Label htmlFor=" >Teléfono (Opcional)</Label>
 <Input
 id=" 
 value={formData.telefono}
 onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
 placeholder="(786) 781-5983 "
 />
 </div>
 </div>
 </div>

 {/* Account Information */}
 <div className=" >
 <h2 className="text-xl font-bold text-gray-900 ">Información de Cuenta</h2>
 
 <div className="flex items-center justify-between py-3 border-b border-gray-100 ">
 <span className="font-medium text-gray-900 ">Tipo de Usuario:</span>
 <span className=" >
 {user?.rol === 'cliente' ? 'Cliente' : 
 user?.rol === 'barbero' ? 'Barbero' : 
 user?.rol === 'duenno' ? 'Dueño de Barbería' : 'Usuario'}
 </span>
 </div>
 
 <div className="flex items-center justify-between py-3 border-b border-gray-100 ">
 <span className="font-medium text-gray-900 ">Suscripción:</span>
 <span className=" >Gratuito</span>
 </div>
 </div>

 <Button
 type=" 
 className="w-full bg-primary text-white py-3 rounded-xl "
 disabled={updateProfileMutation.isPending}
 >
 {updateProfileMutation.isPending ?"Guardando... " : "Guardar Cambios "}
 </Button>
 </form>
 
 {/* Extra bottom padding to ensure content is visible above navigation */}
 <div className=" ></div>
 </div>
 </div>
 );
}