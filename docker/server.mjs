import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const SERVERS_PATH = path.resolve(__dirname, '..', 'data', 'servers.json');

let cachedData = { ok: true, total: 0, servers: [] };
try {
  cachedData = JSON.parse(fs.readFileSync(SERVERS_PATH, 'utf8'));
} catch (err) {
  console.error('Failed to load local servers.json:', err.message);
}

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Content-Type': 'application/json; charset=utf-8',
};

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, CORS);
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  if (url.pathname === '/health') {
    res.writeHead(200, CORS);
    res.end(JSON.stringify({ ok: true, total: cachedData.servers?.length || 0 }));
    return;
  }

  if (url.pathname === '/' || url.pathname === '/api/servers' || url.pathname === '/api/servers.json') {
    const lang = (url.searchParams.get('lang') || '').trim().toLowerCase();
    const mode = (url.searchParams.get('mode') || '').trim().toLowerCase();
    const country = (url.searchParams.get('country') || '').trim().toUpperCase();
    const tag = (url.searchParams.get('tag') || '').trim().toLowerCase();
    const q = (url.searchParams.get('q') || '').trim().toLowerCase();
    const verified = url.searchParams.get('verified') === '1' || url.searchParams.get('verified') === 'true';
    const featured = url.searchParams.get('featured') === '1' || url.searchParams.get('featured') === 'true';
    const compact = url.searchParams.get('compact') === '1' || url.searchParams.get('compact') === 'true';
    const limit = Math.max(0, Math.min(1500, Number(url.searchParams.get('limit') || 0) || 0));
    const offset = Math.max(0, Number(url.searchParams.get('offset') || 0) || 0);

    let list = Array.isArray(cachedData.servers) ? cachedData.servers : [];
    if (mode === 'license' || mode === 'offline') list = list.filter((s) => (s.accessMode || 'license') === mode);
    if (country) list = list.filter((s) => String(s.country || '').toUpperCase() === country);
    if (verified) list = list.filter((s) => Boolean(s.verified));
    if (featured) list = list.filter((s) => Boolean(s.featured));
    if (tag) list = list.filter((s) => Array.isArray(s.tags) && s.tags.some((t) => String(t).toLowerCase().includes(tag)));
    if (q) {
      list = list.filter((s) =>
        `${s.name} ${s.shortName} ${s.slug} ${s.ip} ${(s.tags || []).join(' ')}`.toLowerCase().includes(q)
      );
    }

    const total = list.length;
    if (offset > 0 || limit > 0) list = list.slice(offset, limit > 0 ? offset + limit : undefined);
    if (lang || compact) {
      list = list.map((s) => {
        const loc = (lang && s.locales?.[lang]) || s.locales?.en || s.locales?.uk || null;
        const next = { ...s, ...(loc ? { tagline: loc.tagline || s.tagline, description: loc.description || s.description } : {}) };
        if (compact) delete next.locales;
        return next;
      });
    }

    res.writeHead(200, { ...CORS, 'Cache-Control': 'public, max-age=300' });
    res.end(req.method === 'HEAD' ? undefined : JSON.stringify({ ...cachedData, total, returned: list.length, servers: list }));
    return;
  }

  res.writeHead(404, CORS);
  res.end(JSON.stringify({ ok: false, error: 'not_found' }));
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`MeowLab Server API container listening on http://0.0.0.0:${PORT} (${cachedData.servers?.length || 0} servers)`);
});
