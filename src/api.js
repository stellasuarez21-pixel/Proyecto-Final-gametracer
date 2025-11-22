const ENV_BASE_URL =
  (typeof process !== "undefined" && process.env && process.env.REACT_APP_API_URL) ||
  (typeof import.meta !== "undefined" && import.meta && import.meta.env && import.meta.env.VITE_API_URL) ||
  "";

let BASE_URL = (ENV_BASE_URL || "").replace(/\/+$/, "");

export function setBaseUrl(url) {
  BASE_URL = (url || "").replace(/\/+$/, "");
}

export function getBaseUrl() {
  return BASE_URL;
}

function buildUrl(pathSegments = [], query = undefined) {
  const base = BASE_URL ? BASE_URL.replace(/\/+$/, "") : "";
  const parts = Array.isArray(pathSegments) ? pathSegments : [String(pathSegments || "")];
  const encoded = parts
    .filter(Boolean)
    .map(String)
    .map((seg) => seg.replace(/^\/+|\/+$/g, ""))
    .map((seg) => encodeURIComponent(seg));
  const url = `${base}/${encoded.join("/")}`.replace(/\/+/g, "/");
  const qs = buildQuery(query);
  return qs ? `${url}?${qs}` : url;
}


function buildQuery(query) {
  if (!query || typeof query !== "object") return "";
  const params = [];
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      for (const v of value) {
        if (v === undefined || v === null || v === "") continue;
        params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`);
      }
    } else {
      params.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    }
  }
  return params.join("&");
}


function withTimeoutSignal({ signal: externalSignal, timeoutMs } = {}) {
  if (!timeoutMs && !externalSignal) return { signal: undefined, cleanup: () => {} };

  const controller = new AbortController();
  let timeoutId;

  const onExternalAbort = () => controller.abort(externalSignal?.reason || new DOMException("Aborted", "AbortError"));

  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort(externalSignal.reason || new DOMException("Aborted", "AbortError"));
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  if (timeoutMs && Number.isFinite(timeoutMs) && timeoutMs > 0) {
    timeoutId = setTimeout(() => {
      controller.abort(new DOMException("Timeout", "TimeoutError"));
    }, timeoutMs);
  }

  const cleanup = () => {
    if (timeoutId) clearTimeout(timeoutId);
    if (externalSignal) externalSignal.removeEventListener("abort", onExternalAbort);
  };

  return { signal: controller.signal, cleanup };
}


async function normalizaError(response, url) {
  let payload = null;
  let message = response.statusText || "Error de red";
  try {
    const ct = response.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      payload = await response.json();
      if (payload && typeof payload.message === "string") {
        message = payload.message;
      }
    } else {
      const text = await response.text();
      if (text) message = text;
    }
  } catch {
  }

  const err = new Error(message);
  err.status = response.status;
  err.payload = payload;
  err.url = url;
  return err;
}


async function request({ method = "GET", path = [], query, body, headers, signal, timeoutMs = 12000 } = {}) {
  const url = buildUrl(path, query);
  const { signal: mergedSignal, cleanup } = withTimeoutSignal({ signal, timeoutMs });

  const opts = {
    method,
    headers: {
      ...(headers || {}),
    },
    signal: mergedSignal,
  };

  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  if (body !== undefined && body !== null) {
    if (isFormData) {
      opts.body = body;
    } else {
      opts.headers["Content-Type"] = opts.headers["Content-Type"] || "application/json";
      opts.body = typeof body === "string" ? body : JSON.stringify(body);
    }
  }

  try {
    const res = await fetch(url, opts);

    if (!res.ok) {
      throw await normalizaError(res, url);
    }

    if (res.status === 204) return null; 

    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      return await res.json();
    }
    return await res.text();
  } catch (err) {
    if (err?.name === "AbortError") {
      const e = new Error("Solicitud cancelada");
      e.code = "ABORT_ERR";
      throw e;
    }
    if (err?.name === "TimeoutError") {
      const e = new Error("Tiempo de espera agotado");
      e.code = "TIMEOUT_ERR";
      throw e;
    }
    throw err;
  } finally {
    cleanup();
  }
}

// endpoints: definimos los segmentos de ruta que usa el cliente
const PATHS = {
  juegos: ["api", "juegos"],
  juego: (id) => ["api", "juegos", String(id)],
  resenas: ["api", "resenas"],
  resenasPorJuego: (juegoId) => ["api", "resenas", "juego", String(juegoId)],
};

// juegos
// get
export function listaJuegos({ signal, timeoutMs } = {}) {
  return request({ method: "GET", path: PATHS.juegos, signal, timeoutMs });
}

// get
export function obtenerJuego(id, { signal, timeoutMs } = {}) {
  return request({ method: "GET", path: PATHS.juego(id), signal, timeoutMs });
}

/**
 * POST /api/juegos
 * @param {Object} data - { titulo, genero, plataforma, añoLanzamiento, desarrollador, imagenPortada, descripcion, completado }
 */
export function crearJuego(data, { signal, timeoutMs } = {}) {
  return request({ method: "POST", path: PATHS.juegos, body: data, signal, timeoutMs });
}

// put
export function actualizarJuego(id, data, { signal, timeoutMs } = {}) {
  return request({ method: "PUT", path: PATHS.juego(id), body: data, signal, timeoutMs });
}

// delete
export function eliminarJuego(id, { signal, timeoutMs } = {}) {
  return request({ method: "DELETE", path: PATHS.juego(id), signal, timeoutMs });
}



// get
export function listaResenas({ signal, timeoutMs } = {}) {
  return request({ method: "GET", path: PATHS.resenas, signal, timeoutMs });
}

// get
export function listaResenasPorJuego(juegoId, { signal, timeoutMs } = {}) {
  return request({ method: "GET", path: PATHS.resenasPorJuego(juegoId), signal, timeoutMs });
}

/**
 * @param {Object} data 
 */
export function crearResena(data, { signal, timeoutMs } = {}) {
  return request({ method: "POST", path: PATHS.resenas, body: data, signal, timeoutMs });
}

// put
export function actualizarResena(id, data, { signal, timeoutMs } = {}) {
  return request({ method: "PUT", path: [...PATHS.resenas, String(id)], body: data, signal, timeoutMs });
}

// delete
export function eliminarResena(id, { signal, timeoutMs } = {}) {
  return request({ method: "DELETE", path: [...PATHS.resenas, String(id)], signal, timeoutMs });
}


export const api = {
  setBaseUrl,
  getBaseUrl,
  listaJuegos,
  obtenerJuego,
  crearJuego,
  actualizarJuego,
  eliminarJuego,
  listaResenas,
  listaResenasPorJuego,
  crearResena,
  actualizarResena,
  eliminarResena,
  request,
};

export const listJuegos = listaJuegos;
export const getJuego = obtenerJuego;
export const createJuego = crearJuego;
export const updateJuego = actualizarJuego;
export const deleteJuego = eliminarJuego;
export const listResenas = listaResenas;