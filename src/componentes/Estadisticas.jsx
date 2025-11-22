
import React, { useMemo } from "react";

function numero (n, fallback = 0) {
  const x = Number(n);
  return Number.isFinite(x) ? x : fallback;
}

function ultimaResena(rev) {

  const actualizada = rev?.fechaActualizacion ? new Date(rev.fechaActualizacion).getTime() : 0;
  const creada = rev?.fechaCreacion ? new Date(rev.fechaCreacion).getTime() : 0;
  return Math.max(actualizada, creada, 0);
}

function ultimaResenaPorJuego(resenas = []) {
 
  const porjuego = new Map();
  for (const rv of resenas) {
    if (!rv || !rv.juegoId) continue;
    const prev = porjuego.get(rv.juegoId);
    if (!prev || ultimaResena(rv) > ultimaResena(prev)) {
      porjuego.set(rv.juegoId, rv);
    }
  }
  return porjuego;
}

function contarPor(items = [], pickKey) {
  const por = new Map();
  for (const it of items) {
    const key = pickKey(it);
    if (!key) continue;
    por.set(key, (por.get(key) || 0) + 1);
  }
  return Array.from(por.entries()); 
}

function horasMedis(ultimoPorJuego) {
  let total = 0;
  for (const rv of ultimoPorJuego.values()) {
    total += numero(rv?.horasJugadas, 0);
  }
  return total;
}

function ultimoPuntuacion(ultimoPorJuego) {
  let sum = 0;
  let c = 0;
  for (const rv of ultimoPorJuego.values()) {
    if (rv?.puntuacion != null) {
      sum += numero(rv.puntuacion, 0);
      c++;
    }
  }
  return c > 0 ? sum / c : 0;
}

export default function Estadisticas({ juegos = [], resenas = [], titulo = "Estadísticas" }) {
  const {
    totaljuegos,
    completados,
    puntuacioncompleta, 
    horastotales,
    puntuacionpromedio,
    generoenu,
    plataformaenu,
  } = useMemo(() => {
    const totaljuegos = Array.isArray(juegos) ? juegos.length : 0;
    const completados = (juegos || []).filter((g) => Boolean(g?.completado)).length;
    const puntuacioncompleta = totaljuegos > 0 ? (completados / totaljuegos) * 100 : 0;     

    const ultimaporjuego = ultimaResenaPorJuego(resenas || []);
    const horastotales = horasMedis(ultimaporjuego);
    const puntuacionpromedio = ultimoPuntuacion(ultimaporjuego);

    const generoenu = contarPor(juegos || [], (g) => g?.genero?.trim()).filter(([k]) => !!k);
    const plataformaenu = contarPor(juegos || [], (g) => g?.plataforma?.trim()).filter(([k]) => !!k);

   
    generoenu.sort((a, b) => b[1] - a[1]);
    plataformaenu.sort((a, b) => b[1] - a[1]);

    return {
      totaljuegos,
      completados,
      puntuacioncompleta,
      horastotales,
      puntuacionpromedio,
      generoenu,
      plataformaenu,
    };
  }, [juegos, resenas]);

  const hoursLabel = horastotales === 1 ? "hora" : "horas";
  const compPct = Math.round(puntuacioncompleta);
  const avgRatingStr = puntuacionpromedio ? puntuacionpromedio.toFixed(2) : "0.00";


  const maxGenero = generoenu.length ? Math.max(...generoenu.map(([, c]) => c)) : 0;
  const maxPlataforma = plataformaenu.length ? Math.max(...plataformaenu.map(([, c]) => c)) : 0;

  return (
    <section className="estadisticas" aria-label="Estadísticas del usuario">
      <header className="estadisticas__encabezado">
        <h2 className="estadisticas__titulo">{titulo}</h2>
        <p className="estadisticas__subtitulo">
          Resumen de tu biblioteca y actividad de reseñas
        </p>
      </header>

      
      <div className="estad-kpis">
        <div className="estad-tarjeta">
          <div className="estad-tarjeta__etiqueta">Total de juegos</div>
          <div className="estad-tarjeta__valor">{totaljuegos}</div>
        </div>

        <div className="estad-tarjeta">
          <div className="estad-tarjeta__etiqueta">Completados</div>
          <div className="estad-tarjeta__valor">
            {completados}
            <span className="estad-tarjeta__sub"> ({compPct}%)</span>
          </div>
        </div>

        <div className="estad-tarjeta">
          <div className="estad-tarjeta__etiqueta">Horas jugadas</div>
          <div className="estad-tarjeta__valor">
            {horastotales}
            <span className="estad-tarjeta__sub"> {hoursLabel}</span>
          </div>
          <div className="estad-tarjeta__ayuda">Basado en la última reseña por juego</div>
        </div>

        <div className="estad-tarjeta">
          <div className="estad-tarjeta__etiqueta">Puntuación media</div>
          <div className="estad-tarjeta__valor">
            {avgRatingStr}
            <span className="estad-tarjeta__sub"> / 5</span>
          </div>
          <div className="estad-tarjeta__estrellas" aria-hidden="true">
            {"★".repeat(Math.round(puntuacionpromedio))}{" "}
            <span className="estad-tarjeta__estrellas--dim">
              {"☆".repeat(5 - Math.round(puntuacionpromedio))}
            </span>
          </div>
        </div>
      </div>

  
      <div className="estad-tableros">
   
        <div className="estad-donut" aria-label="Progreso de completados" role="img">
          <div
            className="estad-donut__aro"
            style={{
              
              background: `conic-gradient(var(--stats-cyan) ${compPct}%, var(--stats-track) ${compPct}% 100%)`,
            }}
          />
          <div className="estad-donut__centro">
            <div className="estad-donut__valor">{compPct}%</div>
            <div className="estad-donut__etiqueta">Completados</div>
          </div>
        </div>

        <div className="estad-barras" aria-label="Distribución por género">
          <h3 className="estad-barras__titulo">Géneros</h3>
          {generoenu.length === 0 ? (
            <div className="state-empty">Sin datos de géneros.</div>
          ) : (
            <ul className="estad-barras__lista">
              {generoenu.map(([genre, count]) => {
                const pct = maxGenero > 0 ? Math.round((count / maxGenero) * 100) : 0;
                return (
                  <li key={genre} className="estad-barra">
                    <span className="estad-barra__etiqueta" title={genre}>{genre}</span>
                    <div className="estad-barra__pista" aria-hidden="true">
                      <div
                        className="estad-barra__relleno"
                        style={{ width: `${pct}%` }}
                        title={`${count} juegos`}
                      />
                    </div>
                    <span className="estad-barra__valor">{count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="estad-barras" aria-label="Distribución por plataforma">
          <h3 className="estad-barras__titulo">Plataformas</h3>
          {plataformaenu.length === 0 ? (
            <div className="state-empty">Sin datos de plataformas.</div>
          ) : (
            <ul className="estad-barras__lista">
              {plataformaenu.map(([plat, count]) => {
                const pct = maxPlataforma > 0 ? Math.round((count / maxPlataforma) * 100) : 0;
                return (
                  <li key={plat} className="estad-barra">
                    <span className="estad-barra__etiqueta" title={plat}>{plat}</span>
                    <div className="estad-barra__pista" aria-hidden="true">
                      <div
                        className="estad-barra__relleno estad-barra__relleno--alt"
                        style={{ width: `${pct}%` }}
                        title={`${count} juegos`}
                      />
                    </div>
                    <span className="estad-barra__valor">{count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
