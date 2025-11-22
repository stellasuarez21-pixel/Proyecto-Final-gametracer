// src/hooks/useDarkMode.jsx
// Hook para gestionar el tema oscuro/claro con preferencia de sistema y persistencia.
// Devuelve: { theme, isDark, toggleTheme, setTheme, clearPreference }
// - Persiste en localStorage (storageKey por defecto: "theme").
// - Si no hay preferencia guardada y respectSystem=true, sigue al sistema.
// - Aplica el tema en <html data-theme="dark|light"> para que los CSS lo lean.

import { useEffect, useMemo, useRef, useState } from "react";

function getSystemTheme() {
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function readStoredTheme(storageKey) {
  if (typeof window === "undefined") return null;
  try {
    const v = window.localStorage.getItem(storageKey);
    return v === "dark" || v === "light" ? v : null;
  } catch {
    return null;
  }
}

function writeStoredTheme(storageKey, value) {
  if (typeof window === "undefined") return;
  try {
    if (value == null) {
      window.localStorage.removeItem(storageKey);
    } else {
      window.localStorage.setItem(storageKey, value);
    }
  } catch {
    // ignorar
  }
}

function applyThemeDom(theme, attr = "data-theme") {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute(attr, theme);
}

export default function useDarkMode(options = {}) {
  const {
    storageKey = "theme",
    domAttribute = "data-theme",
    respectSystem = true,
    defaultTheme, // opcional: "dark"|"light"; si no, toma del sistema
    applyToDOM = true,
  } = options;

  // ¿Existe preferencia guardada?
  const stored = readStoredTheme(storageKey);

  // Tema inicial
  const initialTheme =
    stored ||
    defaultTheme ||
    (respectSystem ? getSystemTheme() : "dark");

  const [theme, setThemeState] = useState(initialTheme);
  // Si el usuario fija explícitamente (setTheme/toggle), guardamos en storage
  const explicitRef = useRef(Boolean(stored));

  // Aplica el tema al DOM y persiste si es explícito
  useEffect(() => {
    if (applyToDOM) applyThemeDom(theme, domAttribute);
    if (explicitRef.current) writeStoredTheme(storageKey, theme);
  }, [theme, applyToDOM, domAttribute, storageKey]);

  // Sigue cambios del sistema solo si no hay preferencia explícita
  useEffect(() => {
    if (!respectSystem || explicitRef.current || typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setThemeState(mql.matches ? "dark" : "light");
    try {
      mql.addEventListener("change", onChange);
    } catch {
      // Safari viejo
      mql.addListener(onChange);
    }
    return () => {
      try {
        mql.removeEventListener("change", onChange);
      } catch {
        mql.removeListener(onChange);
      }
    };
  }, [respectSystem]);

  const isDark = useMemo(() => theme === "dark", [theme]);

  const setTheme = (next) => {
    explicitRef.current = true;
    setThemeState(next === "light" ? "light" : "dark");
  };

  const toggleTheme = () => {
    explicitRef.current = true;
    setThemeState((t) => (t === "dark" ? "light" : "dark"));
  };

  // Borra preferencia del usuario y vuelve a seguir al sistema (si respectSystem)
  const clearPreference = () => {
    explicitRef.current = false;
    writeStoredTheme(storageKey, null);
    setThemeState(respectSystem ? getSystemTheme() : (defaultTheme || "dark"));
  };

  return {
    theme,
    isDark,
    toggleTheme,
    setTheme,
    clearPreference,
  };
}
