
import React, { useEffect, useMemo, useState } from "react";
import "../estilos/juegoforma.css";

const GENeros = [
  "Acción",
  "Aventura",
  "RPG",
  "Estrategia",
  "Shooter",
  "Deportes",
  "Carreras",
  "Indie",
  "Puzzle",
  "Simulación",
];
const PLATaformas = ["PC", "PlayStation", "Xbox", "Nintendo Switch", "Mobile", "Otro"];

function isHttpUrl(value) {
  if (!value) return true; // URL opcional
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

function currentYearPlus(delta = 1) {
  return new Date().getFullYear() + (Number.isFinite(delta) ? delta : 0);
}

export default function GameForm({
  initialGame = null,
  onSubmit,
  onCancel,
  saving: savingProp,
  serverError,
}) {
  const isEdit = Boolean(initialGame && (initialGame._id || initialGame.id));
  const [form, setForm] = useState(() => ({
    titulo: initialGame?.titulo || "",
    genero: initialGame?.genero || "",
    plataforma: initialGame?.plataforma || "",
    anioLanzamiento: initialGame?.["añoLanzamiento"] ?? initialGame?.anioLanzamiento ?? "",
    desarrollador: initialGame?.desarrollador || "",
    imagenPortada: initialGame?.imagenPortada || "",
    descripcion: initialGame?.descripcion || "",
    completado: Boolean(initialGame?.completado),
  }));

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [coverOk, setCoverOk] = useState(true);

  const saving = savingProp ?? submitting;

  // Validación
  const yearMin = 1970;
  const yearMax = currentYearPlus(1);

  const validate = useMemo(
    () => (values) => {
      const e = {};
      const title = (values.titulo || "").trim();
      const platform = (values.plataforma || "").trim();
      const yearVal = String(values.anioLanzamiento || "").trim();
      const url = (values.imagenPortada || "").trim();

      if (!title) e.titulo = "El título es obligatorio.";
      else if (title.length < 2) e.titulo = "El título debe tener al menos 2 caracteres.";

      if (!platform) e.plataforma = "Selecciona una plataforma.";

      if (!yearVal) e.anioLanzamiento = "Indica el año.";
      else {
        const n = Number(yearVal);
        if (!Number.isInteger(n)) e.anioLanzamiento = "El año debe ser un número entero.";
        else if (n < yearMin || n > yearMax) {
          e.anioLanzamiento = `El año debe estar entre ${yearMin} y ${yearMax}.`;
        }
      }

      if (!isHttpUrl(url)) e.imagenPortada = "Debe ser una URL http(s) válida.";
      return e;
    },
    [yearMin, yearMax]
  );

  useEffect(() => {
    // Revalidar cuando cambie el formulario
    setErrors(validate(form));
  }, [form, validate]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onBlurField = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const currentErrors = validate(form);
    setErrors(currentErrors);
    setTouched({
      titulo: true,
      genero: true,
      plataforma: true,
      anioLanzamiento: true,
      desarrollador: true,
      imagenPortada: true,
      descripcion: true,
    });

    if (Object.keys(currentErrors).length > 0) return;

    // Construir payload con claves del backend (incluye "añoLanzamiento")
    const payload = {
      titulo: form.titulo.trim(),
      genero: form.genero || "",
      plataforma: form.plataforma,
      ["añoLanzamiento"]: Number(form.anioLanzamiento),
      desarrollador: form.desarrollador || "",
      imagenPortada: form.imagenPortada || "",
      descripcion: form.descripcion || "",
      completado: Boolean(form.completado),
    };

    try {
      if (!onSubmit || typeof onSubmit !== "function") return;
      if (savingProp === undefined) setSubmitting(true);
      await onSubmit(payload);
    } finally {
      if (savingProp === undefined) setSubmitting(false);
    }
  };

  return (
    <form className="game-form" onSubmit={handleSubmit} noValidate>
      <header className="game-form__header">
        <h2 className="game-form__title">
          {isEdit ? "Editar juego" : "Agregar juego"}
        </h2>
        {typeof onCancel === "function" && (
          <button
            type="button"
            className="gf-btn gf-btn--ghost"
            onClick={onCancel}
          >
            Cancelar
          </button>
        )}
      </header>

      {/* Información principal */}
      <div className="game-form__grid">
        {/* Columna: campos */}
        <div className="game-form__fields">
          {/* Título */}
          <div className="gf-field">
            <label htmlFor="titulo" className="gf-label">Título</label>
            <input
              id="titulo"
              name="titulo"
              className="gf-input"
              type="text"
              placeholder="The Witcher 3"
              value={form.titulo}
              onChange={(e) => setField("titulo", e.target.value)}
              onBlur={onBlurField}
              autoComplete="off"
              required
            />
            {touched.titulo && errors.titulo && (
              <div className="gf-error">{errors.titulo}</div>
            )}
          </div>

          {/* Género y Plataforma */}
          <div className="gf-row">
            <div className="gf-field">
              <label htmlFor="genero" className="gf-label">Género</label>
              <select
                id="genero"
                name="genero"
                className="gf-select"
                value={form.genero}
                onChange={(e) => setField("genero", e.target.value)}
                onBlur={onBlurField}
              >
                <option value="">Selecciona</option>
                {GENeros.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
              <div className="gf-help">Opcional</div>
            </div>

            <div className="gf-field">
              <label htmlFor="plataforma" className="gf-label">Plataforma</label>
              <select
                id="plataforma"
                name="plataforma"
                className="gf-select"
                value={form.plataforma}
                onChange={(e) => setField("plataforma", e.target.value)}
                onBlur={onBlurField}
                required
              >
                <option value="">Selecciona</option>
                {PLATaformas.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              {touched.plataforma && errors.plataforma && (
                <div className="gf-error">{errors.plataforma}</div>
              )}
            </div>
          </div>

          {/* Año y Desarrollador */}
          <div className="gf-row">
            <div className="gf-field">
              <label htmlFor="anioLanzamiento" className="gf-label">Año de lanzamiento</label>
              <input
                id="anioLanzamiento"
                name="anioLanzamiento"
                className="gf-input"
                type="number"
                inputMode="numeric"
                placeholder="2015"
                value={form.anioLanzamiento}
                onChange={(e) => setField("anioLanzamiento", e.target.value)}
                onBlur={onBlurField}
                min={yearMin}
                max={yearMax}
                required
              />
              {touched.anioLanzamiento && errors.anioLanzamiento && (
                <div className="gf-error">{errors.anioLanzamiento}</div>
              )}
            </div>

            <div className="gf-field">
              <label htmlFor="desarrollador" className="gf-label">Desarrollador</label>
              <input
                id="desarrollador"
                name="desarrollador"
                className="gf-input"
                type="text"
                placeholder="CD PROJEKT RED"
                value={form.desarrollador}
                onChange={(e) => setField("desarrollador", e.target.value)}
                onBlur={onBlurField}
                autoComplete="off"
              />
              <div className="gf-help">Opcional</div>
            </div>
          </div>

          {/* URL de portada */}
          <div className="gf-field">
            <label htmlFor="imagenPortada" className="gf-label">URL de portada</label>
            <input
              id="imagenPortada"
              name="imagenPortada"
              className="gf-input"
              type="url"
              placeholder="https://example.com/portada.jpg"
              value={form.imagenPortada}
              onChange={(e) => setField("imagenPortada", e.target.value)}
              onBlur={onBlurField}
              autoComplete="off"
            />
            {touched.imagenPortada && errors.imagenPortada && (
              <div className="gf-error">{errors.imagenPortada}</div>
            )}
            <div className="gf-help">http(s)://… — Recomendado 3:4</div>
          </div>

          {/* Descripción */}
          <div className="gf-field">
            <label htmlFor="descripcion" className="gf-label">Descripción</label>
            <textarea
              id="descripcion"
              name="descripcion"
              className="gf-textarea"
              rows={4}
              placeholder="Descripción breve del juego…"
              value={form.descripcion}
              onChange={(e) => setField("descripcion", e.target.value)}
              onBlur={onBlurField}
            />
            <div className="gf-help">Opcional</div>
          </div>

          {/* Completado */}
          <div className="gf-field gf-field--toggle">
            <label className="gf-label">Estado</label>
            <button
              type="button"
              className={`gf-toggle ${form.completado ? "is-on" : "is-off"}`}
              aria-pressed={form.completado ? "true" : "false"}
              onClick={() => setField("completado", !form.completado)}
            >
              {form.completado ? "Completado" : "Pendiente"}
            </button>
          </div>
        </div>

        {/* Columna: previsualización */}
        <aside className="game-form__preview">
          <div className="gf-cover">
            {form.imagenPortada ? (
              <img
                src={form.imagenPortada}
                alt={form.titulo ? `Portada de ${form.titulo}` : "Portada del juego"}
                onError={() => setCoverOk(false)}
                onLoad={() => setCoverOk(true)}
                loading="lazy"
              />
            ) : (
              <div className="gf-cover__placeholder">Sin portada</div>
            )}
            {form.imagenPortada && !coverOk && (
              <div className="gf-error gf-cover__error">No se pudo cargar la imagen.</div>
            )}
          </div>
          <div className="gf-summary">
            <div className="gf-summary__title">{form.titulo || "Título no definido"}</div>
            <div className="gf-summary__meta">
              <span>{form.genero || "Género"}</span>
              <span>·</span>
              <span>{form.plataforma || "Plataforma"}</span>
              <span>·</span>
              <span>{form.anioLanzamiento || "Año"}</span>
            </div>
          </div>
        </aside>
      </div>
      <footer className="game-form__footer">
        <button
          type="submit"
          className="gf-btn gf-btn--primary"
          disabled={saving}
        >
          {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Agregar juego"}
        </button>
      </footer>
      {serverError && (
        <div className="gf-error" role="alert">
          {String(serverError) || "Error del servidor"}
        </div>
      )}
    </form>
  );
}
