// localStorage can throw (private mode, storage full, blocked cookies): never let it break the site.
export function readStore(key, fallback = null) {
  try {
    const v = window.localStorage.getItem(key);
    return v === null ? fallback : v;
  } catch {
    return fallback;
  }
}

export function writeStore(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // ignore: the choice just will not survive a reload
  }
}
