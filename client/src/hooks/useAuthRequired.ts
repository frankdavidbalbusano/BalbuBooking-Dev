import { useState } from "react";
import { useAuth } from "./useAuth";

export function useAuthRequired() {
  const { isAuthenticated } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  const requireAuth = (action: () => void, message?: string) => {
    if (isAuthenticated) {
      action();
    } else {
      setShowAuthModal(true);
    }
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
  };

  return {
    requireAuth,
    showAuthModal,
    closeAuthModal,
  };
}