import { fxEnabled } from './fx.js';
import { enterView } from './motion.js';
import { $, $$, esc, state, api, apiUrl, icon, ROLE, initials, tone, parseHash, toast, openModal, closeModal, setBusy, paintWidths, refreshBadges, markSeen, notFoundHtml } from './core.js';
import { ACTIONS, FORMS, CHANGES, INPUTS, renderView, stopTimers } from './views.js';
import { renderPublic } from './public.js';
import { initNotifications } from './push.js';
import { ensureKvkk } from './views.js';
import { setupInstall } from './install.js';
// Kurulum isteğini herkese açık sayfada da yakalamak için modül yüklenirken başlatılır.
setupInstall();

// Sol menüde açılır klasör olarak gösterilen laboratuvarlar
const LAB_CHILDREN = [
  ['labs', 'Tüm laboratuvarlar', 'grid'],
  ['geogebra', 'Matematik Laboratuvarı', 'chart'],
  ['fizik', 'Fizik Laboratuvarı', 'chart'],
  ['kimya', 'Kimya Laboratuvarı', 'chart'],
  ['kimya3d', 'Kimya 3D Laboratuvarı', 'cube'],
  ['biyoloji', 'Biyoloji Laboratuvarı', 'chart'],
  ['bilgisayar', 'Bilgisayar Laboratuvarı', 'chart'],
  ['dil', 'Dil Laboratuvarı', 'globe'],
  ['topography', 'Türkiye Topoğrafya', 'chart'],
];
const STUDY_CHILDREN = [
  ['zihin-fizik', 'Fizik', 'file'],
  ['zihin-kimya', 'Kimya', 'file'],
  ['zihin-edebiyat', 'Edebiyat', 'file'],
  ['zihin-tarih', 'Tarih', 'file'],
];
const NAV = {
  principal: [['overview', 'Genel bakış', 'home'], ['analiz', 'Analiz', 'chart'], ['people', 'Kişiler', 'users'], ['school', 'Okul', 'school'], ['qbank', 'Soru Bankası', 'quiz'], ['audit', 'Denetim', 'file'], ['panolar', 'Panolar', 'board'], ['messages', 'Mesajlar', 'chat'], ['program', 'Ders programı', 'clock'], ['takvim', 'Takvim', 'calendar'], ['izin', 'İzin defteri', 'calendar'], ['labs', 'Laboratuvarlar', 'chart'], ['asistan', 'Asistan', 'spark'], ['yardim', 'Kullanım', 'help']],
  teacher: [['overview', 'Genel bakış', 'home'], ['classes', 'Sınıflarım', 'grid'], ['assignments', 'Ödevler', 'file'], ['sinavlar', 'Sınavlar', 'quiz'], ['qbank', 'Soru Bankası', 'quiz'], ['canli', 'Canlı yarışma', 'bolt'], ['attendance', 'Yoklama', 'check'], ['notlar', 'Notlar', 'chart'], ['davranis', 'Davranış', 'star'], ['panolar', 'Panolar', 'board'], ['messages', 'Mesajlar', 'chat'], ['people', 'Kişiler', 'users'], ['program', 'Ders programı', 'clock'], ['takvim', 'Takvim', 'calendar'], ['izin', 'İzin defteri', 'calendar'], ['labs', 'Laboratuvarlar', 'chart'], ['study', 'Zihin haritaları', 'file'], ['asistan', 'Asistan', 'spark'], ['yardim', 'Kullanım', 'help']],
  parent: [['overview', 'Genel bakış', 'home'], ['cocuklar', 'Çocuklarım', 'user'], ['messages', 'Mesajlar', 'chat'], ['program', 'Ders programı', 'clock'], ['takvim', 'Takvim', 'calendar'], ['izin', 'İzin defteri', 'calendar'], ['labs', 'Laboratuvarlar', 'chart'], ['asistan', 'Asistan', 'spark'], ['yardim', 'Kullanım', 'help']],
  student: [['overview', 'Genel bakış', 'home'], ['assignments', 'Ödevlerim', 'file'], ['sinavlar', 'Sınavlarım', 'quiz'], ['canli', 'Canlı yarışma', 'bolt'], ['notlar', 'Notlarım', 'chart'], ['puanlarim', 'Puanlarım', 'star'], ['attendance', 'Devamım', 'check'], ['panolar', 'Panolar', 'board'], ['messages', 'Mesajlar', 'chat'], ['program', 'Ders programı', 'clock'], ['takvim', 'Takvim', 'calendar'], ['izin', 'İzin defteri', 'calendar'], ['labs', 'Laboratuvarlar', 'chart'], ['study', 'Zihin haritaları', 'file'], ['asistan', 'Asistan', 'spark'], ['yardim', 'Kullanım', 'help']],
};
const BADGES = ['messages', 'assignments'];
// Yükleme sırasında gösterilen iskelet ekran (metin yerine).
const skeleton = () => `<div class="skeleton-page" aria-busy="true" aria-label="Yükleniyor">
  <div class="sk sk-eyebrow"></div><div class="sk sk-title"></div><div class="sk sk-line"></div>
  <div class="sk-grid"><div class="sk sk-card"></div><div class="sk sk-card"></div><div class="sk sk-card"></div><div class="sk sk-card"></div></div>
  <div class="sk sk-panel"></div></div>`;

// Sayfa açılamadığında gösterilen ekran: kısa neden ve yeniden deneme düğmesi (v85)
const errorView = error => `<div class="empty">
  <p class="empty-title">Sayfa yüklenemedi</p>
  <p>${esc(error.message)}</p>
  <p class="muted small">Bağlantını kontrol edebilirsin; kaydedilmiş bir verin kaybolmaz.</p>
  <button class="btn ghost" type="button" data-action="retry-page">Yeniden dene</button>
</div>`;

// ---------- Tema ----------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#151d19' : '#f3f7f4';
  const glyph = icon(theme === 'dark' ? 'sun' : 'moon');
  if ($('#themeBtn')) $('#themeBtn').innerHTML = glyph;
  if ($('#publicThemeBtn')) $('#publicThemeBtn').innerHTML = glyph;
}
ACTIONS.theme = el => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  const change = () => {
    applyTheme(next);
    try { localStorage.setItem('okulum-theme', next); } catch { /* depolama kapalı olabilir */ }
  };
  if (!document.startViewTransition || !fxEnabled()) { change(); return; }
  // Geçiş, tıklanan düğmeden yayılır (CSSOM ile; satır içi stil yok)
  const trigger = el || document.getElementById('themeBtn') || document.getElementById('publicThemeBtn');
  if (!trigger) { change(); return; }
  const rect = trigger.getBoundingClientRect();
  document.documentElement.style.setProperty('--vt-x', `${rect.left + rect.width / 2}px`);
  document.documentElement.style.setProperty('--vt-y', `${rect.top + rect.height / 2}px`);
  document.documentElement.classList.add('vt-theme');
  const transition = document.startViewTransition(change);
  transition.finished.finally(() => document.documentElement.classList.remove('vt-theme'));
};

// ---------- Mobil menü ----------
const openMenu = () => { $('#sidebar').classList.add('open'); $('#scrim').classList.add('show'); };
const closeMenu = () => { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('show'); };
ACTIONS['open-menu'] = openMenu;
ACTIONS['close-menu'] = closeMenu;
ACTIONS['close-modal'] = () => closeModal();
ACTIONS['quick-jump'] = () => {
  if (!state.me) return;
  const navEntries = NAV[state.me.role] || [];
  const labEntries = LAB_CHILDREN.filter(([k]) => k !== 'labs').map(([k, l, ic]) => [k, `${l}`, ic, 'Laboratuvar']);
  const studyEntries = STUDY_CHILDREN.map(([k, l, ic]) => [k, `Zihin haritası · ${l}`, ic, 'Çalışma']);
  const mainEntries = navEntries.map(([k, l, ic]) => [k, l, ic, NAV_SECTION[k] || 'Sayfa']);
  const all = [...mainEntries, ...labEntries, ...studyEntries];
  const itemsHtml = all.map(([page, label, ic, group]) =>
    `<a class="qj-item" href="#/${esc(page)}" data-qj-label="${esc(`${label} ${group}`.toLocaleLowerCase('tr-TR'))}">
      <span class="qj-ico">${icon(ic)}</span>
      <span class="qj-text"><strong>${esc(label)}</strong><small>${esc(group)}</small></span>
      <span class="qj-go" aria-hidden="true">→</span>
    </a>`).join('');
  openModal('Hızlı geçiş', `
    <div class="qj-shell">
      <input class="qj-input" type="search" id="qjSearch" placeholder="Sayfa veya laboratuvar ara…" autocomplete="off" aria-label="Sayfa veya laboratuvar ara">
      <div class="qj-list" id="qjList" role="listbox">${itemsHtml}</div>
      <p class="muted small qj-empty" id="qjEmpty" hidden>Eşleşen sayfa bulunamadı.</p>
      <div class="qj-foot" aria-hidden="true"><span><kbd>↑</kbd> <kbd>↓</kbd> Seç</span><span><kbd>Enter</kbd> Git</span><span><kbd>Esc</kbd> Kapat</span></div>
    </div>`);
  const input = document.getElementById('qjSearch');
  const list = document.getElementById('qjList');
  const empty = document.getElementById('qjEmpty');
  const visibleItems = () => Array.from(list?.querySelectorAll('.qj-item:not([hidden])') || []);
  let activeIdx = 0;
  const syncActive = () => {
    const items = visibleItems();
    if (!items.length) { activeIdx = -1; return; }
    activeIdx = ((activeIdx % items.length) + items.length) % items.length;
    items.forEach((a, i) => {
      const on = i === activeIdx;
      a.classList.toggle('is-active', on);
      a.setAttribute('aria-selected', String(on));
      if (on) a.scrollIntoView({ block: 'nearest' });
    });
  };
  syncActive();
  input?.addEventListener('input', () => {
    const q = input.value.trim().toLocaleLowerCase('tr-TR');
    let visible = 0;
    list?.querySelectorAll('.qj-item').forEach(a => {
      const ok = !q || a.dataset.qjLabel.includes(q);
      a.hidden = !ok;
      a.classList.remove('is-active');
      if (ok) visible += 1;
    });
    activeIdx = 0;
    syncActive();
    if (empty) empty.hidden = visible > 0;
  });
  input?.addEventListener('keydown', e => {
    const items = visibleItems();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (items.length) { activeIdx += 1; syncActive(); }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (items.length) { activeIdx -= 1; syncActive(); }
      return;
    }
    if (e.key !== 'Enter') return;
    const chosen = items[activeIdx] || items[0];
    if (chosen) { e.preventDefault(); chosen.click(); closeModal(); }
  });
  list?.addEventListener('click', e => {
    if (e.target.closest('.qj-item')) closeModal();
  });
};

// ---------- Kabuk: giriş yapmamış ve giriş yapmış görünümler ----------
function showPublic() {
  $('#app').hidden = true;
  $('#public').hidden = false;
}
function showApp() {
  $('#public').hidden = true;
  $('#app').hidden = false;
}

const NAV_SECTION = {
  overview: 'Genel',
  classes: 'Akademik',
  assignments: 'Akademik',
  cocuklar: 'Öğrenci Takibi',
  analiz: 'Yönetim',
  panolar: 'İletişim & Plan',
  messages: 'İletişim & Plan',
  labs: 'Araçlar',
};

function renderChrome() {
  const me = state.me;
  $('#schoolChip').innerHTML = `<span class="school-mark">${esc(initials(state.school?.name || 'Okul'))}</span>
    <div><strong>${esc(state.school?.name || 'Okul')}</strong><small>${esc([state.school?.city, state.school?.year].filter(Boolean).join(' · '))}</small></div>`;
  $('#meAvatar').textContent = initials(me.name);
  $('#meAvatar').className = `avatar ${tone(me.role)}`;
  $('#meName').textContent = me.name;
  $('#meRole').textContent = me.className ? `${ROLE[me.role]} · ${me.className}` : ROLE[me.role];
  const seenGroups = new Set(['Genel']);
  $('#nav').innerHTML = NAV[me.role].map(([page, label, ic]) => {
    const group = NAV_SECTION[page];
    const heading = group && !seenGroups.has(group)
      ? `<p class="nav-section" aria-hidden="true">${esc(group)}</p>`
      : '';
    if (group) seenGroups.add(group);
    const item = page === 'labs' ? labFolderHtml() : page === 'study' ? studyFolderHtml() :
      `<a class="nav-item" href="#/${page}" data-page="${page}">${icon(ic)}<span>${esc(label)}</span>${
        BADGES.includes(page) ? `<span class="nav-badge" data-badge="${page}" hidden></span>` : ''}</a>`;
    return heading + item;
  }).join('');
  renderTabbar(me);
}

function labFolderHtml() {
  const kids = LAB_CHILDREN.map(([page, label, ic]) =>
    `<a class="nav-item nav-sub-item" href="#/${page}" data-page="${page}" tabindex="-1">${icon(ic)}<span>${esc(label)}</span></a>`).join('');
  return `<div class="nav-folder" id="labFolder">
    <button class="nav-item nav-folder-btn" type="button" data-folder="lab" aria-expanded="false" aria-controls="labSub">${icon('chart')}<span>Laboratuvarlar</span><span class="nav-chevron" aria-hidden="true">▸</span></button>
    <div class="nav-sub" id="labSub" role="group" aria-label="Laboratuvarlar"><div class="nav-sub-inner">${kids}</div></div>
  </div>`;
}

function studyFolderHtml() {
  const kids = STUDY_CHILDREN.map(([page, label, ic]) =>
    `<a class="nav-item nav-sub-item" href="#/${page}" data-page="${page}" tabindex="-1">${icon(ic)}<span>${esc(label)}</span></a>`).join('');
  return `<div class="nav-folder" id="studyFolder">
    <button class="nav-item nav-folder-btn" type="button" data-folder="study" aria-expanded="false" aria-controls="studySub">${icon('file')}<span>Zihin haritaları</span><span class="nav-chevron" aria-hidden="true">▸</span></button>
    <div class="nav-sub" id="studySub" role="group" aria-label="Zihin haritası dersleri"><div class="nav-sub-inner">${kids}</div></div>
  </div>`;
}

function setNavFolder(name, open) {
  const folder = document.getElementById(`${name}Folder`);
  if (!folder) return;
  folder.classList.toggle('open', open);
  folder.querySelector('.nav-folder-btn')?.setAttribute('aria-expanded', String(open));
  folder.querySelectorAll('.nav-sub-item').forEach(a => { a.tabIndex = open ? 0 : -1; });
}

// Tıklama olayı #nav kapsayıcısına bağlanır; menü yeniden çizilse de çalışır.
document.getElementById('nav')?.addEventListener('click', e => {
  const btn = e.target.closest('.nav-folder-btn');
  if (!btn) return;
  e.preventDefault();
  const name = btn.dataset.folder;
  setNavFolder(name, !document.getElementById(`${name}Folder`)?.classList.contains('open'));
});

function highlight(page) {
  const inLab = LAB_CHILDREN.some(([key]) => key === page);
  const inStudy = STUDY_CHILDREN.some(([key]) => key === page);
  if (inLab) setNavFolder('lab', true);
  if (inStudy) setNavFolder('study', true);
  $('#labFolder .nav-folder-btn')?.classList.toggle('active', inLab);
  $('#studyFolder .nav-folder-btn')?.classList.toggle('active', inStudy);
  $$('.nav-item').forEach(link => {
    const active = link.dataset.page === page;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  $$('.tab').forEach(tab => tab.classList.toggle('active', tab.dataset.tab === page));
}

// Telefonda alt gezinme çubuğu: rolün ilk dört sayfası ve menü düğmesi
function renderTabbar(me) {
  const tabs = NAV[me.role].filter(([page]) => page !== 'labs' && page !== 'study').slice(0, 4).map(([page, label, ic]) =>
    `<a class="tab" href="#/${page}" data-tab="${page}">${icon(ic)}<span>${esc(label)}</span></a>`).join('');
  $('#tabbar').innerHTML = `${tabs}<button class="tab" type="button" data-action="open-menu" aria-label="Tüm menü">${icon('menu')}<span>Menü</span></button>`;
}

// Geniş tabloları telefonda kart olarak göstermek için her hücreye sütun adını ekler
function labelTables(root) {
  root.querySelectorAll('table').forEach(table => {
    const labels = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
    table.querySelectorAll('tbody tr').forEach(tr => {
      [...tr.children].forEach((cell, index) => {
        if (cell.tagName === 'TD' && !cell.hasAttribute('colspan') && labels[index]) cell.setAttribute('data-label', labels[index]);
      });
    });
  });
}

// Ana sayfa, giriş, kurulum ve kılavuz (giriş yapmamışken)
function currentPublicPage() {
  return location.hash.replace(/^#\/?/, '').split('?')[0] || 'ana';
}
let publicSeq = 0;
// Sayfa geçiş göstergesi (üstte ince ilerleme çubuğu)
const setRouteProgress = on => document.querySelector('#routeProgress')?.classList.toggle('on', on);

async function routePublic() {
  stopTimers();
  showPublic();
  const seq = ++publicSeq; // hızlı geçişlerde eski yanıt yenisinin üzerine yazmasın
  const page = currentPublicPage();
  const view = $('#publicView');
  setRouteProgress(true);
  const outgoing = view.children.length && fxEnabled()
    ? view.animate([
        { opacity: 1, transform: 'translateY(0) scale(1)' },
        { opacity: 0, transform: 'translateY(-8px) scale(0.995)' },
      ], { duration: 140, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' })
    : null;
  if (outgoing) await outgoing.finished.catch(() => {});
  if (seq !== publicSeq) return;
  view.innerHTML = skeleton();
  if (outgoing) outgoing.cancel();
  try {
    const { html } = await renderPublic(page === 'ana' ? '' : page);
    if (seq !== publicSeq) return;
    view.innerHTML = html;
    enterView(view);
    if (fxEnabled()) {
      view.animate([
        { opacity: 0, transform: 'translateY(14px) scale(0.992)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' },
      ], { duration: 300, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    document.querySelectorAll('[data-public]').forEach(a => a.classList.toggle('current', a.dataset.public === page));
    paintWidths(view);
    window.scrollTo({ top: 0, behavior: fxEnabled() ? 'smooth' : 'auto' });
  } catch (error) {
    if (seq !== publicSeq) return;
    view.innerHTML = errorView(error);
  } finally {
    if (seq === publicSeq) setRouteProgress(false);
  }
}

// ---------- Uygulama yönlendirmesi (giriş yapmış) ----------
let routeSeq = 0;
async function routeApp() {
  const { page, params } = parseHash();
  const studyEntry = ['student', 'teacher'].includes(state.me.role) ? STUDY_CHILDREN.find(([key]) => key === page) : null;
  const entry = NAV[state.me.role].find(([key]) => key === page) || LAB_CHILDREN.find(([key]) => key === page) || studyEntry || (page === 'ingilizce' ? ['dil', 'Dil Laboratuvarı'] : page === 'pano' ? ['pano', 'Pano'] : page === 'sinav' ? ['sinavlar', 'Sınav'] : page === 'karne' ? ['karne', 'Karne'] : null);
  const view = $('#view');
  const crumbHtml = label => `<span class="crumb-school">${esc(state.school?.name || 'Okulum')}</span><span class="crumb-sep" aria-hidden="true">/</span><strong class="crumb-page">${esc(label)}</strong>`;
  if (!entry) {
    showApp();
    highlight('');
    $('#crumb').innerHTML = crumbHtml('Sayfa bulunamadı');
    view.innerHTML = notFoundHtml(true);
    setRouteProgress(false);
    return;
  }

  const seq = ++routeSeq;
  stopTimers();
  showApp();
  highlight(page === 'pano' ? 'panolar' : page === 'sinav' ? 'sinavlar' : page === 'ingilizce' ? 'dil' : page);
  $('#crumb').innerHTML = crumbHtml(studyEntry ? `Zihin haritası · ${entry[1]}` : entry[1]);
  setRouteProgress(true);
  view.getAnimations?.().forEach(a => a.cancel());
  const outgoing = view.children.length && fxEnabled()
    ? view.animate([
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-4px)' },
      ], { duration: 90, easing: 'cubic-bezier(.4,0,1,1)' })
    : null;
  if (outgoing) await outgoing.finished.catch(() => {});
  if (outgoing) outgoing.cancel();
  if (seq !== routeSeq) return;
  view.innerHTML = skeleton();
  try {
    const { html, after } = await renderView(page, params);
    if (seq !== routeSeq) return;
    view.innerHTML = html;
    after?.();
    enterView(view);
    if (fxEnabled()) {
      view.animate([
        { opacity: 0, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    paintWidths(view);
    labelTables(view);
    if (page === 'assignments') markSeen(state.me.role === 'student' ? ['assignments', 'grades'] : ['submissions']);
    else refreshBadges();
  } catch (error) {
    if (seq !== routeSeq) return;
    view.innerHTML = errorView(error);
  } finally {
    if (seq === routeSeq) setRouteProgress(false);
  }
  closeMenu();
  window.scrollTo({ top: 0, behavior: fxEnabled() ? 'smooth' : 'auto' });
}

function route() {
  if (state.me) routeApp();
  else routePublic();
}

// ---------- Oturum ----------
async function enterApp() {
  const data = await api('/me');
  Object.assign(state, { me: data.user, school: data.school, teaching: data.teaching, classes: data.classes, subjects: data.subjects });
  renderChrome();
  const app = $('#app');
  if (fxEnabled()) {
    app.classList.remove('login-arrival');
    void app.offsetWidth;
    app.classList.add('login-arrival');
    window.setTimeout(() => app.classList.remove('login-arrival'), 850);
  }
  if (!location.hash.startsWith('#/') || location.hash === '#/' || ['#/mudur-girisi', '#/giris', '#/kurulum'].includes(location.hash)) {
    history.replaceState(null, '', '#/overview');
  }
  await routeApp();
  refreshBadges();
  initNotifications();
  ensureKvkk().catch(error => toast(`Aydınlatma metni yüklenemedi: ${error.message}`));
}

async function logout() {
  await fetch(apiUrl('/logout'), { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: '{}' });
  closeModal();
  state.me = null;
  history.replaceState(null, '', '#/');
  routePublic();
}
ACTIONS.logout = () => logout();

window.addEventListener('okulum:login', async () => {
  try {
    await enterApp();
    toast(`Hoş geldiniz, ${state.me.name}`);
  } catch (error) {
    toast(error.message, 'error');
  }
});
window.addEventListener('okulum:logged-out', () => {
  toast('Oturumun sona erdi. Tekrar giriş yap.', 'error');
  state.me = null;
  history.replaceState(null, '', '#/');
  routePublic();
});
window.addEventListener('okulum:refresh', () => { if (state.me) { renderChrome(); route(); } });

// ---------- Genel olay yönlendirmesi ----------
document.addEventListener('click', event => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const handler = ACTIONS[el.dataset.action];
  if (!handler) return;
  event.preventDefault();
  Promise.resolve().then(() => handler(el, event)).catch(error => toast(error.message, 'error'));
});

document.addEventListener('submit', event => {
  const form = event.target.closest('form[data-form]');
  if (!form) return;
  event.preventDefault();
  const handler = FORMS[form.dataset.form];
  if (!handler) return;
  const submit = form.querySelector('button[type=submit]');
  const errorBox = form.querySelector('[data-error]');
  if (errorBox) errorBox.textContent = '';
  setBusy(submit, true);
  Promise.resolve()
    .then(() => handler(form))
    .catch(error => {
      if (errorBox) errorBox.textContent = error.message;
      else toast(error.message, 'error');
    })
    .finally(() => setBusy(submit, false));
});

document.addEventListener('change', event => {
  const handler = CHANGES[event.target.dataset.change];
  if (handler) Promise.resolve().then(() => handler(event.target)).catch(error => toast(error.message, 'error'));
});

document.addEventListener('input', event => {
  const handler = INPUTS[event.target.dataset.input];
  if (handler) handler(event.target);
});

document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && state.me) {
    event.preventDefault();
    ACTIONS['quick-jump']();
    return;
  }
  if ((event.key === 'Enter' || event.key === ' ') && !event.altKey && !event.ctrlKey && !event.metaKey) {
    const roleBtn = event.target?.closest?.('[role="button"][data-action]');
    if (roleBtn && roleBtn.tagName !== 'BUTTON' && roleBtn.tagName !== 'A') {
      const handler = ACTIONS[roleBtn.dataset.action];
      if (handler) {
        event.preventDefault();
        Promise.resolve().then(() => handler(roleBtn, event)).catch(error => toast(error.message, 'error'));
        return;
      }
    }
  }
  if (event.key !== 'Escape') return;
  if (!$('#modal').hidden) closeModal();
  closeMenu();
});

$('#modal').addEventListener('click', event => { if (event.target.id === 'modal') closeModal(); });
window.addEventListener('hashchange', route);
setInterval(() => { if (state.me) refreshBadges(); }, 20000);

// ---------- Başlatma ----------
const saved = (() => { try { return localStorage.getItem('okulum-theme'); } catch { return null; } })();
applyTheme(saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

function hideSplash() {
  const splash = $('#boot');
  if (!splash || splash.classList.contains('done')) return;
  splash.classList.add('done');
  setTimeout(() => { splash.hidden = true; }, 260);
}

(async function boot() {
  // Sunucu hiç yanıt vermezse açılış ekranında sonsuza kadar kalmasın.
  const watchdog = setTimeout(() => {
    const note = document.querySelector('.splash-note');
    if (note) note.textContent = 'Sunucu yanıt vermiyor. Lütfen birkaç saniye sonra sayfayı yenileyin.';
    hideSplash();
  }, 25_000);
  try {
    await enterApp();
  } catch {
    state.me = null;
    if (!location.hash || location.hash === '#/overview') history.replaceState(null, '', '#/');
    routePublic();
  } finally {
    clearTimeout(watchdog);
    hideSplash();
  }
})();
