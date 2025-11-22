// src/context/DarkModeContext.js
// Context global para tema oscuro/claro.
// - Usa el hook src/hooks/useDarkMode.jsx para la lógica (persistencia, sistema, DOM).
// - Exporta: DarkModeProvider y useDarkMode (para consumir el contexto).
// - App.js debe envolver toda la app con <DarkModeProvider>.

import React, { createContext, useContext, useMemo } from "react";
import useDarkModeHook from "../hooks/useDarkMode";

const DarkModeContext = createContext(null);

// Provider del contexto de tema.
// Opciones (todas opcionales):
// - storageKey: clave en localStorage (default "theme")
// - domAttribute: atributo en <html> para el tema (default "data-theme")
// - respectSystem: seguir prefers-color-scheme si no hay preferencia guardada (default true)
// - defaultTheme: "dark" | "light" (si no se usa system)
// - applyToDOM: aplicar el tema al DOM (default true)
export function DarkModeProvider({
  children,
  storageKey,
  domAttribute,
  respectSystem,
  defaultTheme,
  applyToDOM,
}) {
  const state = useDarkModeHook({
    storageKey,
    domAttribute,
    respectSystem,
    defaultTheme,
    applyToDOM,
  });

  // Memo para evitar renders en cascada si las referencias no cambian
  const value = useMemo(
    () => ({
      theme: state.theme,
      isDark: state.isDark,
      toggleTheme: state.toggleTheme,
      setTheme: state.setTheme,
      clearPreference: state.clearPreference,
    }),
    [state.theme, state.isDark, state.toggleTheme, state.setTheme, state.clearPreference]
  );

  return <DarkModeContext.Provider value={value}>{children}</DarkModeContext.Provider>;
}

// Hook para consumir el contexto en cualquier componente
export function useDarkMode() {
  const ctx = useContext(ContextModoOscuro);
  if (!ctx) {
    throw new Error("useDarkMode debe usarse dentro de un <DarkModeProvider>");
  }
  return ctx;
}

export default ContextModoOscuro;
