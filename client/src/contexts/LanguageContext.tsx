import { createContext, useContext, useState, useEffect } from "react";

type Language = "es" | "en";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string>) => string;
}

// Translation dictionaries
const translations: Record<Language, Record<string, string>> = {
  es: {
    // Navigation
    "nav.home": "Inicio",
    "nav.search": "Buscar",
    "nav.appointments": "Citas",
    "nav.dashboard": "Dashboard",
    "nav.profile": "Perfil",
    "nav.chats": "Chats",
    
    // Common
    "common.save": "Guardar",
    "common.cancel": "Cancelar",
    "common.delete": "Eliminar",
    "common.edit": "Editar",
    "common.back": "Volver",
    "common.next": "Siguiente",
    "common.previous": "Anterior",
    "common.loading": "Cargando...",
    "common.error": "Error",
    "common.success": "Éxito",
    "common.close": "Cerrar",
    "common.confirm": "Confirmar",
    "common.yes": "Sí",
    "common.no": "No",
    
    // Auth
    "auth.login": "Iniciar Sesión",
    "auth.register": "Registrarse",
    "auth.logout": "Cerrar Sesión",
    "auth.email": "Correo Electrónico",
    "auth.password": "Contraseña",
    "auth.name": "Nombre",
    "auth.phone": "Teléfono",
    
    // Profile
    "profile.settings": "Configuración",
    "profile.darkMode": "Modo Oscuro",
    "profile.language": "Idioma",
    "profile.followers": "Seguidores",
    "profile.following": "Siguiendo",
    "profile.posts": "Publicaciones",
    "profile.edit": "Editar Perfil",
    
    // Chat
    "chat.messages": "Mensajes",
    "chat.requests": "Solicitudes",
    "chat.newChat": "Nuevo Chat",
    "chat.searchFollowers": "Buscar en tus seguidores...",
    "chat.noFollowers": "No tienes seguidores",
    "chat.noConversations": "No hay conversaciones",
    "chat.accept": "Aceptar",
    "chat.reject": "Rechazar",
    "chat.message": "Mensaje...",
    "chat.startConversation": "Inicia la conversación",
    
    // Appointments
    "appointments.book": "Reservar Cita",
    "appointments.upcoming": "Próximas",
    "appointments.history": "Historial",
    "appointments.pending": "Pendiente",
    "appointments.confirmed": "Confirmada",
    "appointments.completed": "Completada",
    "appointments.cancelled": "Cancelada",
    
    // Business
    "business.services": "Servicios",
    "business.hours": "Horarios",
    "business.location": "Ubicación",
    "business.contact": "Contacto",
    "business.reviews": "Reseñas",
    
    // Search
    "search.placeholder": "Buscar barberos, servicios...",
    "search.nearby": "Cerca de mi",
    "search.all": "Todo",
    "search.businesses": "Negocios",
    "search.barbers": "Barberos",
    
    // Dashboard
    "dashboard.revenue": "Ingresos",
    "dashboard.appointments": "Citas",
    "dashboard.clients": "Clientes",
    "dashboard.rating": "Calificación",
  },
  en: {
    // Navigation
    "nav.home": "Home",
    "nav.search": "Search",
    "nav.appointments": "Appointments",
    "nav.dashboard": "Dashboard",
    "nav.profile": "Profile",
    "nav.chats": "Chats",
    
    // Common
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.back": "Back",
    "common.next": "Next",
    "common.previous": "Previous",
    "common.loading": "Loading...",
    "common.error": "Error",
    "common.success": "Success",
    "common.close": "Close",
    "common.confirm": "Confirm",
    "common.yes": "Yes",
    "common.no": "No",
    
    // Auth
    "auth.login": "Login",
    "auth.register": "Register",
    "auth.logout": "Logout",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.name": "Name",
    "auth.phone": "Phone",
    
    // Profile
    "profile.settings": "Settings",
    "profile.darkMode": "Dark Mode",
    "profile.language": "Language",
    "profile.followers": "Followers",
    "profile.following": "Following",
    "profile.posts": "Posts",
    "profile.edit": "Edit Profile",
    
    // Chat
    "chat.messages": "Messages",
    "chat.requests": "Requests",
    "chat.newChat": "New Chat",
    "chat.searchFollowers": "Search your followers...",
    "chat.noFollowers": "No followers",
    "chat.noConversations": "No conversations",
    "chat.accept": "Accept",
    "chat.reject": "Reject",
    "chat.message": "Message...",
    "chat.startConversation": "Start the conversation",
    
    // Appointments
    "appointments.book": "Book Appointment",
    "appointments.upcoming": "Upcoming",
    "appointments.history": "History",
    "appointments.pending": "Pending",
    "appointments.confirmed": "Confirmed",
    "appointments.completed": "Completed",
    "appointments.cancelled": "Cancelled",
    
    // Business
    "business.services": "Services",
    "business.hours": "Hours",
    "business.location": "Location",
    "business.contact": "Contact",
    "business.reviews": "Reviews",
    
    // Search
    "search.placeholder": "Search barbers, services...",
    "search.nearby": "Near me",
    "search.all": "All",
    "search.businesses": "Businesses",
    "search.barbers": "Barbers",
    
    // Dashboard
    "dashboard.revenue": "Revenue",
    "dashboard.appointments": "Appointments",
    "dashboard.clients": "Clients",
    "dashboard.rating": "Rating",
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    // Check localStorage first, then browser language
    const savedLanguage = localStorage.getItem("language") as Language;
    if (savedLanguage) return savedLanguage;
    
    const browserLang = navigator.language.toLowerCase();
    return browserLang.startsWith("es") ? "es" : "en";
  });

  useEffect(() => {
    localStorage.setItem("language", language);
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  const t = (key: string, params?: Record<string, string>) => {
    let translation = translations[language][key] || key;
    
    // Replace parameters in translation
    if (params) {
      Object.entries(params).forEach(([param, value]) => {
        translation = translation.replace(`{{${param}}}`, value);
      });
    }
    
    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}