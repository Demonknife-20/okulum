import { slideIn, popIn } from './motion.js';
// Ortak yardımcılar, durum ve API istemcisi. Hiçbir sayfa mantığı içermez.

export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
export const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const state = { me: null, school: null, teaching: [], classes: [], subjects: [], notifications: null };
export const ROLE = { principal: 'Müdür', teacher: 'Öğretmen', student: 'Öğrenci', parent: 'Veli' };

const ICONS = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.6 3.2 14.4 0 18M12 3c-3.2 3.6-3.2 14.4 0 18"/>',
  home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-12.2 7.6L3 21l1.9-5.4A8.5 8.5 0 1 1 21 11.5z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20.5a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.2a6.5 6.5 0 0 1 3 6.3"/>',
  school: '<path d="M3 10 12 4l9 6v10H3z"/><path d="M9 20v-6h6v6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  send: '<path d="M4 12 20 4l-4 16-4-6z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  board: '<rect x="3" y="4" width="8" height="10" rx="2"/><rect x="13" y="4" width="8" height="6" rx="2"/><rect x="13" y="12" width="8" height="8" rx="2"/><rect x="3" y="16" width="8" height="4" rx="2"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  quiz: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l2.5 2.5L16 9"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9 6.8 19.6l1-5.8-4.3-4.1 5.9-.9z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a2 2 0 0 0 3.4 0"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  cube: '<path d="M12 2 4 6.5v11L12 22l8-4.5v-11z"/><path d="M12 22V12M4 6.5 12 12l8-5.5"/>',
};
export const icon = name => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

export const todayIso = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
export function fmtDate(value, { time = true } = {}) {
  if (!value) return '—';
  const options = time
    ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' };
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00`) : new Date(value);
  return date.toLocaleString('tr-TR', options);
}
export const pct = (present, total) => (total ? Math.round((present / total) * 100) : null);
export const initials = name => String(name || '').trim().split(/\s+/).slice(0, 2).map(p => p[0] || '').join('').toLocaleUpperCase('tr-TR') || '?';
export const tone = role => (role === 'teacher' ? 'green' : role === 'principal' ? 'coral' : 'blue');
export const val = (form, name) => form.querySelector(`[name="${name}"]`)?.value ?? '';
export const setBusy = (el, busy) => { if (el) { el.disabled = busy; el.setAttribute('aria-busy', String(busy)); } };
export const paintWidths = root => {
  root.querySelectorAll('[data-w]').forEach(el => { el.style.width = `${el.dataset.w}%`; });
  root.querySelectorAll('[data-h]').forEach(el => { el.style.height = `${el.dataset.h}%`; });
};

// ---- Adres çubuğu (#/sayfa?anahtar=değer) ----
export function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [page, query = ''] = raw.split('?');
  return { page: page || 'overview', params: Object.fromEntries(new URLSearchParams(query)) };
}
export function setQuery(page, params) {
  const query = new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')).toString();
  location.hash = `#/${page}${query ? `?${query}` : ''}`;
}

export function apiUrl(path) {
  const slug = location.pathname.match(/^\/([a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9]))\/?$/)?.[1];
  const reserved = new Set(['api', 'platform', 'robots', 'kullanim', 'hakkinda', 'gizlilik', 'healthz']);
  const prefix = slug && !reserved.has(slug) ? `/${slug}` : '';
  return `${prefix}/api${path}`;
}

export function wsUrl(path) {
  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${location.host}${apiUrl(path)}`;
}

// ---- API ----
export async function api(path, { method = 'GET', body, timeoutMs = 20_000 } = {}) {
  const init = { method, credentials: 'same-origin', headers: {} };
  if (method !== 'GET') {
    init.headers['Content-Type'] = 'application/json';
    init.body = JSON.stringify(body ?? {});
  }
  let res;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  init.signal = controller.signal;
  try {
    res = await fetch(apiUrl(path), init);
  } catch (err) {
    if (err?.name === 'AbortError') throw new Error('Sunucu yanıtı zaman aşımına uğradı. Lütfen tekrar dene.');
    throw new Error('Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.');
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && state.me) {
    state.me = null;
    window.dispatchEvent(new Event('okulum:logged-out'));
    throw new Error('Oturumun sona erdi. Tekrar giriş yap.');
  }
  // 503 (hizmet kullanılabilir değil) için en fazla 2 deneme, aralıkla
  if (res.status === 503) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      await new Promise(r => setTimeout(r, 800 * attempt));
      const retryCtrl = new AbortController();
      const retryTimer = setTimeout(() => retryCtrl.abort(), timeoutMs);
      try {
        res = await fetch(apiUrl(path), { ...init, signal: retryCtrl.signal });
      } catch (err) {
        if (err?.name === 'AbortError') throw new Error('Sunucu yanıtı zaman aşımına uğradı. Lütfen tekrar dene.');
        throw new Error('Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.');
      } finally {
        clearTimeout(retryTimer);
      }
      if (res.ok) break;
    }
  }
  if (!res.ok) throw new Error(data.error || (res.status >= 500 ? 'Sunucu şu anda yanıt veremiyor. Birazdan tekrar dene.' : 'İşlem tamamlanamadı. Girdiğin bilgileri kontrol edip tekrar dene.'));
  return data;
}

export async function refreshMe() {
  const data = await api('/me');
  Object.assign(state, { me: data.user, school: data.school, teaching: data.teaching, classes: data.classes, subjects: data.subjects });
  refresh();
}
export const refresh = () => window.dispatchEvent(new Event('okulum:refresh'));

export function readFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, mime: file.type, data: String(reader.result).split(',')[1] });
    reader.onerror = () => reject(new Error('Dosya okunamadı.'));
    reader.readAsDataURL(file);
  });
}

// ---- Bildirim ----
let toastTimer;
export function toast(message, tone = 'ok') {
  const el = $('#toast');
  el.textContent = message;
  el.dataset.tone = tone;
  el.classList.add('show');
  slideIn(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3000);
}

// ---- Modal ----
let onClose = null;
export function openModal(title, html, { wide = false } = {}) {
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = html;
  $('#modalBox').classList.toggle('wide', wide);
  $('#modal').hidden = false;
  popIn($('#modalBox'));
  requestAnimationFrame(() => $('#modalBody input:not([type=checkbox]):not([type=file]), #modalBody select, #modalBody textarea')?.focus());
}
export function closeModal() {
  $('#modal').hidden = true;
  $('#modalBody').innerHTML = '';
  const callback = onClose;
  onClose = null;
  callback?.();
}
export function confirmDialog(title, message, label = 'Evet, sil') {
  return new Promise(resolve => {
    openModal(title, `<p class="muted">${esc(message)}</p>
      <div class="form-actions mt"><button class="btn ghost" type="button" data-cancel>Vazgeç</button><button class="btn danger" type="button" data-ok>${esc(label)}</button></div>`);
    onClose = () => resolve(false);
    $('#modalBody [data-cancel]').onclick = () => closeModal();
    $('#modalBody [data-ok]').onclick = () => { onClose = null; closeModal(); resolve(true); };
  });
}

// ---- Bildirim rozetleri (menüde ve sekme başlığında) ----
export async function refreshBadges() {
  if (!state.me) return null;
  try {
    const n = await api('/notifications');
    state.notifications = n;
    const toCount = v => {
      const num = Number(v);
      return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0;
    };
    const counts = {
      messages: toCount(n?.messages),
      assignments: state.me.role === 'student'
        ? toCount(n?.assignments) + toCount(n?.grades)
        : toCount(n?.submissions),
    };
    document.querySelectorAll('[data-badge]').forEach(el => {
      const value = toCount(counts[el.dataset.badge]);
      el.textContent = value > 99 ? '99+' : value > 0 ? String(value) : '';
      el.hidden = value <= 0;
    });
    const total = counts.messages + counts.assignments;
    document.title = total ? `(${total}) Okulum` : 'Okulum';
    return n;
  } catch {
    return null;
  }
}

// Sayfa görüldüğünde ilgili bildirim türleri sıfırlanır.
export async function markSeen(scopes) {
  for (const scope of scopes) await api('/notifications/seen', { method: 'POST', body: { scope } }).catch(() => {});
  await refreshBadges();
}

// 404 görünümü: uygulama içinde ve genel sayfalarda ortak kullanılır.
export const notFoundHtml = inApp => `<section class="not-found">
  <div class="nf-code" aria-hidden="true">404</div>
  <h1>Sayfa bulunamadı</h1>
  <p>Aradığınız sayfa taşınmış, silinmiş ya da hiç var olmamış olabilir.</p>
  <div class="nf-actions">
    <a class="btn primary" href="${inApp ? '#/overview' : '#/'}">${inApp ? 'Genel bakışa dön' : 'Ana sayfaya dön'}</a>
    <a class="btn ghost" href="/kullanim">Kullanım kılavuzu</a>
  </div>
  <div class="nf-orbs" aria-hidden="true"><i></i><i></i><i></i></div>
</section>`;
