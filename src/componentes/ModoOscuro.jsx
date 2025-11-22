
import React, { useEffect, useMemo, useState } from "react";
import "../estilos/ModoOscuro.css";


let useCtx;
try {

  ({ useDarkMode: useCtx } = require("../context/DarkModeContext"));
} catch {
  useCtx = undefined;
}

function getPreferredTheme() {
  // 1) localStorage
  const stored = typeof window !== "undefined" ? window.localStorage.getItem("theme") : null;
  if (stored === "dark" || stored === "light") return stored;
  // 2) prefers-color-scheme
  if (typeof window !== "undefined" && window.matchMedia) {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  // 3) default
  return "dark";
}

function applyThemeDom(theme) {
  if (typeof document !== "undefined") {
    document.documentElement.setAttribute("data-theme", theme);
  }
}

export default function ToggleModoOscuro() {
  // Si hay contexto, úsalo
  let ctx = null;
  try {
    ctx = typeof useCtx === "function" ? useCtx() : null;
  } catch {
    ctx = null;
  }

  // Fallback local si no hay contexto
  const [localTheme, setLocalTheme] = useState(() => getPreferredTheme());
  const theme = ctx?.theme || localTheme;

  useEffect(() => {
    // Aplica el tema actual al DOM y persiste si usamos fallback
    applyThemeDom(theme);
    if (!ctx) {
      try {
        window.localStorage.setItem("theme", theme);
      } catch {}
    }
  }, [theme, ctx]);

  const isDark = useMemo(() => theme === "dark", [theme]);

  const toggle = () => {
    if (ctx?.toggleTheme) {
      ctx.toggleTheme();
    } else if (ctx?.setTheme) {
      ctx.setTheme(isDark ? "light" : "dark");
    } else {
      setLocalTheme((t) => (t === "dark" ? "light" : "dark"));
    }
  };

  const ariaLabel = isDark ? "Cambiar a tema claro" : "Cambiar a tema oscuro";

  return (
    <button
      type="button"
      className={`dm-toggle ${isDark ? "is-dark" : "is-light"}`}
      onClick={toggle}
      title={ariaLabel}
      aria-label={ariaLabel}
      role="switch"
      aria-checked={isDark ? "true" : "false"}
    >
      <span className="dm-toggle__icon" aria-hidden="true">
        {isDark ? "🌙" : "☀️"}
      </span>
      <span className="dm-toggle__text">{isDark ? "Oscuro" : "Claro"}</span>
    </button>
  );
}
