const http = require('node:http');
const crypto = require('crypto');
const fs = require('node:fs');
const path = require('node:path');
const { WebSocketServer } = require('ws');
const { q, pool, withTenant, hasDatabase, activateMockFallback, isMock } = require('./src/db');
const storage = require('./src/storage');
const { handleApi, toHttpError, HttpError, authorizeLiveTalkUpgrade } = require('./src/api');
const sec = require('./src/security');
const { createLimiter } = sec;
const ai = require('./src/ai');
const langtalk = require('./src/langtalk');
const seo = require('./src/seo');
const tenancy = require('./src/tenancy');
const platform = require('./src/platform');
// Ortak içerik (ES modülü): sunucu tarafında bir kez yüklenir
const contentReady = import(require('node:url').pathToFileURL(path.join(__dirname, 'public', 'content.mjs')).href);

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC = fs.existsSync(path.join(__dirname, 'dist', 'index.html')) ? path.join(__dirname, 'dist') : path.join(__dirname, 'public');
const robotsPath = path.join(PUBLIC, 'robots.txt');
const ROBOTS = fs.readFileSync(fs.existsSync(robotsPath) ? robotsPath : path.join(__dirname, 'public', 'robots.txt'), 'utf8');
const BODY_LIMIT = 8 * 1024 * 1024;
// Varsayılanlar bilinçli olarak sıkı; Render panelinde env değişkenleriyle yükseltilebilir.
// Eski varsayılanlar (30000/dk, 3000/dk, 600/dk) tek bir IP'nin okulu çökertmesine
// veya anonim AI/eposta harcaması yapmasına izin verecek kadar yüksekti.
const IP_BACKSTOP = createLimiter({ max: Number(process.env.IP_RATE_PER_MIN || 1200), windowMs: 60 * 1000 });
const API_LIMIT = createLimiter({ max: Number(process.env.API_RATE_PER_MIN || 300), windowMs: 60 * 1000 });
const WRITE_LIMIT = createLimiter({ max: Number(process.env.WRITE_RATE_PER_MIN || 60), windowMs: 60 * 1000 });
// Oturumsuz istekler için ek katman: cookie yoksa IP daha sıkı sayılır.
const ANON_LIMIT = createLimiter({ max: Number(process.env.ANON_RATE_PER_MIN || 30), windowMs: 60 * 1000 });
const ANON_DAY_LIMIT = createLimiter({ max: Number(process.env.ANON_RATE_PER_DAY || 3000), windowMs: 24 * 60 * 60 * 1000 });
// ---- Kopyalama (HTTrack, wget, WebCopier vb.) koruması ----
const STATIC_LIMIT = createLimiter({ max: Number(process.env.STATIC_RATE_PER_MIN || 600), windowMs: 60 * 1000 });
const HASHED_ASSET = /\.[A-Za-z0-9]{8,}\.(js|css|woff2?|png|jpg)$/;
const BOT_UA = /httrack|webcopier|teleport|offline\s?explorer|sitesucker|webzip|webreaper|grab-site|getleft|website\s?quester|wget|scrapy|sitesnagger/i;
// Gizli tuzak: normal kullanıcı bu adresleri görmez; kopyalayıcılar bağlantıları izleyince yakalanır.
const TRAP = /^\/(gizli-dizin|wp-admin|wp-login\.php|\.env|\.git|phpmyadmin)(\/|$)/i;
const BAN_MS = 60 * 60 * 1000;
const bans = new Map();
const isBanned = key => (bans.get(key) ?? 0) > Date.now();
setInterval(() => { const now = Date.now(); for (const [key, until] of bans) if (until <= now) bans.delete(key); }, 10 * 60 * 1000).unref();
// Site adresi: PUBLIC_URL tanımlıysa o, değilse istek adresi (Render'da https).
const siteBase = req => {
  if (process.env.PUBLIC_URL) return process.env.PUBLIC_URL.replace(/\/$/, '');
  const proto = process.env.NODE_ENV === 'production' ? 'https' : 'http';
  return `${proto}://${req.headers['x-forwarded-host'] || req.headers.host || 'localhost'}`;
};
const clientKey = req => {
  if (process.env.TRUST_PROXY) {
    const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
    if (forwarded) return forwarded;
  }
  return req.socket.remoteAddress || 'unknown';
};
const MIME = {
  '.mjs': 'text/javascript; charset=utf-8',
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
};
const FRAME_ANCESTORS = process.env.STRICT_FRAME === '1'
  ? "frame-ancestors 'none'"
  : "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com";
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  ...(process.env.STRICT_FRAME === '1' ? { 'X-Frame-Options': 'DENY' } : {}),
  'Referrer-Policy': 'same-origin',
  'Permissions-Policy': 'camera=(), microphone=(self), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'Content-Security-Policy': [
    "default-src 'self'", "script-src 'self'", "style-src 'self' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com", "img-src 'self' data:", "media-src 'self' blob: data:", "connect-src 'self' ws: wss:",
    "object-src 'none'", "base-uri 'none'", "form-action 'self'", FRAME_ANCESTORS,
  ].join('; '),
};
const TOPOGRAPHY_CSP = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://tiles.openfreemap.org https://server.arcgisonline.com",
  "connect-src 'self' https://tiles.openfreemap.org https://s3.amazonaws.com https://server.arcgisonline.com https://photon.komoot.io",
  "worker-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'self'",
].join('; ');

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(body));
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const host = new URL(origin).host;
    const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
    return host === req.headers.host || (forwardedHost && host === forwardedHost);
  } catch {
    return false;
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > BODY_LIMIT) { reject(new HttpError(413, 'İstek boyutu çok büyük.')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!size) return resolve({});
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'));
        resolve(parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {});
      } catch {
        reject(new HttpError(400, 'Geçerli bir JSON gönderilmeli.'));
      }
    });
    req.on('error', reject);
  });
}

function sendNotFound(res, base) {
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
  res.end(seo.notFoundPage(base));
}

function serveStatic(res, pathname, base) {
  const requested = pathname === '/' ? '/index.html' : pathname === '/topography/' ? '/topography/index.html' : pathname;
  const file = path.normalize(path.join(PUBLIC, requested));
  if (!file.startsWith(PUBLIC + path.sep)) return sendNotFound(res, base);
  fs.stat(file, (error, stat) => {
    if (error || !stat.isFile()) return sendNotFound(res, base);
    const hashed = /\.[A-Za-z0-9]{8,}\.(js|css)$/.test(file);
    if (requested.startsWith('/topography/')) {
      res.setHeader('X-Frame-Options', 'SAMEORIGIN');
      res.setHeader('Content-Security-Policy', TOPOGRAPHY_CSP);
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': hashed ? 'public, max-age=31536000, immutable' : 'no-cache' });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const requestId = (typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)).slice(0, 36);
  res.setHeader('X-Request-Id', requestId);
  for (const [key, value] of Object.entries(SECURITY)) res.setHeader(key, value);
  if (process.env.NODE_ENV === 'production') res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  const url = new URL(req.url, 'http://localhost');

  const key0 = clientKey(req);
  // Android APK (Trusted Web Activity): paket imzası doğrulaması için dijital varlık bağlantısı
  if (url.pathname === '/.well-known/assetlinks.json') {
    const fingerprint = (process.env.ANDROID_SHA256 || '').trim();
    if (!fingerprint) return send(res, 404, { error: 'Bulunamadı.' });
    return send(res, 200, [{
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: process.env.ANDROID_PACKAGE || 'com.okulum.app',
        sha256_cert_fingerprints: [fingerprint],
      },
    }]);
  }
  if (!dbReady && url.pathname.startsWith('/api/')) {
    res.setHeader('Retry-After', '5');
    return send(res, 503, { error: 'Veritabanına bağlanılıyor. Birkaç saniye sonra tekrar deneyin.' });
  }
  if (url.pathname === '/healthz') {
    if (!hasDatabase || isMock()) {
      return send(res, 200, {
        ok: true,
        version: require('./package.json').version,
        db: hasDatabase ? 'mock-fallback' : 'mock',
        storage: storage.useSupabase ? 'supabase' : 'local',
        uptimeSec: Math.round(process.uptime()),
      });
    }
    try {
      const started = Date.now();
      await q('select 1');
      return send(res, 200, {
        ok: true,
        version: require('./package.json').version,
        db: 'ok',
        dbMs: Date.now() - started,
        storage: storage.useSupabase ? 'supabase' : 'local',
        uptimeSec: Math.round(process.uptime()),
      });
    } catch {
      return send(res, 503, { ok: false, error: 'Veritabanına ulaşılamıyor.' });
    }
  }

  // robots.txt ve site haritası her zaman yanıtlanır (yasak/bot filtresinden önce)
  const base = siteBase(req);
  if (url.pathname === '/robots.txt') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
    return res.end(ROBOTS.replaceAll('{{SITE_URL}}', base));
  }
  if (url.pathname === '/ads.txt') {
    const pub = (process.env.ADSENSE_PUB || 'pub-8081727348742880').trim();
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
    return res.end(`google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`);
  }
  if (url.pathname === '/sitemap.xml') {
    try {
      const schools = await tenancy.listSchools();
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
      return res.end(seo.sitemap(base, schools));
    } catch (error) {
      console.error(new Date().toISOString(), 'site haritası', error);
      return send(res, 500, { error: 'Site haritası oluşturulamadı.' });
    }
  }
  // Yasaklı IP'ler ve kopyalama araçları tüm uygulamaya erişemez
  if (isBanned(key0)) return send(res, 403, { error: 'Erişim geçici olarak engellendi.' });
  if (BOT_UA.test(req.headers['user-agent'] || '')) {
    return send(res, 403, { error: 'Bu istemciye izin verilmiyor.' });
  }
  if (TRAP.test(url.pathname) && /googlebot|google-inspectiontool|bingbot/i.test(req.headers['user-agent'] || '')) {
    return send(res, 404, { error: 'Bulunamadı.' });
  }
  if (TRAP.test(url.pathname)) {
    bans.set(key0, Date.now() + BAN_MS);
    console.warn(new Date().toISOString(), 'kopyalama tuzağı tetiklendi:', key0, url.pathname);
    return send(res, 403, { error: 'Erişim engellendi.' });
  }
  if (url.pathname === '/platform' || url.pathname === '/platform/') {
    return serveStatic(res, '/platform.html', base);
  }
  if (url.pathname === '/topography') {
    res.writeHead(308, { Location: '/topography/', 'Cache-Control': 'no-cache' });
    return res.end();
  }
  if (url.pathname.startsWith('/topography/')) return serveStatic(res, url.pathname, base);
  if (url.pathname === '/api/schools' && req.method === 'GET') {
    try {
      return send(res, 200, { schools: await tenancy.listSchools() });
    } catch (error) {
      console.error(new Date().toISOString(), 'okul listesi', error);
      return send(res, 500, { error: 'Okul listesi yüklenemedi.' });
    }
  }
  if (url.pathname.startsWith('/api/platform/')) {
    try {
      if (!['GET', 'HEAD'].includes(req.method) && !sameOrigin(req)) return send(res, 403, { error: 'İstek kaynağı doğrulanamadı.' });
      const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readBody(req) : {};
      return await platform.handlePlatformApi({ req, res, url, body });
    } catch (error) {
      console.error(new Date().toISOString(), 'platform API', error);
      return send(res, 500, { error: 'Platform işlemi tamamlanamadı.' });
    }
  }
  // Google için: gerçek adresli sayfalar, site haritası ve robots.txt
  if (url.pathname === '/gizlilik') {
    try {
      const schools = await tenancy.listSchools();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      return res.end(seo.privacyPage(base, { schools }));
    } catch (error) {
      console.error(new Date().toISOString(), 'gizlilik sayfası', error);
      return send(res, 500, { error: 'Gizlilik sayfası hazırlanamadı.' });
    }
  }
  const schoolPrivacy = url.pathname.match(/^\/([a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9]))\/gizlilik\/?$/);
  if (schoolPrivacy) {
    try {
      const tenant = await tenancy.findSchoolBySlug(schoolPrivacy[1]);
      if (!tenant) return sendNotFound(res, base);
      const school = await withTenant(tenant.schema_name, async () => (await q(`select name, city, year,
        controller_name as "controllerName", controller_address as "controllerAddress",
        controller_email as "controllerEmail", controller_phone as "controllerPhone" from school where id = 1`)).rows[0]);
      if (!school) return sendNotFound(res, base);
      school.slug = tenant.slug;
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' });
      return res.end(seo.privacyPage(base, { school, path: `/${tenant.slug}/gizlilik` }));
    } catch (error) {
      console.error(new Date().toISOString(), 'okul gizlilik sayfası', error);
      return send(res, 500, { error: 'Okulun gizlilik sayfası hazırlanamadı.' });
    }
  }
  if (url.pathname === '/kullanim' || url.pathname === '/hakkinda') {
    return contentReady.then(content => {
      const html = url.pathname === '/kullanim' ? seo.usagePage(base, content) : seo.aboutPage(base, content);
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=600' });
      res.end(html);
    }).catch(() => send(res, 500, { error: 'Sayfa hazırlanamadı.' }));
  }

  const tenantApiMatch = url.pathname.match(/^\/([a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9]))\/api(\/.*)?$/);
  let tenantSchema = null;
  if (tenantApiMatch) {
    const school = await tenancy.findSchoolBySlug(tenantApiMatch[1]);
    if (!school) return sendNotFound(res, base);
    tenantSchema = school.schema_name;
    url.pathname = `/api${tenantApiMatch[2] || ''}`;
  } else if (url.pathname.startsWith('/api/')) {
    const { rows } = await pool.query('select schema_name from platform.schools');
    if (rows.length > 1) return send(res, 404, { error: 'İşlem için okul adresini kullanın.' });
    tenantSchema = rows[0]?.schema_name || 'public';
  } else {
    // Okul uygulama sayfası: `/slug` → `/slug/`'e yönlendir, `/slug/` → SPA'yı döndür.
    // Regex grup 2 = slug'dan sonraki bölüm (`undefined`, `''` ya da `/foo/...`).
    const schoolMatch = url.pathname.match(/^\/([a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9]))(\/.*)?$/);
    if (schoolMatch) {
      const school = await tenancy.findSchoolBySlug(schoolMatch[1]);
      if (!school) return sendNotFound(res, base);
      // `suffix` = '/' (trailing slash), '' (boş grup) ya da '/xyz/...' (alt yol).
      const suffix = schoolMatch[2] == null ? '' : schoolMatch[2];
      if (suffix && suffix !== '/') return sendNotFound(res, base);
      if (!suffix) {
        res.writeHead(308, { Location: `${tenancy.schoolUrl(school.slug)}${url.search}`, 'Cache-Control': 'public, max-age=300' });
        return res.end();
      }
      try {
        const html = await fs.promises.readFile(path.join(PUBLIC, 'index.html'), 'utf8');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
        return res.end(seo.schoolAppPage(html, base, school));
      } catch (error) {
        console.error(new Date().toISOString(), 'okul uygulama sayfası', error);
        return send(res, 500, { error: 'Okul sayfası hazırlanamadı.' });
      }
    }
  }

  if (!url.pathname.startsWith('/api/')) {
    if (!['GET', 'HEAD'].includes(req.method)) return send(res, 405, { error: 'Bu işlem desteklenmiyor.' });
    if (!HASHED_ASSET.test(url.pathname) && STATIC_LIMIT(key0)) return send(res, 429, { error: 'Çok fazla istek. Lütfen biraz bekleyin.' });
    return serveStatic(res, url.pathname, base);
  }
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');

  try {
    const key = clientKey(req);
    // Oturumu olan kullanıcılar kendi sınırlarıyla sayılır: aynı okul ağındaki herkes birbirini engellemez.
    const hasSession = Boolean(req.headers.cookie && req.headers.cookie.includes('okulum_session='));
    const sessionKey = req.headers.cookie
      ? `s:${require('node:crypto').createHash('sha256').update(req.headers.cookie).digest('hex').slice(0, 32)}`
      : key;
    const anonTripped = !hasSession && (ANON_LIMIT(key) || ANON_DAY_LIMIT(key));
    if (IP_BACKSTOP(key) || API_LIMIT(sessionKey) || anonTripped
      || (!['GET', 'HEAD'].includes(req.method) && WRITE_LIMIT(sessionKey))) {
      throw new HttpError(429, 'Çok fazla istek gönderildi. Lütfen biraz bekleyin.');
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      if (!sameOrigin(req)) throw new HttpError(403, 'İstek kaynağı doğrulanamadı.');
      if (req.method !== 'DELETE' && !/application\/json/i.test(req.headers['content-type'] || '')) {
        throw new HttpError(415, 'JSON içerik türü gerekli.');
      }
    }
    const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readBody(req) : {};
    const result = await withTenant(tenantSchema || 'public', () => handleApi({ req, res, url, body }));
    if (result && result.streamed) return; // akış yanıtı zaten gönderildi
    if (result.csv) {
      const { body, filename } = result.csv;
      res.writeHead(200, {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
        'Cache-Control': 'private, no-store',
      });
      return res.end(body);
    }
    if (result.file) {
      const { buffer, mime, name, inline } = result.file;
      if (result.file.frameable) {
        // Pano PDF önizlemesi: yalnızca aynı site çerçevesinde gösterilebilir
        // Tam güvenlik politikası korunur; yalnızca çerçeveleme aynı siteye açılır
        res.setHeader('X-Frame-Options', 'SAMEORIGIN');
        res.setHeader('Content-Security-Policy', SECURITY['Content-Security-Policy'].replace(/frame-ancestors [^;]+/, "frame-ancestors 'self' https://aistudio.google.com https://*.google.com https://*.googleusercontent.com"));
      }
      res.writeHead(200, {
        'Content-Type': mime,
        'Content-Length': buffer.length,
        'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`,
        'Cache-Control': 'private, no-store',
      });
      return res.end(buffer);
    }
    return send(res, result.status || 200, result.body ?? {});
  } catch (error) {
    const mapped = toHttpError(error);
    if (mapped) return send(res, mapped.status, { error: mapped.message });
    console.error(new Date().toISOString(), `[${requestId}]`, req.method, url.pathname, error);
    return send(res, 500, { error: 'Beklenmeyen bir hata oluştu.', requestId });
  }
});

// ---------- Gerçek Zamanlı Sesli AI Konuşma WebSocket Köprüsü (/api/ai/language-live) ----------
const liveWss = new WebSocketServer({ noServer: true, maxPayload: 512 * 1024 });

function sendWsJson(ws, payload) {
  if (ws.readyState === 1) {
    try { ws.send(JSON.stringify(payload)); } catch { /* kapalı soket */ }
  }
}

async function handleLiveLanguageWs(clientWs, req, url, tenantSchema) {
  let liveSession = null;
  let closed = false;
  let alive = true;

  const langName = String(url.searchParams.get('langName') || 'İngilizce').slice(0, 60);
  const langNative = String(url.searchParams.get('langNative') || langName).slice(0, 60);
  let activeLevel = ['A1', 'B1', 'C1'].includes(url.searchParams.get('level')) ? url.searchParams.get('level') : 'A1';
  let activeScenario = langtalk.SCENARIOS[url.searchParams.get('scenario')] ? url.searchParams.get('scenario') : 'free';
  const voice = langtalk.VOICES.has(url.searchParams.get('voice')) ? url.searchParams.get('voice') : 'Kore';
  const autoGreet = url.searchParams.get('greet') !== '0';

  const cleanup = () => {
    if (closed) return;
    closed = true;
    clearInterval(pingTimer);
    try { liveSession?.close?.(); } catch { /* yok say */ }
    liveSession = null;
  };

  const pingTimer = setInterval(() => {
    if (closed || clientWs.readyState !== 1) return;
    if (!alive) {
      cleanup();
      try { clientWs.terminate(); } catch { /* yok say */ }
      return;
    }
    alive = false;
    try { clientWs.ping(); } catch { /* yok say */ }
  }, 25_000);
  pingTimer.unref?.();

  clientWs.on('pong', () => { alive = true; });
  clientWs.on('close', cleanup);
  clientWs.on('error', cleanup);

  try {
    await withTenant(tenantSchema || 'public', () => authorizeLiveTalkUpgrade({ req }));
  } catch (err) {
    const mapped = toHttpError(err) || (err instanceof ai.AiError ? { status: err.status, message: err.message } : null);
    sendWsJson(clientWs, { type: 'error', status: mapped?.status || 403, message: mapped?.message || 'Sesli AI oturumu doğrulanamadı.' });
    cleanup();
    try { clientWs.close(4003, 'Auth failed'); } catch { /* yok say */ }
    return;
  }
  if (closed) return;

  try {
    liveSession = await langtalk.createLiveLanguageSession({
      langName,
      langNative,
      level: activeLevel,
      scenario: activeScenario,
      voice,
      onMessage: message => {
        if (closed) return;
        const sc = message?.serverContent;
        if (!sc) return;
        if (sc.inputTranscription?.text) {
          sendWsJson(clientWs, { type: 'inputTranscript', text: sc.inputTranscription.text });
        }
        if (sc.outputTranscription?.text) {
          sendWsJson(clientWs, { type: 'outputTranscript', text: sc.outputTranscription.text });
        }
        for (const part of sc.modelTurn?.parts || []) {
          if (part?.inlineData?.data) {
            sendWsJson(clientWs, { type: 'audio', data: part.inlineData.data });
          }
        }
        if (sc.interrupted) {
          sendWsJson(clientWs, { type: 'interrupted' });
        }
        if (sc.turnComplete) {
          sendWsJson(clientWs, { type: 'turnComplete' });
        }
      },
      onError: err => {
        if (closed) return;
        console.error('Gemini Live oturum hatası:', err?.message || err);
        const mapped = langtalk.mapSdkError(err);
        sendWsJson(clientWs, { type: 'error', status: mapped.status, message: mapped.message });
      },
      onClose: ev => {
        if (closed) return;
        const code = Number(ev?.code || 1000);
        if (code !== 1000 && code !== 1001) {
          sendWsJson(clientWs, { type: 'error', status: 502, message: 'Canlı ses bağlantısı sonlandı. Tekrar bağlanabilirsin.' });
        }
        cleanup();
        try { clientWs.close(1000); } catch { /* yok say */ }
      },
    });
  } catch (err) {
    console.error('Gemini Live bağlantı kurulamadı:', err?.message || err);
    const mapped = langtalk.mapSdkError(err);
    sendWsJson(clientWs, { type: 'error', status: mapped.status, message: mapped.message });
    cleanup();
    try { clientWs.close(4502, 'Upstream error'); } catch { /* yok say */ }
    return;
  }

  if (closed) {
    try { liveSession?.close?.(); } catch { /* yok say */ }
    return;
  }

  sendWsJson(clientWs, { type: 'ready', model: langtalk.LIVE_MODEL });

  if (autoGreet) {
    try {
      const prompt = langtalk.buildGreetingTurnPrompt({ langName, level: activeLevel, scenario: activeScenario });
      liveSession.sendClientContent({
        turns: [{ role: 'user', parts: [{ text: prompt }] }],
        turnComplete: true,
      });
    } catch { /* ses akışı doğrudan devam eder */ }
  }

  clientWs.on('message', raw => {
    if (closed || !liveSession) return;
    let msg;
    try {
      msg = JSON.parse(raw.toString('utf8'));
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'audio' && typeof msg.data === 'string' && msg.data.length > 0 && msg.data.length < 262_144) {
      try {
        liveSession.sendRealtimeInput({
          audio: { data: msg.data, mimeType: 'audio/pcm;rate=16000' },
        });
      } catch { /* oturum kapanıyorsa yok say */ }
    } else if (msg.type === 'text' && typeof msg.text === 'string') {
      const text = msg.text.trim().slice(0, 1500);
      if (!text) return;
      if (ai.isInjection(text)) {
        sendWsJson(clientWs, { type: 'error', status: 400, message: 'Lütfen yalnızca hedef dil pratiğiyle ilgili cümleler gönderin.' });
        return;
      }
      const clean = sec.redact(text);
      try {
        liveSession.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: clean }] }],
          turnComplete: true,
        });
      } catch { /* yok say */ }
    } else if (msg.type === 'greet') {
      try {
        const prompt = langtalk.buildGreetingTurnPrompt({ langName, level: activeLevel, scenario: activeScenario });
        liveSession.sendClientContent({
          turns: [{ role: 'user', parts: [{ text: prompt }] }],
          turnComplete: true,
        });
      } catch { /* yok say */ }
    } else if (msg.type === 'updateConfig') {
      if (['A1', 'B1', 'C1'].includes(msg.level)) activeLevel = msg.level;
      if (langtalk.SCENARIOS[msg.scenario]) activeScenario = msg.scenario;
      try {
        liveSession.sendContextUpdate?.({
          systemInstruction: langtalk.buildLiveSystemInstruction({ langName, langNative, level: activeLevel, scenario: activeScenario }),
        });
      } catch { /* eski SDK sürümünde yoksay */ }
    }
  });
}

server.on('upgrade', async (req, socket, head) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const tenantWs = url.pathname.match(/^\/([a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9]))\/api\/ai\/language-live$/);
    const isRootWs = url.pathname === '/api/ai/language-live';
    if (!tenantWs && !isRootWs) {
      socket.destroy();
      return;
    }
    const key0 = clientKey(req);
    if (isBanned(key0) || BOT_UA.test(req.headers['user-agent'] || '') || !sameOrigin(req)) {
      socket.write('HTTP/1.1 403 Forbidden\r\n\r\n');
      socket.destroy();
      return;
    }
    if (!dbReady) {
      socket.write('HTTP/1.1 503 Service Unavailable\r\n\r\n');
      socket.destroy();
      return;
    }
    let tenantSchema = 'public';
    if (tenantWs) {
      const school = await tenancy.findSchoolBySlug(tenantWs[1]);
      if (!school) {
        socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
        socket.destroy();
        return;
      }
      tenantSchema = school.schema_name;
    } else {
      const { rows } = await pool.query('select schema_name from platform.schools');
      if (rows.length > 1) {
        socket.write('HTTP/1.1 404 Not Found\r\n\r\n');
        socket.destroy();
        return;
      }
      tenantSchema = rows[0]?.schema_name || 'public';
    }
    const hasSession = Boolean(req.headers.cookie && req.headers.cookie.includes('okulum_session='));
    const sessionKey = req.headers.cookie
      ? `s:${crypto.createHash('sha256').update(req.headers.cookie).digest('hex').slice(0, 32)}`
      : key0;
    if (!hasSession || IP_BACKSTOP(key0) || API_LIMIT(sessionKey)) {
      socket.write(hasSession ? 'HTTP/1.1 429 Too Many Requests\r\n\r\n' : 'HTTP/1.1 401 Unauthorized\r\n\r\n');
      socket.destroy();
      return;
    }
    liveWss.handleUpgrade(req, socket, head, clientWs => {
      handleLiveLanguageWs(clientWs, req, url, tenantSchema);
    });
  } catch (err) {
    console.error(new Date().toISOString(), 'WebSocket yükseltme hatası', err);
    try { socket.destroy(); } catch { /* yok say */ }
  }
});

async function waitForDb({ maxDelayMs = 30_000, deadlineMs = 60_000 } = {}) {
  // Supabase anlık koparsa sürecin sonsuz restart-döngüsüne girmesini engeller:
  // üstel geri çekilme ile en fazla `deadlineMs` kadar sabreder, sonra patlar.
  const started = Date.now();
  let delay = 500;
  for (;;) {
    try { await q('select 1'); return; }
    catch (error) {
      const waited = Date.now() - started;
      if (waited >= deadlineMs) throw error;
      console.warn(`Veritabanına ulaşılamadı; ${delay}ms sonra tekrar denenecek (toplam ${waited}ms).`);
      await new Promise(resolve => setTimeout(resolve, delay));
      delay = Math.min(delay * 2, maxDelayMs);
    }
  }
}

let dbReady = false;

const IS_PROD = Boolean(process.env.RENDER || process.env.NODE_ENV === 'production');

async function start() {
  if (process.env.RENDER && process.env.NODE_ENV === 'production' && !storage.useSupabase) {
    throw new Error('Üretimde SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY zorunlu (dosyalar Supabase Storage\'da tutulur).');
  }
  if (!hasDatabase) {
    console.warn('Uyarı: DATABASE_URL tanımlı değil. Veritabanı mock modunda çalışıyor.');
    await new Promise(resolve => server.listen(PORT, HOST, resolve));
    console.log(`Okulum hazır: http://${HOST === '0.0.0.0' ? 'localhost' : HOST}:${PORT} · depolama: yerel (geliştirme)`);
    dbReady = true;
    return;
  }
  // Önce dinlemeye başla: veritabanı geç kalsa bile sayfa açılır ve API 503 ile yanıt verir.
  await new Promise(resolve => server.listen(PORT, HOST, resolve));
  console.log(`Okulum port ${PORT} üzerinde dinliyor; veritabanı bekleniyor…`);
  try {
    await waitForDb(IS_PROD ? {} : { maxDelayMs: 2_000, deadlineMs: 6_000 });
    await tenancy.initializeTenancy();
    await platform.bootstrapPlatformAdmin();
    await storage.ensureBucket();
    await require('./src/push').init();
    require('./src/ai').startRetention();
    require('./src/api').startDigestSchedule();
    require('./src/api').startReminderSchedule();
  } catch (error) {
    if (!IS_PROD) {
      console.warn(`Uyarı: Veritabanına ulaşılamadı (${error.message}). Geliştirme sunucusu mock modda devam ediyor.`);
      activateMockFallback();
      dbReady = true;
      return;
    }
    console.error('Başlatma hatası (veritabanı):', error.message);
    throw error;
  }
  dbReady = true;
  console.log(`Okulum hazır: depolama: ${storage.useSupabase ? 'Supabase' : 'yerel (geliştirme)'}`);
}

// Zaman aşımları: yavaş/takılı istemciler sunucu kaynaklarını tüketmesin.
// keepAlive, yük dengeleyicinin (Render) bağlantı zaman aşımından uzun tutulur.
server.headersTimeout = 30 * 1000;
server.requestTimeout = 60 * 1000;
server.keepAliveTimeout = 65 * 1000;

function shutdown() {
  server.close(() => pool.end().then(() => process.exit(0)));
  setTimeout(() => process.exit(0), 5000).unref();
}
// Hata raporu: isteğe bağlı webhook (ERROR_WEBHOOK_URL, ör. Slack/Discord). Kullanıcı verisi gönderilmez.
// Aynı context 5 dakika içinde tekrar gelirse yutulur — boot-loop sırasında webhook'un patlamasını engeller.
const webhookSeen = new Map();
const WEBHOOK_COOLDOWN_MS = 5 * 60 * 1000;
function reportError(context, error) {
  console.error(new Date().toISOString(), context, error?.stack || error);
  const hook = process.env.ERROR_WEBHOOK_URL || '';
  if (!hook.startsWith('https://')) return;
  const last = webhookSeen.get(context) || 0;
  if (Date.now() - last < WEBHOOK_COOLDOWN_MS) return;
  webhookSeen.set(context, Date.now());
  if (webhookSeen.size > 200) for (const [k, t] of webhookSeen) if (Date.now() - t > WEBHOOK_COOLDOWN_MS) webhookSeen.delete(k);
  fetch(hook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: `Okulum hatası · ${context} · ${error?.name || 'Hata'}` }),
    signal: AbortSignal.timeout(5000),
  }).catch(() => {});
}
process.on('unhandledRejection', error => reportError('unhandledRejection', error));
process.on('uncaughtException', error => {
  reportError('uncaughtException', error);
  setTimeout(() => process.exit(1), 1000).unref(); // platform sunucuyu yeniden başlatır
});
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

if (require.main === module) {
  start().catch(error => {
    console.error('Başlatma hatası:', error.message);
    process.exit(1);
  });
}

module.exports = { server, start };
