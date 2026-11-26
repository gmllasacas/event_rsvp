export type AppRoute = 'home' | 'admin' | 'history';

/**
 * Extracts the base directory path (e.g. '/evento' or '')
 * by stripping trailing '/admin' or '/history' if present.
 */
export const getBaseUrl = (): string => {
  let path = window.location.pathname.replace(/\/+$/, '');
  if (path.endsWith('/admin')) {
    path = path.slice(0, -6);
  } else if (path.endsWith('/history')) {
    path = path.slice(0, -8);
  }
  return path || '';
};

/**
 * Returns the exact full URL path for a given route.
 */
export const getRouteUrl = (route: AppRoute): string => {
  const base = getBaseUrl();
  if (route === 'home') {
    return base ? `${base}/` : '/';
  }
  return base ? `${base}/${route}` : `/${route}`;
};

/**
 * Reads the current route strictly from window.location.pathname.
 */
export const getCurrentRoute = (): AppRoute => {
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  
  if (path.endsWith('/admin')) {
    return 'admin';
  }
  if (path.endsWith('/history')) {
    return 'history';
  }
  return 'home';
};

/**
 * Resolves the absolute API base path across environments:
 * - Vite dev server (port 5173 with proxy) -> '/api'
 * - Root domains or subfolders -> `${getBaseUrl()}/api`
 */
export const getApiBase = (): string => {
  if (typeof window === 'undefined') {
    return '/api';
  }

  if (window.location.port === '5173') {
    return '/api';
  }

  const pathname = window.location.pathname;
  if (pathname.includes('/dist')) {
    return pathname.replace(/\/dist.*$/, '/api');
  }

  const base = getBaseUrl();
  return base ? `${base}/api` : '/api';
};

/**
 * Pushes a new URL state to the browser history and triggers popstate.
 */
export const navigate = (to: AppRoute) => {
  const url = getRouteUrl(to);
  if (window.location.pathname !== url) {
    window.history.pushState({}, '', url);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
};

