export const DEFAULT_BASE_URL = 'https://meowlab.fun';

function normalizeBaseUrl(baseUrl) {
  return String(baseUrl || DEFAULT_BASE_URL).replace(/\/+$/, '');
}

function buildQuery(params) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) {
    if (v === undefined || v === null || v === '' || v === false) continue;
    sp.set(k, v === true ? '1' : String(v));
  }
  const str = sp.toString();
  return str ? `?${str}` : '';
}

async function fetchJson(url, { timeoutMs = 10000, signal, headers } = {}) {
  const controller = new AbortController();
  let timer = null;
  let onAbort = null;

  if (signal) {
    if (signal.aborted) {
      controller.abort(signal.reason);
    } else {
      onAbort = () => controller.abort(signal.reason);
      signal.addEventListener('abort', onAbort, { once: true });
    }
  }

  if (timeoutMs > 0) {
    timer = setTimeout(() => controller.abort(new Error(`MeowLab API request timed out after ${timeoutMs}ms`)), timeoutMs);
  }

  try {
    const res = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(headers || {}),
      },
    });
    if (!res.ok) {
      throw new Error(`MeowLab API HTTP ${res.status} for ${url}`);
    }
    return await res.json();
  } finally {
    if (timer) clearTimeout(timer);
    if (signal && onAbort) signal.removeEventListener('abort', onAbort);
  }
}

export function createMeowLabClient(config = {}) {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const defaultLang = config.lang || '';
  const defaultTimeoutMs = config.timeoutMs ?? 10000;
  const cacheTtlMs = config.cacheTtlMs ?? 60_000;
  const defaultHeaders = config.headers || {};
  const cache = new Map();

  async function cachedFetch(url, opts = {}) {
    const ttl = opts.cacheTtlMs ?? cacheTtlMs;
    const now = Date.now();
    if (ttl > 0 && !opts.noCache) {
      const hit = cache.get(url);
      if (hit && now - hit.ts < ttl) return hit.data;
    }
    const data = await fetchJson(url, {
      timeoutMs: opts.timeoutMs ?? defaultTimeoutMs,
      signal: opts.signal,
      headers: { ...defaultHeaders, ...(opts.headers || {}) },
    });
    if (ttl > 0 && !opts.noCache) {
      cache.set(url, { ts: now, data });
    }
    return data;
  }

  async function getServers(options = {}) {
    const query = buildQuery({
      lang: options.lang ?? defaultLang,
      mode: options.mode,
      country: options.country,
      tag: options.tag,
      verified: options.verified,
      featured: options.featured,
      compact: options.compact,
      q: options.q,
      limit: options.limit,
      offset: options.offset,
    });
    return cachedFetch(`${baseUrl}/api/servers${query}`, options);
  }

  async function getServerBySlug(slug, options = {}) {
    const clean = String(slug || '').trim().toLowerCase();
    if (!clean) return null;
    const res = await getServers({ ...options, q: clean, limit: 50 });
    const list = Array.isArray(res?.servers) ? res.servers : [];
    return list.find((s) => String(s.slug || '').toLowerCase() === clean) || null;
  }

  async function searchServers(query, options = {}) {
    return getServers({ ...options, q: String(query || '').trim() });
  }

  async function getSafetyIndex(options = {}) {
    const query = buildQuery({
      status: options.status,
      category: options.category,
      slug: options.slug,
      q: options.q,
    });
    return cachedFetch(`${baseUrl}/api/safety${query}`, options);
  }

  async function checkProjectSafety(slug, options = {}) {
    const clean = String(slug || '').trim().toLowerCase();
    if (!clean) return null;
    const res = await getSafetyIndex({ ...options, slug: clean });
    const list = Array.isArray(res?.projects) ? res.projects : [];
    return list[0] || null;
  }

  function clearCache() {
    cache.clear();
  }

  return {
    getServers,
    getServerBySlug,
    searchServers,
    getSafetyIndex,
    checkProjectSafety,
    clearCache,
  };
}

const defaultClient = createMeowLabClient();

export const getServers = (options) =>
  options?.baseUrl ? createMeowLabClient({ baseUrl: options.baseUrl, cacheTtlMs: options.cacheTtlMs }).getServers(options) : defaultClient.getServers(options);

export const getServerBySlug = (slug, options) =>
  options?.baseUrl ? createMeowLabClient({ baseUrl: options.baseUrl, cacheTtlMs: options.cacheTtlMs }).getServerBySlug(slug, options) : defaultClient.getServerBySlug(slug, options);

export const searchServers = (query, options) =>
  options?.baseUrl ? createMeowLabClient({ baseUrl: options.baseUrl, cacheTtlMs: options.cacheTtlMs }).searchServers(query, options) : defaultClient.searchServers(query, options);

export const getSafetyIndex = (options) =>
  options?.baseUrl ? createMeowLabClient({ baseUrl: options.baseUrl, cacheTtlMs: options.cacheTtlMs }).getSafetyIndex(options) : defaultClient.getSafetyIndex(options);

export const checkProjectSafety = (slug, options) =>
  options?.baseUrl ? createMeowLabClient({ baseUrl: options.baseUrl, cacheTtlMs: options.cacheTtlMs }).checkProjectSafety(slug, options) : defaultClient.checkProjectSafety(slug, options);

export default {
  DEFAULT_BASE_URL,
  createMeowLabClient,
  getServers,
  getServerBySlug,
  searchServers,
  getSafetyIndex,
  checkProjectSafety,
};
