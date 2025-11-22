
import React, { useEffect, useMemo, useRef, useState } from "react";
import "../estilos/banner.css";

const DEFAULT_IMAGES = [
  {
    src: "https://s1.ppllstatics.com/elcorreo/www/multimedia/202112/14/media/cortadas/H2x1_NSwitch_MarioPartySuperStars-kMfH-U160250822368h2-1248x770@El%20Correo.jpg",
    title: "Ten seguimiento de tus juegos",
    link: "/biblioteca",
    ctaLabel: "Ver biblioteca",
  },
  {
    src: "https://gmedia.playstation.com/is/image/SIEPDC/ps5-games-keyart-01-en-30aug22?$facebook$",
    title: "Registra tu proceso y tus opiniones",
    link: "/reseñas",
    ctaLabel: "Ver reseñas",
  },
  {
    src: "https://i.blogs.es/8b61d8/apps.18642.14450105286512512.cab7ef72-07af-4401-aca5-e8636b61cce0/1366_2000.jpg",
    title: "Ve tus estadisticas",
    link: "/estadisticas",
    ctaLabel: "Ver estadísticas",
  },
];

export default function BannerPrincipal({
  images = DEFAULT_IMAGES,
  autoPlay = true,
  intervalMs = 5000,
  showIndicators = true,
  showArrows = true,
  loop = true,
  ariaLabel = "Destacados",
}) {
  const slides = Array.isArray(images) && images.length ? images : DEFAULT_IMAGES;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const count = slides.length;
  const timerRef = useRef(null);

  const goTo = (i) => {
    if (count === 0) return;
    if (loop) {
      const next = (i + count) % count;
      setIndex(next);
    } else {
      setIndex(Math.max(0, Math.min(i, count - 1)));
    }
  };

  const next = () => goTo(index + 1);
  const prev = () => goTo(index - 1);

  // Prefiere menos movimiento
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduceMotion(!!mql.matches);
    apply();
    try {
      mql.addEventListener("change", apply);
      return () => mql.removeEventListener("change", apply);
    } catch {
      mql.addListener(apply);
      return () => mql.removeListener(apply);
    }
  }, []);

  // Auto-rotación
  useEffect(() => {
    if (!autoPlay || paused || reduceMotion || count < 2) return;
    timerRef.current = setInterval(next, intervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [autoPlay, paused, reduceMotion, count, intervalMs, index]); // index en deps para reiniciar intervalo

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const currentSlide = useMemo(() => slides[index], [slides, index]);

  return (
    <section
      className="hero-banner"
      aria-label={ariaLabel}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
     
      <div className="sr-only" aria-live="polite">
        {currentSlide?.title || ""}
      </div>

      <div
        className="hero-banner__viewport"
        role="group"
        aria-roledescription="carousel"
        aria-label="Carrusel de destacados"
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {slides.map((item, i) => {
          const isActive = i === index;
          return (
            <figure
              key={i}
              className={`hero-slide ${isActive ? "is-active" : ""}`}
              aria-hidden={isActive ? "false" : "true"}
            >
              <img
                src={item.src}
                alt={item.alt || ""}
                loading="lazy"
                className="hero-slide__img"
              />
              {(item.title || item.subtitle || item.ctaLabel) && (
                <figcaption className="hero-slide__caption">
                  {item.title && <h2 className="hero-slide__title">{item.title}</h2>}
                  {item.subtitle && (
                    <p className="hero-slide__subtitle">{item.subtitle}</p>
                  )}
                  {item.link && item.ctaLabel && (
                    <a className="hero-slide__cta" href={item.link}>
                      {item.ctaLabel}
                    </a>
                  )}
                </figcaption>
              )}
              {/* Overlay gradiente sutil */}
              <div className="hero-slide__overlay" aria-hidden="true" />
            </figure>
          );
        })}
      </div>

      {/* Flechas */}
      {showArrows && count > 1 && (
        <div className="hero-banner__arrows">
          <button
            type="button"
            className="hb-btn hb-btn--arrow"
            onClick={prev}
            aria-label="Anterior"
            title="Anterior"
          >
            ‹
          </button>
          <button
            type="button"
            className="hb-btn hb-btn--arrow"
            onClick={next}
            aria-label="Siguiente"
            title="Siguiente"
          >
            ›
          </button>
        </div>
      )}

      {/* Indicadores */}
      {showIndicators && count > 1 && (
        <div className="hero-banner__dots" role="tablist" aria-label="Diapositivas">
          {slides.map((_, i) => {
            const active = i === index;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={active ? "true" : "false"}
                className={`hb-dot ${active ? "is-active" : ""}`}
                onClick={() => goTo(i)}
                aria-label={`Ir a la diapositiva ${i + 1}`}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}
