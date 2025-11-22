
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  listaResenas,
  listaResenasPorJuego,
  crearResena,
  actualizarResena,
  eliminarResena as apiDeleteResena,
} from "../api";

function getId(rv) {
  return rv?._id ?? rv?.id;
}

function genTempId() {
  return `tmp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}


function resenasaTs(rv) {
  const u = rv?.fechaActualizacion ? new Date(rv.fechaActualizacion).getTime() : 0;
  const c = rv?.fechaCreacion ? new Date(rv.fechaCreacion).getTime() : 0;
  return Math.max(u, c, 0);
}

export default function useResenas(options = {}) {
  const {
    autoLoad = true,
    initialJuegoId = "",
    timeoutMs = 12000,
  } = options;

  const [juegoId, setJuegoId] = useState(initialJuegoId || "");
  const [resenas, setResenas] = useState([]);
  const [cargando, setCargando] = useState(Boolean(autoLoad));
  const [error, setError] = useState(null);
  const [mutatingIds, setMutatingIds] = useState(() => new Set());

  const unmountedRef = useRef(false);
  useEffect(() => {
    return () => {
      unmountedRef.current = true;
    };
  }, []);

  const añadirMutante = useCallback((id) => {
    setMutatingIds((prev) => {
      const next = new Set(prev);
      next.add(String(id));
      return next;
    });
  }, []);
  const eliminarMutante = useCallback((id) => {
    setMutatingIds((prev) => {
      const next = new Set(prev);
      next.delete(String(id));
      return next;
    });
  }, []);

  const refreshResenas = useCallback(
    async (signal) => {
      setCargando(true);
      setError(null);
      try {
        const data = juegoId
          ? await listaResenasPorJuego(juegoId, { signal, timeoutMs })
          : await listaResenas({ signal, timeoutMs });

        const arr = Array.isArray(data) ? data : [];
       
        arr.sort((a, b) => resenasaTs(b) - resenasaTs(a));

        if (!unmountedRef.current) setResenas(arr);
      } catch (err) {
        if (!unmountedRef.current) setError(err?.message || "Error al cargar reseñas.");
      } finally {
        if (!unmountedRef.current) setCargando(false);
      }
    },
    [juegoId, timeoutMs]
  );

 
  useEffect(() => {
    if (!autoLoad) return;
    const controller = new AbortController();
    refreshResenas(controller.signal);
    return () => controller.abort();
  }, [autoLoad, refreshResenas, juegoId]);

 
  const crearResena = useCallback(
    async (payload) => {
      setError(null);
      const tempId = genTempId();
      const temp = {
        ...payload,
        _id: tempId,
        __temp: true,
        fechaCreacion: new Date().toISOString(),
      };
      
      setResenas((prev) => [temp, ...prev]);
      addMutating(tempId);
      try {
        const creado = await crearResena(payload, { timeoutMs });
        if (unmountedRef.current) return creado;
        setResenas((prev) => prev.map((r) => (getId(r) === tempId ? creado : r)));
        return creado;
      } catch (err) {
        if (!unmountedRef.current) {
          setResenas((prev) => prev.filter((r) => getId(r) !== tempId));
          setError(err?.message || "No se pudo crear la reseña.");
        }
        throw err;
      } finally {
        eliminarMutante(tempId);
      }
    },
    [addMutating, eliminarMutante, timeoutMs]
  );

  const actualizarResena = useCallback(
    async (id, patch) => {
      if (id == null) return;
      setError(null);
      addMutating(id);
      let snapshot = null;
      setResenas((prev) =>
        prev.map((r) => {
          if (String(getId(r)) === String(id)) {
            snapshot = r;
            return { ...r, ...patch, fechaActualizacion: new Date().toISOString() };
          }
          return r;
        })
      );
      try {
        const updated = await actualizarResena(id, patch, { timeoutMs });
        if (unmountedRef.current) return updated;
        setResenas((prev) =>  
          prev.map((r) => (String(getId(r)) === String(id) ? { ...r, ...updated } : r))
        );
        return updated;
      } catch (err) {
        if (!unmountedRef.current) {
         
          setResenas((prev) =>
            prev.map((r) => (String(getId(r)) === String(id) ? snapshot || r : r))
          );
          setError(err?.message || "No se pudo actualizar la reseña.");
        }
        throw err;
      } finally {
        eliminarMutante(id);
      }
    },
    [addMutating, eliminarMutante, timeoutMs]
  );

  const eliminarResena = useCallback(
    async (id) => {
      if (id == null) return;
      setError(null);
      addMutating(id);
      let removed = null;
      setResenas((prev) => {
        const next = [];
        for (const r of prev) {
          if (String(getId(r)) === String(id)) {
            removed = r;
            continue;
          }
          next.push(r);
        }
        return next;
      });
      try {
        await eliminarResena(id, { timeoutMs });
      } catch (err) {
        if (!unmountedRef.current) {
         
          setResenas((prev) => (removed ? [removed, ...prev] : prev));
          setError(err?.message || "No se pudo eliminar la reseña.");
        }
        throw err;
      } finally {
        eliminarMutante(id);
      }
    },
    [addMutating, eliminarMutante, timeoutMs]
  );


  const resenasPorId = useMemo(() => {
    const m = new Map();
    for (const r of resenas) {
      const id = getId(r);
      if (id != null) m.set(String(id), r);
    }
    return m;
  }, [resenas]);

  const cuentatotal = resenas.length;

  const ratingPromedio = useMemo(() => {
    if (!resenas.length) return 0;
    const sum = resenas.reduce((acc, r) => acc + (Number(r?.puntuacion) || 0), 0);
    return sum / resenas.length;
  }, [resenas]);

  const horasTotales = useMemo(() => {
    return resenas.reduce((acc, r) => acc + (Number(r?.horasJugadas) || 0), 0);
  }, [resenas]);

  return {
  
    resenas,
    resenasPorId,
    loading,
    error,
    mutatingIds,
    juegoId,
   
    setJuegoId,
    refreshResenas,
    crearResena,
    actualizarResena,
    eliminarResena,
 
    cuentatotal,
    ratingPromedio,
    horasTotales,
   
    setError,
    setResenas,
  };
}
