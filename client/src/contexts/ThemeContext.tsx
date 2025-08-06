import { createContext, useContext, useEffect, useState } from "react";

type Theme = "light" | "dark";

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Force light mode only - dark mode disabled
  const [theme] = useState<Theme>("light");

  useEffect(() => {
    const root = document.documentElement;
    // Always remove dark class to ensure light mode
    root.classList.remove("dark");
    // Clear any saved theme preference
    localStorage.removeItem("theme");
  }, []);

  // Disabled toggle function - always returns light mode
  const toggleTheme = () => {
    // Dark mode disabled - no action taken
    console.log("Dark mode is currently disabled");
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}