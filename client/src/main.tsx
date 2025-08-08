
import { createRoot } from "react-dom/client";
import { Capacitor } from '@capacitor/core';
import { SplashScreen } from '@capacitor/splash-screen';
import App from "./App";
import "./index.css";

// Configuración inicial de Capacitor
if (Capacitor.isNativePlatform()) {
  // Ocultar splash screen después de que la app cargue
  document.addEventListener('DOMContentLoaded', async () => {
    setTimeout(async () => {
      await SplashScreen.hide();
    }, 2000);
  });
}

const container = document.getElementById("root");
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
