import { useLocation } from " ;
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface AuthRequiredModalProps {
 isOpen: boolean;
 onClose: () => void;
 message?: string;
}

export default function AuthRequiredModal({ isOpen, onClose, message }: AuthRequiredModalProps) {
 const [, setLocation] = useLocation();

 const handleRegister = () => {
 onClose();
 setLocation(" );
 };

 const handleLogin = () => {
 onClose();
 setLocation(" );
 };

 return (
 <Dialog open={isOpen} onOpenChange={onClose}>
 <DialogContent className="sm:max-w-md ">
 <DialogHeader>
 <DialogTitle>Necesitas una cuenta</DialogTitle>
 <DialogDescription>
 {message ||"Para realizar esta acción necesitas registrarte o iniciar sesión en Balbu. "}
 </DialogDescription>
 </DialogHeader>
 
 <div className="flex flex-col gap-3 mt-4 ">
 <Button onClick={handleRegister} className=" >
 Crear Cuenta
 </Button>
 <Button onClick={handleLogin} variant="  className=" >
 Iniciar Sesión
 </Button>
 </div>
 </DialogContent>
 </Dialog>
 );
}