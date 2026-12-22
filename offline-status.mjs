const CACHE_PREFIX = 'openarcade-game-';

function readManifest(game) {
  const manifest = game?.offline;
  if (manifest == null) return { kind: 'missing' };
  if (
    typeof game?.id !== 'string' ||
    !/^[a-z0-9-]+$/.test(game.id) ||
    !manifest ||
    typeof manifest.cacheName !== 'string' ||
    !manifest.cacheName.startsWith(`${CACHE_PREFIX}${game.id}-`) ||
    !Array.isArray(manifest.assets) ||
    manifest.assets.length === 0 ||
    manifest.assets.some(asset => typeof asset !== 'string' || !asset.trim())
  ) return { kind: 'invalid' };
  return { kind: 'valid', manifest };
}

const status = (state, label) => Object.freeze({ state, label });

export async function getOfflineStatus(game, {
  cacheStorage = globalThis.caches,
  baseURL = globalThis.location?.href ?? 'https://localhost/'
} = {}) {
  const parsed = readManifest(game);
  if (parsed.kind === 'missing') return status('unavailable', 'Offline unavailable');
  if (parsed.kind === 'invalid') return status('invalid-manifest', 'Offline package invalid');
  const { manifest } = parsed;

  // CacheStorage exposes keys(), not has(). Use the platform API so readiness
  // checks work in real browsers rather than only in test doubles.
  if (
    !cacheStorage ||
    typeof cacheStorage.keys !== 'function' ||
    typeof cacheStorage.open !== 'function'
  ) return status('unsupported', 'Offline status unavailable');

  let assets;
  try {
    const base = new URL(baseURL);
    const scopePath = base.pathname.endsWith('/') ? base.pathname : `${base.pathname}/`;
    assets = manifest.assets.map(asset => new URL(asset, base));
    if (assets.some(url =>
      url.origin !== base.origin ||
      url.username ||
      url.password ||
      !url.pathname.startsWith(scopePath)
    )) return status('invalid-manifest', 'Offline package invalid');
  } catch {
    return status('invalid-manifest', 'Offline package invalid');
  }

  try {
    const cacheNames = await cacheStorage.keys();
    if (!Array.isArray(cacheNames)) {
      return status('storage-error', 'Offline storage could not be checked');
    }
    if (!cacheNames.includes(manifest.cacheName)) {
      return status('not-installed', 'Not installed offline');
    }

    const cache = await cacheStorage.open(manifest.cacheName);
    if (!cache || typeof cache.match !== 'function') {
      return status('storage-error', 'Offline storage could not be checked');
    }

    let present = 0;
    for (const asset of assets) {
      // CacheStorage can contain error responses too (for example a cached
      // 404). Only successful same-origin responses prove an asset is ready.
      const response = await cache.match(asset.href);
      if (response?.ok === true) present += 1;
    }

    if (present === assets.length) return status('installed', 'Available offline');
    if (present > 0) {
      return status('incomplete', `Offline files incomplete (${present}/${assets.length})`);
    }
    return status('not-installed', 'Not installed offline');
  } catch {
    return status('storage-error', 'Offline storage could not be checked');
  }
}
