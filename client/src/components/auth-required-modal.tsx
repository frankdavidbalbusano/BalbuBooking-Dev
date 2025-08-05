import { useLocation } from "wouter";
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
    setLocation("/register");
  };

  const handleLogin = () => {
    onClose();
    setLocation("/login");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Necesitas una cuenta</DialogTitle>
          <DialogDescription>
            {message || "Para realizar esta acción necesitas registrarte o iniciar sesión en Balbu."}
          </DialogDescription>
        </DialogHeader>
        
        <div className="flex flex-col gap-3 mt-4">
          <Button onClick={handleRegister} className="w-full">
            Crear Cuenta
          </Button>
          <Button onClick={handleLogin} variant="outline" className="w-full">
            Iniciar Sesión
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}