
import React, { useEffect, useMemo, useState } from "react";
import "../estilos/FormularioResena.css";

const Dificultades = ["Fácil", "Normal", "Difícil"];

function clamp(val, min, max) {
  const n = Number(val);
  if (Number.isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export default function FormularioResena({
  initialResena = null,
  juegos = [],
  onSubmit,
  onCancel,
  saving: savingProp,
  serverError,
  allowJuegoChange = true,
}) {
  const [form, setForm] = useState(() => ({
    juegoId: initialResena?.juegoId || (juegos[0]?._id ?? juegos[0]?.id ?? ""),
    puntuacion: clamp(initialResena?.puntuacion ?? 0, 1, 5) || 0,
    texto: initialResena?.["textoReseña"] ?? initialResena?.["textoResena"] ?? "",
    horasJugadas: initialResena?.horasJugadas ?? "",
    dificultad: initialResena?.dificultad || "Normal",
    recomendaria: typeof initialResena?.recomendaria === "boolean" ? initialResena.recomendaria : true,
  }));

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const saving = savingProp ?? submitting;

  
  const valida = useMemo(
    () => (values) => {
      const e = {};
      if (!values.juegoId) e.juegoId = "Selecciona un juego.";
      if (!values.puntuacion || values.puntuacion < 1 || values.puntuacion > 5) {
        e.puntuacion = "La puntuación debe estar entre 1 y 5.";
      }
      if (values.horasJugadas !== "" && Number(values.horasJugadas) < 0) {
        e.horasJugadas = "Las horas no pueden ser negativas.";
      }
      if (values.dificultad && !Dificultades.includes(values.dificultad)) {
        e.dificultad = "Dificultad inválida.";
      }
      const texto = (values.texto || "").trim();
      if (texto && texto.length < 5) {
        e.texto = "La reseña debe tener al menos 5 caracteres.";
      }
      return e;
    },
    []
  );

  useEffect(() => {
    setErrors(valida(form));
  }, [form, valida]);

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));
  const onBlurField = (e) => {
    const { name } = e.target;
    setTouched((t) => ({ ...t, [name]: true }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const currentErrors = valida(form);
    setErrors(currentErrors);
    setTouched({
      juegoId: true,
      puntuacion: true,
      texto: true,
      horasJugadas: true,
      dificultad: true,
      recomendaria: true,
    });
    if (Object.keys(currentErrors).length > 0) return;

    const payload = {
      juegoId: form.juegoId,
      puntuacion: clamp(form.puntuacion, 1, 5),
      ["textoReseña"]: (form.texto || "").trim(),
      horasJugadas: form.horasJugadas === "" ? 0 : Number(form.horasJugadas),
      dificultad: form.dificultad,
      recomendaria: Boolean(form.recomendaria),
    };

    try {
      if (!onSubmit || typeof onSubmit !== "function") return;
      if (savingProp === undefined) setSubmitting(true);
      await onSubmit(payload);
    } finally {
      if (savingProp === undefined) setSubmitting(false);
    }
  };

  const isEdit = Boolean(initialResena && (initialResena._id || initialResena.id));
  const hasGamesSelect = Array.isArray(juegos) && juegos.length > 0;

  return (
    <form className="resena-form" onSubmit={submit} noValidate>
      <header className="resena-form__header">
        <h2 className="resena-form__title">
          {isEdit ? "Editar reseña" : "Nueva reseña"}
        </h2>
        {typeof onCancel === "function" && (
          <button type="button" className="rf-btn rf-btn--ghost" onClick={onCancel}>
            Cancelar
          </button>
        )}
      </header>

      
      <div className="rf-field">
        <label htmlFor="juegoId" className="rf-label">Juego</label>
        {hasGamesSelect && allowJuegoChange ? (
          <select
            id="juegoId"
            name="juegoId"
            className="rf-select"
            value={form.juegoId}
            onChange={(e) => setField("juegoId", e.target.value)}
            onBlur={onBlurField}
            required
          >
            <option value="">Selecciona un juego</option>
            {juegos.map((g) => {
              const id = g._id || g.id;
              return (
                <option key={id} value={id}>
                  {g.titulo}
                </option>
              );
            })}
          </select>
        ) : (
          <input
            id="juegoId"
            name="juegoId"
            className="rf-input rf-input--readonly"
            type="text"
            value={
              (juegos.find((g) => (g._id || g.id) === form.juegoId)?.titulo) ||
              initialResena?.tituloJuego ||
              form.juegoId ||
              ""
            }
            onChange={() => {}}
            readOnly
          />
        )}
        {touched.juegoId && errors.juegoId && (
          <div className="rf-error">{errors.juegoId}</div>
        )}
      </div>

      
      <div className="rf-field">
        <span className="rf-label">Puntuación</span>
        <div className="rf-rating" role="radiogroup" aria-label="Puntuación">
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className="rf-rating__star" aria-label={`${n} estrella${n > 1 ? "s" : ""}`}>
              <input
                type="radio"
                name="puntuacion"
                value={n}
                checked={Number(form.puntuacion) === n}
                onChange={() => setField("puntuacion", n)}
                onBlur={onBlurField}
              />
              <span aria-hidden="true" className="rf-star">
                {Number(form.puntuacion) >= n ? "★" : "☆"}
              </span>
            </label>
          ))}
          {touched.puntuacion && errors.puntuacion && (
            <div className="rf-error rf-error--inline">{errors.puntuacion}</div>
          )}
        </div>
      </div>

      
      <div className="rf-row">
        <div className="rf-field">
          <label htmlFor="horasJugadas" className="rf-label">Horas jugadas</label>
          <input
            id="horasJugadas"
            name="horasJugadas"
            className="rf-input"
            type="number"
            inputMode="decimal"
            placeholder="0"
            min="0"
            value={form.horasJugadas}
            onChange={(e) => setField("horasJugadas", e.target.value)}
            onBlur={onBlurField}
          />
          <div className="rf-help">Opcional</div>
          {touched.horasJugadas && errors.horasJugadas && (
            <div className="rf-error">{errors.horasJugadas}</div>
          )}
        </div>

        <div className="rf-field">
          <label htmlFor="dificultad" className="rf-label">Dificultad</label>
          <select
            id="dificultad"
            name="dificultad"
            className="rf-select"
            value={form.dificultad}
            onChange={(e) => setField("dificultad", e.target.value)}
            onBlur={onBlurField}
          >
            {Dificultades.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

     
      <div className="rf-field rf-field--toggle">
        <span className="rf-label">¿Lo recomendarías?</span>
        <div className="rf-toggle-group" role="group" aria-label="Recomendación">
          <button
            type="button"
            className={`rf-toggle ${form.recomendaria ? "is-on" : ""}`}
            aria-pressed={form.recomendaria ? "true" : "false"}
            onClick={() => setField("recomendaria", true)}
          >
            Sí
          </button>
          <button
            type="button"
            className={`rf-toggle ${!form.recomendaria ? "is-on" : ""}`}
            aria-pressed={!form.recomendaria ? "true" : "false"}
            onClick={() => setField("recomendaria", false)}
          >
            No
          </button>
        </div>
      </div>

      
      <div className="rf-field">
        <label htmlFor="texto" className="rf-label">Reseña</label>
        <textarea
          id="texto"
          name="texto"
          className="rf-textarea"
          rows={4}
          placeholder="Cuenta tu experiencia…"
          value={form.texto}
          onChange={(e) => setField("texto", e.target.value)}
          onBlur={onBlurField}
        />
        <div className="rf-help">Opcional (mín. 5 caracteres si escribes algo)</div>
        {touched.texto && errors.texto && (
          <div className="rf-error">{errors.texto}</div>
        )}
      </div>

      
      {serverError && (
        <div className="rf-server-error" role="alert" aria-live="polite">
          {typeof serverError === "string" ? serverError : serverError.message || "Ocurrió un error."}
        </div>
      )}

      
      <footer className="resena-form__actions">
        {typeof onCancel === "function" && (
          <button type="button" className="rf-btn rf-btn--ghost" onClick={onCancel}>
            Cancelar
          </button>
        )}
        <button type="submit" className="rf-btn rf-btn--primary" disabled={saving}>
          {saving ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear reseña"}
        </button>
      </footer>
    </form>
  );
}
