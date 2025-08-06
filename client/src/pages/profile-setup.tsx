import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { ArrowLeft, Camera, MapPin } from "lucide-react";

export default function ProfileSetup() {
 const { user } = useAuth();
 const [, setLocation] = useLocation();
 
 const [formData, setFormData] = useState({
 businessName: "",
 address:" ,
 phone:" ,
 bio:" ,
 offerHomeServices: false,
 profileImage: null as File | null,
 });

 const handleSubmit = (e: React.FormEvent) => {
 e.preventDefault();
 
 // Here you would typically save the profile data
 console.log("Profile setup data: ", formData);
 
 // Redirect based on user role
 if (user?.rol ==="  || user?.rol ===" ) {
 setLocation(" );
 } else {
 setLocation(" );
 }
 };

 const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
 const file = e.target.files?.[0];
 if (file) {
 setFormData({ ...formData, profileImage: file });
 }
 };

 return (
 <div className=" >
 <div className="min-h-screen bg-white ">
 {/* Header */}
 <div className="flex items-center justify-between p-6 border-b border-gray-200 ">
 <button onClick={() => setLocation(" )} className=" >
 <ArrowLeft className="w-6 h-6 text-gray-600 " />
 </button>
 <h1 className="text-lg font-semibold text-gray-900 ">Configurar Perfil</h1>
 <div className="  />
 </div>

 <div className=" >
 <div className="mb-8 text-center ">
 <h2 className="text-2xl font-bold text-gray-900 mb-2 ">
 Completa tu perfil
 </h2>
 <p className=" >
 {user?.rol ==="  || user?.rol ===" 
 ?"Configura tu negocio para atraer más clientes "
 :"Ayúdanos a personalizar tu experiencia "
 }
 </p>
 </div>

 <form onSubmit={handleSubmit} className=" >
 {/* Profile Photo */}
 <div className="flex flex-col items-center space-y-4 ">
 <div className=" >
 <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center ">
 {formData.profileImage ? (
 <img
 src={URL.createObjectURL(formData.profileImage)}
 alt=" 
 className="w-full h-full rounded-full object-cover "
 />
 ) : (
 <Camera className="w-8 h-8 text-gray-400 " />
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
 Agrega una foto de perfil
 </p>
 </div>

 {/* Business Information - Only for barberos and duennos */}
 {(user?.rol ==="  || user?.rol ===" ) && (
 <>
 <div className=" >
 <Label htmlFor=" >
 Nombre del Negocio {user?.rol ==="  ? "(Opcional) " : "* "}
 </Label>
 <Input
 id=" 
 value={formData.businessName}
 onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
 placeholder={user?.rol ==="  ? "Tu nombre profesional " : "Nombre de tu barbería "}
 required={user?.rol ===" }
 />
 </div>

 <div className=" >
 <Label htmlFor=" >Dirección del Negocio</Label>
 <div className=" >
 <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400 " />
 <Input
 id=" 
 value={formData.address}
 onChange={(e) => setFormData({ ...formData, address: e.target.value })}
 placeholder="Dirección completa "
 className=" 
 />
 </div>
 </div>

 <div className="flex items-center justify-between py-4 ">
 <div className=" >
 <Label>Servicios a domicilio</Label>
 <p className="text-sm text-gray-500 ">
 ¿Ofreces servicios en el domicilio del cliente?
 </p>
 </div>
 <Switch
 checked={formData.offerHomeServices}
 onCheckedChange={(checked) => 
 setFormData({ ...formData, offerHomeServices: checked })
 }
 />
 </div>
 </>
 )}

 <div className=" >
 <Label htmlFor=" >Teléfono</Label>
 <Input
 id=" 
 value={formData.phone}
 onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
 placeholder="(000) 000-0000 "
 />
 </div>

 <div className=" >
 <Label htmlFor=" >Descripción</Label>
 <Textarea
 id=" 
 value={formData.bio}
 onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
 placeholder={
 user?.rol ===" 
 ?"Cuéntanos un poco sobre ti "
 :"Describe tu experiencia y especialidades "
 }
 rows={4}
 />
 </div>

 <div className="flex space-x-3 pt-4 ">
 <Button
 type=" 
 variant=" 
 className=" 
 onClick={() => setLocation(" )}
 >
 Saltar por ahora
 </Button>
 <Button
 type=" 
 className="flex-1 bg-primary text-white "
 >
 Completar
 </Button>
 </div>
 </form>
 </div>
 </div>
 </div>
 );
}