/* ==========================================================================
   Samuel Gesese Roba — Portfolio static server with File IO visitor tracking
   Zero dependencies (Node.js built-ins only). Logs one JSON object per visit
   to visitors.log: { "time": ISO timestamp, "page": path, "ip": client IP }
   Aggregate total is restored from visitor-baseline.json on startup so the
   count survives Render's ephemeral filesystem / idle spin-down.

   API contract (CORS limited to ALLOWED_ORIGINS):
     GET  /health       -> 200 { status: "ok", count: number }   (no logging)
     GET  /api/visitors -> 200 { count: number, latest: Visit[] }
     POST /api/visit    -> 200 { count: number } | 400 { error: string }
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
const HOST = process.env.HOST || '127.0.0.1';
const PORT = Number(process.env.PORT) || 4173;
const BASELINE_URL = process.env.BASELINE_URL || '';
const ALLOWED_ORIGINS = new Set(
  (process.env.ALLOWED_ORIGINS || 'https://samigithu.github.io')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean)
);

let baseline = 0;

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

function parseBaseline(text) {
  try {
    const count = Number(JSON.parse(text.replace(/^\uFEFF/, '')).count);
    return Number.isFinite(count) && count >= 0 ? Math.floor(count) : 0;
  } catch {
    return 0;
  }
}

async function loadBaseline() {
  if (BASELINE_URL) {
    try {
      const res = await fetch(BASELINE_URL, { signal: AbortSignal.timeout(2500) });
      if (res.ok) return parseBaseline(await res.text());
    } catch (err) {
      console.error('Remote baseline fetch failed, using local file:', err.message);
    }
  }
  try {
    return parseBaseline(fs.readFileSync(BASELINE_FILE, 'utf8'));
  } catch {
    return 0;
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

// File IO: append one visit record per line (JSON Lines format)
function logVisit(page, ip, done) {
  const record = { time: new Date().toISOString(), page, ip };
  fs.appendFile(LOG_FILE, `${JSON.stringify(record)}\n`, 'utf8', (err) => {
    if (err) console.error('Visitor log write failed:', err.message);
    if (typeof done === 'function') done();
  });
  return record;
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
    const visits = readVisits();
    return sendJson(res, 200, {
      count: totalCount(),
      latest: visits.slice(-5).reverse()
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
      logVisit(page, clientIp(req), () => {
        sendJson(res, 200, { count: totalCount() }, cors);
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
      logVisit(pathname, clientIp(req));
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

loadBaseline().then((count) => {
  baseline = count;
  server.listen(PORT, HOST, () => {
    console.log(`Portfolio running at http://${HOST}:${PORT} (baseline: ${baseline}, log: ${LOG_FILE})`);
  });
});
