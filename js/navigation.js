export const PAGE_ROUTES = {
  home: 'index.html',
  map: 'map.html',
  community: 'community.html',
  guide: 'guide.html',
  sitemap: 'sitemap.html',
};

export const TRANSITION_STORAGE_KEY = 'cafe_note_curtain_transition';

export function buildPageUrl(view, params = {}) {
  const base = PAGE_ROUTES[view] || 'index.html';
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && String(value) !== '') {
      search.set(key, String(value));
    }
  });
  const query = search.toString();
  return query ? `${base}?${query}` : base;
}

export function consumeIncomingCurtainTransition() {
  try {
    const raw = sessionStorage.getItem(TRANSITION_STORAGE_KEY);
    sessionStorage.removeItem(TRANSITION_STORAGE_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < 5000;
  } catch {
    return false;
  }
}

export function markOutgoingCurtainTransition() {
  try {
    sessionStorage.setItem(TRANSITION_STORAGE_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}
