/** Public routes use real paths; existing account links and Auth fragments remain valid. */
export function normalizeRoute(value: string) {
  const [raw, query = ''] = value.split('?');
  let path = raw.replace(/\/+$/, '') || '/';
  if (path === '/services') return normalizeRoute(`/search${query ? `?${query}` : '?type=trainer'}`);
  const filters = new URLSearchParams(query);
  if (path === '/search' && ['groomer', 'handler'].includes(filters.get('type') || '')) {
    filters.set('moved', 'exhibitions'); filters.set('context', 'exhibitions');
    return `/esposizioni?${filters}`;
  }
  if (path === '/become-a-pro') path = '/become-pro';
  return path + (query ? `?${query}` : '');
}
export function privateRoute(path: string) {
  return /^\/(?:owner|pro|admin|account)(?:\/|$)/.test(path.split('?')[0]) || /^\/(?:signin|signup|forgot-password|reset-password)$/.test(path.split('?')[0]);
}
export function routeHref(path: string) {
  const safe = normalizeRoute(path);
  if (!safe.startsWith('/') || safe.startsWith('//')) return '/';
  // Keep the fragment available for the Supabase email callback.
  if (/^\/(?:signin|signup|forgot-password|reset-password|account\/(?:contacts|confirm-email))$/.test(safe.split('?')[0])) return safe;
  return privateRoute(safe) ? `/#${safe}` : safe;
}
export function readBrowserRoute() {
  if (typeof window === 'undefined') return '/';
  return normalizeRoute(window.location.hash.startsWith('#/') ? window.location.hash.slice(1) : window.location.pathname + window.location.search);
}
