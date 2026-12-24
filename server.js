/* ==========================================================================
   Samuel Gesese Roba — Portfolio static server with File IO visitor tracking
   Zero dependencies (Node.js built-ins only). Logs one JSON object per visit
   to visitors.log (JSON Lines):
     { "time": ISO timestamp, "page": path, "ip": client IP,
       "country": country name, "code": ISO-2, "flag": emoji }
   Country is resolved from the IP via free ipwho.is API with on-disk cache.
   One visit per IP is counted within VISITOR_WINDOW_MS (default 30 min) so
   refreshes, tab reloads, section navigation, and bursts do not inflate the
   total. Aggregate total + country counts are restored from
   visitor-baseline.json so they survive Render's ephemeral filesystem.

   API contract (CORS limited to ALLOWED_ORIGINS):
     GET  /health       -> 200 { status: "ok", count: number }   (no logging)
     GET  /api/visitors -> 200 { count, latest, countries }
     POST /api/visit    -> 200 { count, country, code, flag, countries, counted }
                        | 400 { error: string }
                           Body: { "page": "/#projects" }
     OPTIONS /api/*     -> 204 (preflight)
   ========================================================================== */

'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const LOG_FILE = path.join(ROOT, 'visitors.log');
const BASELINE_FILE = path.join(ROOT, 'visitor-baseline.json');
const GEO_CACHE_FILE = path.join(ROOT, 'geo-cache.json');
const SESSIONS_FILE = path.join(ROOT, 'visitor-sessions.json');
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT) || 4173;
const BASELINE_URL = process.env.BASELINE_URL || '';
const GEO_API = process.env.GEO_API || 'https://ipwho.is';
const VISITOR_WINDOW_MS = Math.max(1000, Number(process.env.VISITOR_WINDOW_MS) || 30 * 60 * 1000);
const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || 'https://samigithu.github.io')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
);

let baseline = 0;
let baselineCountries = new Map();
const geoCache = new Map();
const recentVisitors = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.pdf': 'application/pdf',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
};

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64);
  }
  if (typeof req.headers['x-real-ip'] === 'string' && req.headers['x-real-ip'].trim()) {
    return req.headers['x-real-ip'].trim().slice(0, 64);
  }
  const raw = req.socket.remoteAddress || 'unknown';
  return raw.replace(/^::ffff:/, '').slice(0, 64);
}

function sanitizePage(value) {
  if (typeof value !== 'string') return '/';
  const clean = value.replace(/[\r\n\t]/g, '').trim();
  if (!clean.startsWith('/') || clean.length > 200) return null;
  return clean;
}

function parseJsonFile(file) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch {
    return null;
  }
}

function loadBaseline() {
  const apply = (data) => {
    const count = Number(data?.count);
    baseline = Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
    baselineCountries = new Map();
    if (Array.isArray(data?.countries)) {
      for (const item of data.countries) {
        if (!/^[A-Z]{2}$/.test(String(item?.code || ''))) continue;
        baselineCountries.set(item.code, {
          code: item.code,
          country: String(item.country || ''),
          flag: String(item.flag || flagFromCode(item.code)),
          count: Math.max(0, Math.floor(Number(item.count) || 0))
        });
      }
    }
  };

  const applyRemote = async () => {
    if (!BASELINE_URL) return false;
    try {
      const res = await fetch(BASELINE_URL, { signal: AbortSignal.timeout(2500) });
      if (!res.ok) return false;
      apply(await res.json());
      return true;
    } catch (err) {
      console.error('Remote baseline fetch failed, using local file:', err.message);
      return false;
    }
  };

  return applyRemote().then((ok) => {
    if (!ok) apply(parseJsonFile(BASELINE_FILE));
  });
}

function loadGeoCache() {
  const data = parseJsonFile(GEO_CACHE_FILE);
  if (!data || typeof data !== 'object') return;
  for (const [ip, entry] of Object.entries(data)) {
    if (entry && typeof entry === 'object') geoCache.set(ip, entry);
  }
}

function saveGeoCache() {
  if (geoCache.size > 5000) geoCache.delete(geoCache.keys().next().value);
  fs.writeFile(GEO_CACHE_FILE, JSON.stringify(Object.fromEntries(geoCache)), 'utf8', (err) => {
    if (err) console.error('Geo cache write failed:', err.message);
  });
}

function loadSessions() {
  const data = parseJsonFile(SESSIONS_FILE);
  if (!data || typeof data !== 'object') return;
  const now = Date.now();
  for (const [ip, seenAt] of Object.entries(data)) {
    const ts = Number(seenAt);
    if (Number.isFinite(ts) && now - ts < VISITOR_WINDOW_MS) recentVisitors.set(ip, ts);
  }
}

function saveSessions() {
  fs.writeFile(SESSIONS_FILE, JSON.stringify(Object.fromEntries(recentVisitors)), 'utf8', (err) => {
    if (err) console.error('Visitor sessions write failed:', err.message);
  });
}

// Mark the IP as seen immediately to avoid concurrent requests slipping through
function isDuplicateVisit(ip) {
  if (!ip || ip === 'unknown') return false;
  const now = Date.now();
  const last = recentVisitors.get(ip);
  if (last !== undefined && now - last < VISITOR_WINDOW_MS) return true;
  if (recentVisitors.size > 10000) {
    for (const [key, ts] of recentVisitors) {
      if (now - ts >= VISITOR_WINDOW_MS) recentVisitors.delete(key);
    }
  }
  recentVisitors.set(ip, now);
  saveSessions();
  return false;
}

function isBotOrProbe(req) {
  const ua = String(req.headers['user-agent'] || '');
  return !ua || /render|uptime|monitor|healthcheck|statuspage/i.test(ua);
}

function flagFromCode(code) {
  if (!/^[A-Z]{2}$/.test(String(code || ''))) return '🌐';
  return String.fromCodePoint(...[...code].map((c) => 0x1F1E6 + c.charCodeAt(0) - 65));
}

function isPrivateIp(ip) {
  return !ip || ip === 'unknown' || ip === '::1' || ip.startsWith('127.')
    || ip.startsWith('10.') || ip.startsWith('192.168.')
    || /^172\.(1[6-9]|2\d|3[01])\./.test(ip)
    || ip.startsWith('fc') || ip.startsWith('fd') || ip.startsWith('fe80:');
}

async function lookupCountry(ip) {
  const unknown = { country: '', code: '', flag: '🌐' };
  if (isPrivateIp(ip)) return unknown;
  if (geoCache.has(ip)) return geoCache.get(ip);
  try {
    const url = `${GEO_API.replace(/\/+$/, '')}/${encodeURIComponent(ip)}?fields=country,country_code,flag.emoji`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    if (!res.ok) return unknown;
    const data = await res.json();
    if (data.success === false) return unknown;
    const code = typeof data.country_code === 'string' ? data.country_code.toUpperCase() : '';
    const result = {
      country: typeof data.country === 'string' ? data.country : '',
      code,
      flag: data.flag?.emoji || flagFromCode(code)
    };
    if (code) {
      geoCache.set(ip, result);
      saveGeoCache();
    }
    return result;
  } catch (err) {
    console.error('Geo lookup failed:', err.message);
    return unknown;
  }
}

function corsHeaders(req) {
  const origin = req.headers.origin;
  if (!origin) return {};
  let url;
  try { url = new URL(origin); } catch { return null; }
  const isSelf = Boolean(req.headers.host && url.host === req.headers.host);
  const isLocalDev = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(url.host)
    && (url.protocol === 'http:' || url.protocol === 'https:');
  if (!isSelf && !isLocalDev && !ALLOWED_ORIGINS.has(origin)) return null;
  return { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' };
}

// File IO: append one unique visit per IP per window (JSON Lines format)
function recordVisit(req, page, done) {
  const ip = clientIp(req);
  if (isBotOrProbe(req) || isDuplicateVisit(ip)) {
    if (typeof done === 'function') done(null, ip);
    return;
  }
  lookupCountry(ip).then((geo) => {
    const record = { time: new Date().toISOString(), page, ip, ...geo };
    fs.appendFile(LOG_FILE, `${JSON.stringify(record)}\n`, 'utf8', (err) => {
      if (err) console.error('Visitor log write failed:', err.message);
      if (typeof done === 'function') done(geo, ip);
    });
  });
}

function readVisits() {
  let content = '';
  try {
    content = fs.readFileSync(LOG_FILE, 'utf8');
  } catch (err) {
    if (err.code !== 'ENOENT') console.error('Visitor log read failed:', err.message);
    return [];
  }
  return content.split('\n').filter(Boolean).reduce((acc, line) => {
    try { acc.push(JSON.parse(line)); } catch { /* ignore malformed lines */ }
    return acc;
  }, []);
}

function totalCount() {
  return baseline + readVisits().length;
}

function countrySummary() {
  const map = new Map();
  for (const entry of baselineCountries.values()) {
    map.set(entry.code, { ...entry });
  }
  for (const visit of readVisits()) {
    const code = String(visit.code || '').toUpperCase();
    if (!/^[A-Z]{2}$/.test(code)) continue;
    const item = map.get(code) || {
      code,
      country: String(visit.country || ''),
      flag: visit.flag || flagFromCode(code),
      count: 0
    };
    item.count += 1;
    map.set(code, item);
  }
  return [...map.values()].sort((a, b) => b.count - a.count);
}

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': MIME['.json'],
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function handleApi(req, res, pathname) {
  const cors = corsHeaders(req);
  if (!cors) return sendJson(res, 403, { error: 'Origin not allowed' });

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '600',
      ...cors
    });
    return res.end();
  }

  if (pathname === '/health' && req.method === 'GET') {
    return sendJson(res, 200, { status: 'ok', count: totalCount() }, cors);
  }

  if (pathname === '/api/visitors' && req.method === 'GET') {
    return sendJson(res, 200, {
      count: totalCount(),
      latest: readVisits().slice(-5).reverse(),
      countries: countrySummary()
    }, cors);
  }

  if (pathname === '/api/visit' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 4096) req.destroy();
    });
    req.on('end', () => {
      let data = {};
      try { data = body ? JSON.parse(body) : {}; } catch {
        return sendJson(res, 400, { error: 'Invalid JSON body' }, cors);
      }
      const page = sanitizePage(data.page);
      if (!page) return sendJson(res, 400, { error: 'page must be a path starting with "/"' }, cors);
      recordVisit(req, page, (geo, ip) => {
        sendJson(res, 200, {
          count: totalCount(),
          ...(geo || geoCache.get(ip) || { country: '', code: '', flag: '🌐' }),
          countries: countrySummary(),
          counted: Boolean(geo)
        }, cors);
      });
    });
    return;
  }

  return sendJson(res, 404, { error: 'Not found' }, cors);
}

function serveStatic(req, res, pathname) {
  const rel = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const filePath = path.resolve(ROOT, rel);
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': MIME['.txt'] });
      return res.end('Not found');
    }

    if (req.method === 'GET' && path.extname(filePath) === '.html') {
      recordVisit(req, pathname);
    }

    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream',
      'Content-Length': stat.size,
      'Cache-Control': 'no-store'
    });
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;
  } catch {
    return sendJson(res, 400, { error: 'Invalid request URL' });
  }

  if (pathname.startsWith('/api/') || pathname === '/health') {
    return handleApi(req, res, pathname);
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed' });
  }
  serveStatic(req, res, pathname);
});

loadGeoCache();
loadSessions();
loadBaseline().then(() => {
  server.listen(PORT, HOST, () => {
    console.log(`Portfolio running at http://${HOST}:${PORT} (window: ${VISITOR_WINDOW_MS}ms, baseline: ${baseline}, log: ${LOG_FILE})`);
  });
});
