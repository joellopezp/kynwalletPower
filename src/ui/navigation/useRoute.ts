import { useCallback, useEffect, useState } from 'react';

export type Path = '/login' | '/registro' | '/verificacion';

const PATHS: readonly Path[] = ['/login', '/registro', '/verificacion'];

/** Datos de navegación que no deben ir en la URL (FR-019). */
export type RouteState = { registeredEmail?: string };

type Route = { path: Path; state: RouteState };

function toPath(pathname: string): Path {
  return PATHS.find((path) => path === pathname) ?? '/login';
}

/** Valida history.state, que es una entrada externa (Constitución 5.1). */
function toState(value: unknown): RouteState {
  if (typeof value !== 'object' || value === null) return {};
  const { registeredEmail } = value as Record<string, unknown>;
  return typeof registeredEmail === 'string' ? { registeredEmail } : {};
}

function currentRoute(): Route {
  return { path: toPath(window.location.pathname), state: toState(window.history.state) };
}

/** Navegación mínima /login ↔ /registro con la History API, sin dependencias (research.md R5). */
export function useRoute() {
  const [route, setRoute] = useState<Route>(currentRoute);

  useEffect(() => {
    const onPopState = () => setRoute(currentRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: Path, state: RouteState = {}) => {
    window.history.pushState(state, '', path);
    setRoute({ path, state });
  }, []);

  /** Redirige sin dejar la ruta actual en el historial (CR-01, FR-031). */
  const replace = useCallback((path: Path, state: RouteState = {}) => {
    window.history.replaceState(state, '', path);
    setRoute({ path, state });
  }, []);

  return { path: route.path, state: route.state, navigate, replace };
}
