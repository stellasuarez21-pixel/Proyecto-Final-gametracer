
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listJuegos, createJuego, updateJuego, deleteJuego as apiDeleteJuego } from "../api";

function getId(game) {
  return game?._id ?? game?.id;
}

function genTempId() {
  return `tmp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function useGames(options = {}) {
  const {
    autoLoad = true,
    timeoutMs = 12000,
  } = options;

  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(Boolean(autoLoad));
  const [error, setError] = useState(null);

  // IDs que están en operación (update/delete/toggle/create)
  const [mutatingIds, setMutatingIds] = useState(() => new Set());

  // Para evitar estados después de unmount
  const unmountedRef = useRef(false);
  useEffect(() => {
    return () => {
      unmountedRef.current = true;
    };
  }, []);

  const refresh = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const data = await listJuegos({ signal, timeoutMs });
      if (!unmountedRef.current) {
        setGames(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      if (!unmountedRef.current) setError(err?.message || "Error al cargar los juegos.");
    } finally {
      if (!unmountedRef.current) setLoading(false);
    }
  }, [timeoutMs]);

  // Carga inicial con cancelación
  useEffect(() => {
    if (!autoLoad) return;
    const controller = new AbortController();
    refresh(controller.signal);
    return () => controller.abort();
  }, [autoLoad, refresh]);

  // Helpers para marcar IDs en mutación
  const addMutating = useCallback((id) => {
    setMutatingIds((prev) => {
      const next = new Set(prev);
      next.add(String(id));
      return next;
    });
  }, []);
  const removeMutating = useCallback((id) => {
    setMutatingIds((prev) => {
      const next = new Set(prev);
      next.delete(String(id));
      return next;
    });
  }, []);

  const createGame = useCallback(async (payload) => {
    setError(null);
    const tempId = genTempId();
    const tempGame = { ...payload, _id: tempId, __temp: true };
    // Optimista: insertamos arriba
    setGames((prev) => [tempGame, ...prev]);
    addMutating(tempId);
    try {
      const created = await createJuego(payload, { timeoutMs });
      if (unmountedRef.current) return created;
      const newId = getId(created);
      setGames((prev) =>
        prev.map((g) => (getId(g) === tempId ? { ...created } : g))
      );
      return created;
    } catch (err) {
      if (!unmountedRef.current) {
        // Rollback
        setGames((prev) => prev.filter((g) => getId(g) !== tempId));
        setError(err?.message || "No se pudo crear el juego.");
      }
      throw err;
    } finally {
      removeMutating(tempId);
    }
  }, [addMutating, removeMutating, timeoutMs]);

  const updateGame = useCallback(async (id, patch) => {
    if (id == null) return;
    setError(null);
    addMutating(id);
    let snapshot = null;
    setGames((prev) => {
      const next = prev.map((g) => {
        if (String(getId(g)) === String(id)) {
          snapshot = g;
          return { ...g, ...patch };
        }
        return g;
      });
      return next;
    });
    try {
      const updated = await updateJuego(id, patch, { timeoutMs });
      if (unmountedRef.current) return updated;
      setGames((prev) =>
        prev.map((g) => (String(getId(g)) === String(id) ? { ...g, ...updated } : g))
      );
      return updated;
    } catch (err) {
      if (!unmountedRef.current) {
        // Rollback al snapshot
        setGames((prev) =>
          prev.map((g) => (String(getId(g)) === String(id) ? snapshot || g : g))
        );
        setError(err?.message || "No se pudo actualizar el juego.");
      }
      throw err;
    } finally {
      removeMutating(id);
    }
  }, [addMutating, removeMutating, timeoutMs]);

  const toggleCompleted = useCallback(async (gameOrId, nextValue) => {
    const id = typeof gameOrId === "object" ? getId(gameOrId) : gameOrId;
    const current = typeof gameOrId === "object" ? Boolean(gameOrId?.completado) : undefined;
    const next = typeof nextValue === "boolean" ? nextValue : !current;
    return updateGame(id, { completado: next });
  }, [updateGame]);

  const deleteGame = useCallback(async (id) => {
    if (id == null) return;
    setError(null);
    addMutating(id);
    // Optimista: quitamos de la lista
    let removed = null;
    setGames((prev) => {
      const next = [];
      for (const g of prev) {
        if (String(getId(g)) === String(id)) {
          removed = g;
          continue;
        }
        next.push(g);
      }
      return next;
    });
    try {
      await apiDeleteJuego(id, { timeoutMs });
    } catch (err) {
      if (!unmountedRef.current) {
        // Rollback: reinsertamos en la posición original (al inicio si no sabemos la posición)
        setGames((prev) => (removed ? [removed, ...prev] : prev));
        setError(err?.message || "No se pudo eliminar el juego.");
      }
      throw err;
    } finally {
      removeMutating(id);
    }
  }, [addMutating, removeMutating, timeoutMs]);

  // Índice por id (derivado)
  const gamesById = useMemo(() => {
    const m = new Map();
    for (const g of games) {
      const id = getId(g);
      if (id != null) m.set(String(id), g);
    }
    return m;
  }, [games]);

  return {
    // estado
    games,
    gamesById,
    loading,
    error,
    mutatingIds,
    // acciones
    refresh,
    createGame,
    updateGame,
    deleteGame,
    toggleCompleted,
    // util
    setError,
    setGames,
  };
}
