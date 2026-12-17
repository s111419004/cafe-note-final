export function loadStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function pushRecentCafeId(cafeId) {
  if (!cafeId) return [];
  const prev = loadStorage('cafe_notes_recent', []);
  const next = [cafeId, ...prev.filter((id) => id !== cafeId)].slice(0, 15);
  saveStorage('cafe_notes_recent', next);
  return next;
}
