import { useState, useEffect } from "react";
import { Loader2, Check, X } from "lucide-react";

interface LoadingOverlayProps {
  isVisible: boolean;
  message?: string;
  status?: 'loading' | 'success' | 'error';
  onClose?: () => void;
}

export default function LoadingOverlay({ 
  isVisible, 
  message = "Cargando...", 
  status = 'loading',
  onClose 
}: LoadingOverlayProps) {
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShouldRender(true);
    } else {
      // Delay hiding to allow for exit animation
      const timer = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isVisible]);

  useEffect(() => {
    if (status === 'success' || status === 'error') {
      // Auto close after showing result
      const timer = setTimeout(() => {
        onClose?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [status, onClose]);

  if (!shouldRender) return null;

  const getIcon = () => {
    switch (status) {
      case 'success':
        return <Check className="w-8 h-8 text-green-500" />;
      case 'error':
        return <X className="w-8 h-8 text-red-500" />;
      default:
        return <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />;
    }
  };

  const getBgColor = () => {
    switch (status) {
      case 'success':
        return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
      case 'error':
        return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
      default:
        return 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700';
    }
  };

  const getTextColor = () => {
    switch (status) {
      case 'success':
        return 'text-green-700 dark:text-green-300';
      case 'error':
        return 'text-red-700 dark:text-red-300';
      default:
        return 'text-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div 
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div 
        className={`transform transition-all duration-300 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        <div className={`mx-4 p-6 rounded-2xl border ${getBgColor()} shadow-xl max-w-sm w-full`}>
          <div className="flex items-center space-x-4">
            {getIcon()}
            <div className="flex-1">
              <p className={`font-medium ${getTextColor()}`}>
                {message}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}