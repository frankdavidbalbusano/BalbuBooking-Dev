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

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
// reportWebVitals();

const container = document.getElementById("root");
const root = createRoot(container);
root.render(
  // <React.StrictMode>
  <App />
  // </React.StrictMode>
);