// Dil Laboratuvarı: İngilizce (1-12. sınıf müfredatı) ve tüm dünya dilleri,
// "En Bilinen Diller" kısayolları, yanlış soru tekrar turu, sınırsız telaffuz denemesi,
// öğretmen ve veli ilerleme takibi.
import { api, wsUrl, esc, icon, state, ROLE, paintWidths, toast, todayIso, fmtDate } from './core.js';
import { fxEnabled } from './fx.js';
import {
  GRADES, GRADE_META, UNITS_BY_GRADE, gradeFromClassName, unitsForGrade,
  findUnitById, buildLesson, retryQuestion, speakScore, analyzeSpeech, MOTIVATIONS, pickMotivation,
} from './english-curriculum.js';
import {
  LANGUAGES, POPULAR_LANGUAGES, POPULAR_LANG_CODES,
  getLanguage, unitsForLanguage, findLanguageUnitById,
} from './languages-data.js';

export {
  GRADES, GRADE_META, UNITS_BY_GRADE, gradeFromClassName, unitsForGrade,
  findUnitById, buildLesson, retryQuestion, speakScore, analyzeSpeech, MOTIVATIONS, pickMotivation,
  LANGUAGES, POPULAR_LANGUAGES, POPULAR_LANG_CODES, getLanguage, unitsForLanguage, findLanguageUnitById,
};

const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
const HAS_TTS = typeof window !== 'undefined' && 'speechSynthesis' in window;

// ---------- Hafif ses efektleri (Web Audio API, dış dosya yok) ----------
let audioCtx = null;
function playTone(kind) {
  if (!fxEnabled() || typeof window === 'undefined') return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  try {
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    const now = audioCtx.currentTime;
    const seq = kind === 'done'
      ? [[523.25, 0, 0.11], [659.25, 0.09, 0.11], [783.99, 0.18, 0.14], [1046.5, 0.28, 0.25]]
      : kind === 'combo'
        ? [[587.33, 0, 0.08], [880, 0.08, 0.16]]
        : kind === 'ok'
          ? [[523.25, 0, 0.08], [659.25, 0.07, 0.14]]
          : [[260, 0, 0.12], [210, 0.1, 0.15]];
    for (const [freq, offset, dur] of seq) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === 'bad' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.07, now + offset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    }
  } catch {
    /* ses cihazı engelliyse sessizce geç */
  }
}

// ---------- Yerel yedek ilerleme & seçili dil ----------
const storeKey = () => `okulum.en.${state.me?.id ?? 'x'}`;
const langPrefKey = () => `okulum.lang.${state.me?.id ?? 'x'}`;
function loadLocalProgress() {
  try { return { xp: 0, streak: 0, last: '', units: {}, ...JSON.parse(localStorage.getItem(storeKey()) || '{}') }; } catch { return { xp: 0, streak: 0, last: '', units: {} }; }
}
function saveLocalProgress(p) {
  try { localStorage.setItem(storeKey(), JSON.stringify(p)); } catch { /* depolama kapalı */ }
}
function loadSavedLang() {
  try {
    const code = localStorage.getItem(langPrefKey());
    return code && LANGUAGES.some(l => l.code === code) ? code : 'en';
  } catch {
    return 'en';
  }
}
function saveLangPref(code) {
  try { localStorage.setItem(langPrefKey(), code); } catch { /* depolama kapalı */ }
}
function bumpStreak(p) {
  const today = todayIso();
  if (p.last === today) return;
  const yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
  p.streak = p.last === yesterday ? p.streak + 1 : 1;
  p.last = today;
}

// ---------- Çok dilli sesli okuma ----------
function say(text, rate = 0.9, bcp = getLanguage(S.lang).bcp, onEnd = null) {
  if (!HAS_TTS || !text) { onEnd?.(); return; }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const targetBcp = bcp || 'en-US';
  const shortCode = targetBcp.split('-')[0].toLowerCase();
  u.lang = targetBcp;
  u.rate = rate;
  const voices = speechSynthesis.getVoices();
  const exact = voices.find(v => v.lang.toLowerCase().replace('_', '-') === targetBcp.toLowerCase());
  const prefix = exact || voices.find(v => v.lang.toLowerCase().split(/[-_]/)[0] === shortCode);
  if (prefix) u.voice = prefix;
  if (onEnd) {
    u.onend = () => onEnd();
    u.onerror = () => onEnd();
  }
  speechSynthesis.speak(u);
}

// ---------- Görünüm durumu ----------
const S = {
  view: 'home',
  tab: 'progress',
  lang: 'en',
  langCatalogOpen: false,
  langSearch: '',
  unit: null,
  unitLang: 'en',
  unitGrade: null,
  qs: [],
  retryQueue: [],
  phase: 'main',
  i: 0,
  initialTotal: 0,
  firstCorrect: 0,
  retryRecovered: 0,
  combo: 0,
  wrongCount: 0,
  picked: null,
  checked: false,
  ok: false,
  heard: '',
  speakAttempts: 0,
  speakAnalysis: null,
  speakPassed: false,
  listening: false,
  rec: null,
  motto: '',
  animCard: false,
  animCheck: false,
  previewGrade: 5,
  classFilter: '',
  serverProgress: null,
  teacherRows: [],
  labRows: [],
  parentChildren: [],
  parentLabChildren: [],
  // Sesli AI Konuşma Partneri (Gerçek zamanlı Gemini Live API + HTTP yedek)
  aiStatus: null,
  aiStatusLoading: false,
  talkActive: false,
  talkPhase: 'idle', // 'idle' | 'listening' | 'thinking' | 'speaking'
  talkLevel: 'A1',
  talkScenario: 'free',
  talkVoice: 'Kore',
  talkVoiceOnly: false,
  talkShowText: true,
  talkAutoLoop: true,
  talkMuted: false,
  talkTurns: [],
  talkInterim: '',
  talkError: '',
  talkRetryPayload: null,
  talkSuggestions: [],
  talkAudio: null,
  talkAudioUrl: '',
  talkMediaRec: null,
  talkMediaStream: null,
  talkRec: null,
  // Live WebSocket & PCM ses akışı
  liveWs: null,
  liveState: 'off', // 'off' | 'connecting' | 'connected'
  liveInCtx: null,
  liveOutCtx: null,
  liveStream: null,
  liveProcessor: null,
  liveSource: null,
  liveGain: null,
  liveNextTime: 0,
  liveScheduled: new Set(),
  liveInIdx: -1,
  liveOutIdx: -1,
  liveTurnDone: false,
};

function mergeStudentProgress(local, server) {
  if (!server) return local;
  const units = { ...(local.units || {}) };
  for (const [id, su] of Object.entries(server.units || {})) {
    const lu = units[id] || { done: 0, best: 0 };
    units[id] = {
      done: Math.max(Number(lu.done) || 0, Number(su.done) || 0),
      best: Math.max(Number(lu.best) || 0, Number(su.best) || 0),
      title: su.title || lu.title,
      grade: su.grade || lu.grade,
      updatedAt: su.updatedAt || lu.updatedAt,
    };
  }
  return {
    xp: Math.max(Number(local.xp) || 0, Number(server.xp) || 0),
    streak: Math.max(Number(local.streak) || 0, Number(server.streak) || 0),
    last: (server.last || '') > (local.last || '') ? server.last : (local.last || ''),
    units,
  };
}

function findAnyUnitById(id) {
  const en = findUnitById(id);
  if (en) return { ...en, lang: getLanguage('en') };
  const other = findLanguageUnitById(id);
  if (other) return { ...other, grade: null };
  return null;
}

function countLangLessons(p, code) {
  let count = 0;
  for (const [id, info] of Object.entries(p.units || {})) {
    const isEnUnit = id.startsWith('g');
    if (code === 'en' ? isEnUnit : id.startsWith(`${code}-`)) {
      count += Number(info.done) || 0;
    }
  }
  return count;
}

function allLanguagesGridHtml(p, query = '') {
  const q = String(query || '').trim().toLocaleLowerCase('tr');
  const filtered = q
    ? LANGUAGES.filter(l =>
        l.name.toLocaleLowerCase('tr').includes(q)
        || l.native.toLowerCase().includes(q)
        || l.region.toLocaleLowerCase('tr').includes(q)
        || l.code.toLowerCase() === q)
    : LANGUAGES;
  if (!filtered.length) {
    return '<p class="muted small lang-empty">Aramana uygun dil bulunamadı. Farklı bir dil adı dene.</p>';
  }
  return filtered.map((l, idx) => {
    const done = countLangLessons(p, l.code);
    const active = l.code === S.lang;
    return `<button class="lang-tile ${active ? 'on' : ''}" style="--en-i:${Math.min(idx, 18)}" type="button" data-en="pick-lang" data-lang="${esc(l.code)}" aria-pressed="${active}">
      <span class="lang-flag" aria-hidden="true">${l.flag}</span>
      <span class="lang-tile-copy">
        <strong>${esc(l.name)}</strong>
        <small>${esc(l.native)} · ${esc(l.region)}</small>
      </span>
      ${done ? `<span class="lang-done">${done} ders</span>` : ''}
    </button>`;
  }).join('');
}

function languageSwitcherHtml(p) {
  const active = getLanguage(S.lang);
  const shortcuts = POPULAR_LANGUAGES.map(l => {
    const isOn = l.code === S.lang;
    return `<button class="lang-chip ${isOn ? 'on' : ''}" type="button" data-en="pick-lang" data-lang="${esc(l.code)}" aria-pressed="${isOn}">
      <span class="lang-flag" aria-hidden="true">${l.flag}</span>
      <span class="lang-chip-text">
        <strong>${esc(l.name)}</strong>
        <small>${esc(l.native)}</small>
      </span>
    </button>`;
  }).join('');

  const catalog = S.langCatalogOpen
    ? `<div class="lang-catalog">
        <div class="lang-catalog-head">
          <div>
            <strong>Tüm Dünya Dilleri (${LANGUAGES.length} dil)</strong>
            <small class="muted">İstediğin dili ara ve hemen kelime, dinleme ve konuşma alıştırmalarına başla.</small>
          </div>
          <label class="lang-search">
            <span class="sr-only">Dil ara</span>
            <input id="langSearchInput" type="search" value="${esc(S.langSearch)}" placeholder="Dil ara… (örn. Almanca, Korece, Azerbaycan)" data-en-input="langSearch" autocomplete="off">
          </label>
        </div>
        <div class="lang-all-grid" id="langAllGrid">${allLanguagesGridHtml(p, S.langSearch)}</div>
      </div>`
    : '';

  return `<section class="lang-bar" aria-label="Dil seçimi">
    <div class="lang-bar-head">
      <div class="lang-bar-title">
        <span class="lang-section-label">En Bilinen Diller</span>
        <span class="lang-current">Seçili dil: <strong>${active.flag} ${esc(active.name)}</strong> <small class="muted">(${esc(active.native)})</small></span>
      </div>
      <button class="btn ${S.langCatalogOpen ? 'primary' : 'ghost'} sm" type="button" data-en="toggle-catalog" aria-expanded="${S.langCatalogOpen}">
        ${icon('globe')}<span>${S.langCatalogOpen ? 'Tüm dilleri gizle' : `Tüm Diller (${LANGUAGES.length})`}</span>
      </button>
    </div>
    <div class="lang-shortcuts" role="group" aria-label="En bilinen diller kısayolları">${shortcuts}</div>
    ${catalog}
  </section>`;
}

function unitGridHtml(units, progress, grade, langCode = S.lang) {
  return `<div class="en-units">${units.map((u, idx) => {
    const info = progress.units?.[u.id] || {};
    const pctDone = Math.min(100, (info.done || 0) * 25);
    return `<button class="en-unit en-stagger" style="--en-i:${idx}" type="button" data-en="unit" data-unit="${esc(u.id)}" data-grade="${grade || ''}" data-lang="${esc(langCode)}">
      <span class="en-emoji" aria-hidden="true">${u.emoji}</span>
      <strong>${esc(u.title)}</strong><small>${esc(u.sub)}</small>
      <span class="bar-track" aria-hidden="true"><i data-w="${pctDone}"></i></span>
      <em>${info.done ? `${info.done} ders · en iyi %${info.best || 0}` : 'Başla'}</em>
    </button>`;
  }).join('')}</div>`;
}

function languageStageHtml(p, { isStaffOrParent = false } = {}) {
  const lang = getLanguage(S.lang);
  if (lang.code === 'en') {
    const autoGrade = !isStaffOrParent ? (gradeFromClassName(state.me?.className) || S.serverProgress?.gradeLevel || null) : null;
    const activeGrade = autoGrade || S.previewGrade || 5;
    const meta = GRADE_META[activeGrade] || { label: `${activeGrade}. Sınıf`, desc: '' };
    const units = unitsForGrade(activeGrade);
    const gradeBanner = autoGrade
      ? `<div class="en-grade-bar">
          <div>
            <span class="badge ok">${esc(state.me?.className || meta.label)}</span>
            <strong>${esc(meta.label)} İngilizce Konuları</strong>
            <small class="muted">${esc(meta.desc)}</small>
          </div>
          <div class="en-bar-actions">
            <span class="muted small">Sınıfına göre otomatik tanımlandı</span>
            <button class="btn ghost sm" type="button" data-en="go-talk">${icon('chat')}<span>AI ile Sesli Konuş</span></button>
          </div>
        </div>`
      : `<div class="en-grade-bar">
          <div>
            <strong>${esc(meta.label)} İngilizce Konuları</strong>
            <small class="muted">${isStaffOrParent ? esc(meta.desc) : 'Kayıtlı sınıfında düzey numarası bulunamadı; buradan sınıf seçebilirsin.'}</small>
          </div>
          <div class="en-bar-actions">
            <label class="en-grade-pick"><span>Sınıf düzeyi</span>
              <select data-en-change="gradePick">${GRADES.map(g => `<option value="${g}" ${g === activeGrade ? 'selected' : ''}>${esc(GRADE_META[g].label)}</option>`).join('')}</select>
            </label>
            <button class="btn ghost sm" type="button" data-en="go-talk">${icon('chat')}<span>AI ile Sesli Konuş</span></button>
          </div>
        </div>`;
    return `${gradeBanner}${unitGridHtml(units, p, activeGrade, 'en')}`;
  }

  const units = unitsForLanguage(lang.code);
  const banner = `<div class="en-grade-bar">
    <div>
      <span class="lang-flag lg" aria-hidden="true">${lang.flag}</span>
      <div>
        <strong>${esc(lang.name)} · ${esc(lang.native)}</strong>
        <small class="muted">${esc(lang.region)} · ${units.length} etkileşimli ünite · dinle, seç, boşluk doldur ve konuş</small>
      </div>
    </div>
    <button class="btn ghost sm" type="button" data-en="go-talk">${icon('chat')}<span>AI ile Sesli Konuş</span></button>
  </div>`;
  return `${banner}${unitGridHtml(units, p, '', lang.code)}`;
}

function studentTabsHtml() {
  return `<div class="seg en-tabs" role="tablist" aria-label="Dil çalışma modu">
    <button class="seg-btn ${S.tab === 'topics' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'topics'}" data-en="tab" data-tab="topics">Üniteler ve Alıştırmalar</button>
    <button class="seg-btn ${S.tab === 'talk' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'talk'}" data-en="tab" data-tab="talk">🎙️ Sesli AI Konuşma</button>
  </div>`;
}

function studentHomeHtml(p) {
  const done = Object.values(p.units || {}).reduce((n, u) => n + (Number(u.done) || 0), 0);
  const statCards = [['XP', p.xp, 'Toplam puan', 'star'], ['Seri', `${p.streak} gün`, 'Üst üste çalışma', 'bolt'], ['Ders', done, 'Tamamlanan', 'check']]
    .map(([l, v, n, ic]) => `<article class="stat"><div class="stat-top"><span>${l}</span><span class="stat-icon">${icon(ic)}</span></div><strong class="stat-value">${esc(v)}</strong><small>${n}</small></article>`).join('');

  if (S.tab === 'talk') {
    return `${studentTabsHtml()}${languageSwitcherHtml(p)}${talkStudioHtml()}`;
  }

  const note = !HAS_TTS || !SR
    ? `<p class="en-note">${!HAS_TTS ? 'Bu tarayıcı sesli okumayı desteklemiyor. ' : ''}${!SR ? 'Konuşma tanıma bu tarayıcıda yok; en iyi sonuç için Chrome veya Edge kullan.' : ''}</p>` : '';

  return `${studentTabsHtml()}<div class="stats en-stats">${statCards}</div>${languageSwitcherHtml(p)}${note}${languageStageHtml(p)}`;
}

function classOptionsForStaff() {
  if (state.me.role === 'principal') return state.classes.map(c => ({ id: c.id, name: c.name }));
  const seen = new Map();
  for (const t of state.teaching || []) {
    if (!seen.has(t.classId)) seen.set(t.classId, { id: t.classId, name: t.className });
  }
  return [...seen.values()];
}

function unitBadgesHtml(unitsObj) {
  const entries = Object.entries(unitsObj || {});
  if (!entries.length) return '<span class="muted small">Henüz başlamadı</span>';
  return `<div class="en-unit-badges">${entries.map(([id, info]) => {
    const found = findAnyUnitById(id);
    const flag = found?.lang ? `${found.lang.flag} ` : '';
    const label = info.title || found?.unit?.title || id;
    const best = Number(info.best) || 0;
    const done = Number(info.done) || 0;
    const toneCls = best >= 80 ? 'ok' : best >= 50 ? 'warn' : 'neutral';
    return `<span class="badge ${toneCls}" title="${esc(label)}: ${done} ders">${flag}${esc(label)} · %${best} (${done})</span>`;
  }).join('')}</div>`;
}

function staffTabsHtml() {
  return `<div class="seg en-tabs" role="tablist" aria-label="Dil görünümü">
    <button class="seg-btn ${S.tab === 'progress' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'progress'}" data-en="tab" data-tab="progress">Öğrenci ilerlemesi</button>
    <button class="seg-btn ${S.tab === 'topics' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'topics'}" data-en="tab" data-tab="topics">Diller ve konular</button>
    <button class="seg-btn ${S.tab === 'talk' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'talk'}" data-en="tab" data-tab="talk">🎙️ Sesli AI Konuşma</button>
  </div>`;
}

function staffProgressHtml() {
  const classes = classOptionsForStaff();
  const rows = S.teacherRows || [];
  const labByStudent = new Map((S.labRows || []).map(r => [r.studentId, r]));
  const activeCount = rows.filter(r => (Number(r.xp) || 0) > 0 || (Number(r.completedLessons) || 0) > 0).length;
  const totalLessons = rows.reduce((n, r) => n + (Number(r.completedLessons) || 0), 0);
  const totalXp = rows.reduce((n, r) => n + (Number(r.xp) || 0), 0);

  const filterBar = `<div class="toolbar">
    <div class="toolbar-group">
      <label class="en-grade-pick"><span>Sınıf filtresi</span>
        <select data-en-change="classFilter">
          <option value="">${state.me.role === 'teacher' ? 'Tüm sınıflarım' : 'Tüm sınıflar'}</option>
          ${classes.map(c => `<option value="${esc(c.id)}" ${S.classFilter === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}
        </select>
      </label>
    </div>
    <span class="muted small">${rows.length} öğrenci listeleniyor</span>
  </div>`;

  const statCards = [
    ['Öğrenci', rows.length, 'Kapsamdaki öğrenciler', 'users'],
    ['Aktif çalışan', activeCount, 'Dil dersi tamamlayan', 'bolt'],
    ['Toplam ders', totalLessons, 'Tamamlanan dil dersi', 'check'],
    ['Toplam XP', totalXp, 'Kazanılan puan', 'star'],
  ].map(([l, v, n, ic]) => `<article class="stat"><div class="stat-top"><span>${l}</span><span class="stat-icon">${icon(ic)}</span></div><strong class="stat-value">${esc(v)}</strong><small>${n}</small></article>`).join('');

  const table = rows.length
    ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>Öğrenci</th><th>Sınıf / Düzey</th><th>XP</th><th>Seri</th><th>Ders</th><th>Ünite başarısı</th><th>Diğer lab.</th><th>Son çalışma</th></tr></thead>
        <tbody>${rows.map(r => {
          const grade = r.gradeLevel || gradeFromClassName(r.className);
          const lab = labByStudent.get(r.studentId);
          return `<tr>
            <td><strong>${esc(r.name)}</strong>${r.studentNo ? `<small class="cell-note">${esc(r.studentNo)}</small>` : ''}</td>
            <td>${esc(r.className || 'Sınıfsız')}${grade ? `<small class="cell-note">${grade}. Sınıf</small>` : ''}</td>
            <td><strong>${esc(r.xp || 0)}</strong></td>
            <td>${r.streak ? `${esc(r.streak)} gün` : '—'}</td>
            <td>${esc(r.completedLessons || 0)}</td>
            <td>${unitBadgesHtml(r.units)}</td>
            <td>${lab?.total ? `${esc(lab.total)} deney` : '—'}</td>
            <td><small class="muted">${r.lastActive ? esc(fmtDate(r.lastActive, { time: false })) : '—'}</small></td>
          </tr>`;
        }).join('')}</tbody>
      </table></div>`
    : `<div class="empty"><p class="empty-title">Öğrenci kaydı yok</p><p class="muted">${classes.length ? 'Seçili sınıfta henüz öğrenci bulunmuyor.' : 'Sana atanmış bir sınıf henüz yok.'}</p></div>`;

  return `${staffTabsHtml()}<div class="stats en-stats">${statCards}</div><section class="panel"><header class="panel-head"><div><h2>Öğrenci Dil ve Laboratuvar İlerlemesi</h2><small class="muted">Öğrencilerin tamamladığı dil dersleri, doğruluk oranları ve laboratuvar etkinlikleri</small></div></header>${filterBar}${table}</section>`;
}

function parentProgressHtml() {
  const children = S.parentChildren || [];
  const labByChild = new Map((S.parentLabChildren || []).map(c => [c.id, c]));
  const tabs = `<div class="seg en-tabs" role="tablist" aria-label="Veli dil görünümü">
    <button class="seg-btn ${S.tab === 'progress' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'progress'}" data-en="tab" data-tab="progress">Çocuklarımın ilerlemesi</button>
    <button class="seg-btn ${S.tab === 'topics' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'topics'}" data-en="tab" data-tab="topics">Diller ve konular</button>
    <button class="seg-btn ${S.tab === 'talk' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'talk'}" data-en="tab" data-tab="talk">🎙️ Sesli AI Konuşma</button>
  </div>`;

  if (!children.length) {
    return `${tabs}<section class="panel"><div class="empty"><p class="empty-title">Bağlı öğrenci yok</p><p class="muted">Okul müdürünüz hesabınıza çocuğunuzu bağladığında ilerleme burada görünür.</p></div></section>`;
  }

  const cards = children.map(c => {
    const grade = c.gradeLevel || gradeFromClassName(c.className);
    const units = grade ? unitsForGrade(grade) : [];
    const lab = labByChild.get(c.studentId);
    const otherEntries = Object.entries(c.units || {}).filter(([id]) => !id.startsWith('g'));
    const unitRows = units.length
      ? `<div class="en-child-units">${units.map(u => {
          const info = c.units?.[u.id] || {};
          const best = Number(info.best) || 0;
          const done = Number(info.done) || 0;
          return `<div class="en-child-unit">
            <div class="en-child-unit-top"><span>${u.emoji} <strong>${esc(u.title)}</strong> <small class="muted">(${esc(u.sub)})</small></span><small>${done ? `${done} ders · en iyi %${best}` : 'Henüz yapılmadı'}</small></div>
            <div class="bar-track" aria-hidden="true"><i data-w="${Math.min(100, done * 25)}"></i></div>
          </div>`;
        }).join('')}</div>`
      : unitBadgesHtml(c.units);

    return `<section class="panel">
      <header class="panel-head">
        <div>
          <h2>${esc(c.name)}</h2>
          <small class="muted">${esc(c.className || 'Sınıfsız')}${grade ? ` · ${grade}. Sınıf müfredatı` : ''}${c.studentNo ? ` · No: ${esc(c.studentNo)}` : ''}</small>
        </div>
        ${grade ? `<button class="btn ghost sm" type="button" data-en="preview-grade" data-grade="${grade}">${grade}. Sınıf konularını incele</button>` : ''}
      </header>
      <div class="pad stack">
        <div class="stats en-child-stats">
          <article class="stat"><div class="stat-top"><span>XP</span><span class="stat-icon">${icon('star')}</span></div><strong class="stat-value">${esc(c.xp || 0)}</strong><small>Toplam puan</small></article>
          <article class="stat"><div class="stat-top"><span>Seri</span><span class="stat-icon">${icon('bolt')}</span></div><strong class="stat-value">${esc(c.streak || 0)} gün</strong><small>Üst üste çalışma</small></article>
          <article class="stat"><div class="stat-top"><span>Dil Dersi</span><span class="stat-icon">${icon('globe')}</span></div><strong class="stat-value">${esc(c.completedLessons || 0)}</strong><small>Tamamlanan ders</small></article>
          <article class="stat"><div class="stat-top"><span>Laboratuvar</span><span class="stat-icon">${icon('chart')}</span></div><strong class="stat-value">${esc(lab?.total || 0)}</strong><small>Toplam etkinlik</small></article>
        </div>
        <div>
          <p class="field-label">Sınıf ünitelerindeki ilerleme ${c.lastActive ? `<span class="muted">· Son çalışma: ${esc(fmtDate(c.lastActive, { time: false }))}</span>` : ''}</p>
          ${unitRows}
        </div>
        ${otherEntries.length ? `<div><p class="field-label">Diğer dillerde çalışılan üniteler</p>${unitBadgesHtml(Object.fromEntries(otherEntries))}</div>` : ''}
      </div>
    </section>`;
  }).join('');

  return `${tabs}<div class="stack">${cards}</div>`;
}

function topicBrowserHtml(p) {
  const isStaff = state.me.role === 'teacher' || state.me.role === 'principal';
  const tabs = isStaff ? staffTabsHtml() : `<div class="seg en-tabs" role="tablist" aria-label="Veli dil görünümü">
    <button class="seg-btn" type="button" role="tab" aria-selected="false" data-en="tab" data-tab="progress">Çocuklarımın ilerlemesi</button>
    <button class="seg-btn on" type="button" role="tab" aria-selected="true" data-en="tab" data-tab="topics">Diller ve konular</button>
    <button class="seg-btn" type="button" role="tab" aria-selected="false" data-en="tab" data-tab="talk">🎙️ Sesli AI Konuşma</button>
  </div>`;
  return `${tabs}${languageSwitcherHtml(p)}${languageStageHtml(p, { isStaffOrParent: true })}`;
}

const TALK_SCENARIOS = [
  ['free', '🗣️ Serbest Sohbet'],
  ['cafe', '☕ Kafe & Sipariş'],
  ['travel', '✈️ Seyahat & Yol Tarifi'],
  ['school', '🏫 Okul & Arkadaşlar'],
  ['intro', '👋 Tanışma & Kendini Anlatma'],
];
const TALK_LEVELS = [
  ['A1', 'Başlangıç (A1–A2)'],
  ['B1', 'Orta (B1–B2)'],
  ['C1', 'İleri (C1)'],
];
const TALK_VOICES = [
  ['Kore', 'Kore · Doğal'],
  ['Puck', 'Puck · Enerjik'],
  ['Zephyr', 'Zephyr · Sakin'],
  ['Charon', 'Charon · Derin'],
];

function talkStudioHtml() {
  const activeLang = getLanguage(S.lang);
  const status = S.aiStatus;
  if (S.aiStatusLoading) {
    return `<section class="talk-shell"><div class="talk-card"><p class="muted">Sesli AI konuşma stüdyosu hazırlanıyor…</p></div></section>`;
  }
  if (status && !status.enabled) {
    return `<section class="talk-shell"><div class="talk-card talk-notice">
      <div class="talk-notice-icon" aria-hidden="true">🎙️</div>
      <h3>Sesli AI Partneri Henüz Etkin Değil</h3>
      <p class="muted">Gerçek zamanlı sesli konuşma pratiği için okul yöneticisinin <strong>Settings &gt; Secrets</strong> bölümünden Gemini API anahtarını tanımlaması gerekir.</p>
    </div></section>`;
  }
  if (status && !status.accepted) {
    return `<section class="talk-shell"><div class="talk-card talk-notice">
      <div class="talk-notice-icon" aria-hidden="true">🛡️</div>
      <h3>Sesli AI Pratiği Bilgilendirmesi</h3>
      <p class="muted">${esc(status.notice?.intro || 'Bu özellik seçtiğin dilde yapay zekâ ile sesli konuşma pratiği yapmanı sağlar. Kişisel bilgi paylaşmayın.')}</p>
      <button class="btn primary" type="button" data-en="talk-consent">Anladım, sesli konuşmayı aç</button>
    </div></section>`;
  }

  const lastPartner = [...S.talkTurns].reverse().find(t => t.role === 'assistant');
  const isLive = S.liveState === 'connected';
  const isConnecting = S.liveState === 'connecting';

  const orbLabel = isConnecting
    ? 'Canlı ses bağlantısı kuruluyor…'
    : S.talkPhase === 'speaking'
      ? `${activeLang.name} partnerin konuşuyor…`
      : S.talkPhase === 'listening'
        ? (S.talkMuted ? 'Mikrofon susturuldu' : 'Anlık dinliyorum… Konuşabilirsin')
        : S.talkPhase === 'thinking'
          ? 'Partnerin yanıtlıyor…'
          : S.talkActive
            ? (S.talkMuted ? 'Mikrofon kapalı · açmak için dokun' : 'Konuşmaya hazır')
            : `${activeLang.name} anlık sesli görüşmeye hazır`;

  const orbSub = isConnecting
    ? 'Mikrofon ve gerçek zamanlı ses kanalı hazırlanıyor'
    : S.talkPhase === 'speaking'
      ? 'Konuşmaya başladığında partnerin sözü otomatik kesilir ve seni dinler'
      : S.talkPhase === 'listening'
        ? (S.talkInterim ? `"${S.talkInterim}"` : 'Doğal hızda konuş — cümlen bittiğinde anında sesli yanıt verir')
        : S.talkPhase === 'thinking'
          ? 'Yanıt hazırlanıyor…'
          : S.talkActive && S.talkMuted
            ? 'Tekrar konuşmak için mikrofonu açabilirsin'
            : 'Tek tıkla başlat, duraksamadan gerçek zamanlı karşılıklı konuş';

  const liveBadge = isLive
    ? `<div class="talk-live-pill ${S.talkMuted ? 'muted' : ''}" role="status"><i aria-hidden="true"></i><span>${S.talkMuted ? 'Canlı Bağlantı · Mikrofon Susturuldu' : 'Anlık Canlı Ses Aktif'}</span></div>`
    : isConnecting
      ? `<div class="talk-live-pill connecting" role="status"><i aria-hidden="true"></i><span>Canlı Bağlantı Kuruluyor…</span></div>`
      : '';

  const primaryAction = !S.talkActive
    ? `<button class="btn primary talk-cta" type="button" data-en="talk-start">${icon('chat')}<span>🎙️ Anlık Konuşmayı Başlat</span></button>`
    : isLive || isConnecting
      ? `<button class="btn ${S.talkMuted ? 'primary' : 'ghost'} talk-cta" type="button" data-en="talk-toggle-mute" ${isConnecting ? 'disabled' : ''}>
           <span>${S.talkMuted ? '🎙️ Mikrofonu Aç' : '🔇 Mikrofonu Sustur'}</span>
         </button>
         <button class="btn ghost sm" type="button" data-en="talk-end">Görüşmeyi bitir</button>`
      : S.talkPhase === 'listening'
        ? `<button class="btn primary talk-cta" type="button" data-en="talk-stop-mic"><span>Tamam, Gönder</span></button>
           <button class="btn ghost sm" type="button" data-en="talk-end">Görüşmeyi bitir</button>`
        : S.talkPhase === 'speaking'
          ? `<button class="btn primary talk-cta" type="button" data-en="talk-listen"><span>Sözünü kes &amp; Konuş</span></button>
             <button class="btn ghost sm" type="button" data-en="talk-end">Görüşmeyi bitir</button>`
          : S.talkPhase === 'thinking'
            ? `<button class="btn ghost sm" type="button" data-en="talk-end">Görüşmeyi bitir</button>`
            : `<button class="btn primary talk-cta" type="button" data-en="talk-listen">${icon('chat')}<span>🎙️ Konuş</span></button>
               ${lastPartner ? `<button class="btn ghost sm" type="button" data-en="talk-replay">${icon('bell')}<span>Tekrar dinle</span></button>` : ''}
               <button class="btn ghost sm" type="button" data-en="talk-end">Görüşmeyi bitir</button>`;

  const revealText = !S.talkVoiceOnly || S.talkShowText;
  const transcriptHtml = S.talkTurns.length
    ? `<div class="talk-transcript-wrap">
        <div class="talk-transcript-bar">
          <button class="btn ghost sm" type="button" data-en="talk-toggle-text">
            <span>${revealText ? 'Altyazıyı gizle (Sadece Ses)' : 'Konuşma metnini göster'}</span>
          </button>
          ${lastPartner?.coachTip ? `<span class="talk-tip-badge">💡 ${esc(lastPartner.coachTip)}</span>` : ''}
        </div>
        ${revealText ? `<div class="talk-feed">${S.talkTurns.slice(-8).map(t => `<article class="talk-msg ${t.role}">
          <span class="talk-who">${t.role === 'assistant' ? `${activeLang.flag} AI Partner` : 'Sen'}</span>
          <p class="talk-text"${activeLang.rtl && t.role === 'assistant' ? ' dir="rtl"' : ''}>${esc(t.text)}</p>
          ${t.tr ? `<small class="talk-tr">${esc(t.tr)}</small>` : ''}
        </article>`).join('')}</div>` : ''}
      </div>`
    : '';

  const hintsHtml = S.talkActive && S.talkSuggestions.length && (revealText || S.talkPhase === 'idle')
    ? `<div class="talk-hints">
        <span class="muted small">Takılırsan söyleyebileceğin örnekler:</span>
        <div class="talk-hint-row">${S.talkSuggestions.map((s, idx) => `<button class="talk-hint-btn" type="button" data-en="talk-use-hint" data-i="${idx}">
          <strong>${esc(s.target)}</strong><small>${esc(s.tr)}</small>
        </button>`).join('')}</div>
      </div>`
    : '';

  const typeFallback = S.talkActive && (revealText || !isLive)
    ? `<form class="talk-type-fallback" data-en-form="talkType">
        <input id="talkTypeInput" type="text" placeholder="${esc(activeLang.name)} yazarak da mesaj gönderebilirsin…" autocomplete="off">
        <button class="btn ghost sm" type="submit" ${S.talkPhase === 'thinking' || isConnecting ? 'disabled' : ''}>Gönder</button>
      </form>`
    : '';

  return `<section class="talk-shell" aria-label="Sesli AI Konuşma Stüdyosu">
    <div class="talk-controls">
      <label class="en-grade-pick"><span>Senaryo</span>
        <select data-en-change="talkScenario">${TALK_SCENARIOS.map(([k, lbl]) => `<option value="${k}" ${S.talkScenario === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select>
      </label>
      <label class="en-grade-pick"><span>Düzey</span>
        <select data-en-change="talkLevel">${TALK_LEVELS.map(([k, lbl]) => `<option value="${k}" ${S.talkLevel === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select>
      </label>
      <label class="en-grade-pick"><span>Ses</span>
        <select data-en-change="talkVoice">${TALK_VOICES.map(([k, lbl]) => `<option value="${k}" ${S.talkVoice === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}</select>
      </label>
      <button class="btn ${S.talkAutoLoop ? 'primary' : 'ghost'} sm" type="button" data-en="talk-toggle-loop" aria-pressed="${S.talkAutoLoop}">
        <span>${S.talkAutoLoop ? '🔁 Eller Serbest: Açık' : '🔁 Eller Serbest: Kapalı'}</span>
      </button>
      <button class="btn ${S.talkVoiceOnly ? 'primary' : 'ghost'} sm" type="button" data-en="talk-toggle-voiceonly" aria-pressed="${S.talkVoiceOnly}">
        <span>${S.talkVoiceOnly ? '🎧 Sadece Sesli Mod' : '📝 Altyazılı Mod'}</span>
      </button>
    </div>

    <div class="talk-card">
      ${liveBadge}
      <button class="talk-orb state-${S.talkPhase} ${isLive ? 'is-live' : ''}" type="button" data-en="talk-orb" aria-label="${esc(orbLabel)}">
        <span class="talk-orb-ring r1" aria-hidden="true"></span>
        <span class="talk-orb-ring r2" aria-hidden="true"></span>
        <span class="talk-orb-core">
          <span class="talk-orb-flag" aria-hidden="true">${activeLang.flag}</span>
          <span class="talk-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
        </span>
      </button>
      <h2 class="talk-status">${esc(orbLabel)}</h2>
      <p class="talk-sub">${esc(orbSub)}</p>
      ${S.talkError ? `<p class="talk-error" role="alert"><span>${esc(S.talkError)}</span> <button class="btn ghost sm" type="button" data-en="talk-retry">🔄 Tekrar Dene</button></p>` : ''}
      <div class="talk-actions">${primaryAction}</div>
      ${transcriptHtml}
      ${hintsHtml}
      ${typeFallback}
    </div>
  </section>`;
}

function speakPromptHtml(q, activeLang) {
  const canMic = Boolean(SR);
  const rtlAttr = activeLang.rtl ? ' dir="rtl"' : '';
  const sentenceNodes = S.speakAnalysis?.words?.length
    ? S.speakAnalysis.words.map(w => `<span class="en-sw ${w.matched ? 'hit' : 'miss'}">${esc(w.text)}</span>`).join(' ')
    : esc(q.text);

  const attemptBar = S.speakAttempts > 0 && S.speakAnalysis
    ? `<div class="en-speak-meter">
        <div class="en-speak-meter-head">
          <span>Telaffuz uyumu · ${S.speakAttempts}. deneme</span>
          <strong>%${S.speakAnalysis.pct}</strong>
        </div>
        <div class="bar-track" aria-hidden="true"><i data-w="${S.speakAnalysis.pct}"></i></div>
      </div>` : '';

  const tryFeedback = S.speakAttempts > 0 && !S.speakPassed && !S.checked
    ? `<div class="en-speak-retry" role="status">
        <strong>${esc(pickMotivation('speakTry', S.speakAttempts))}</strong>
        ${S.heard ? `<p class="en-heard">Duyduğum: <b>${esc(S.heard)}</b></p>` : ''}
      </div>` : '';

  const speaker = (text, label = 'Örnek dinle') => `<button class="btn ghost sm" type="button" data-en="say" data-text="${esc(text)}">${icon('bell')}<span>${label}</span></button>`;

  return `<p class="en-ask">Cümleyi yüksek sesle söyle ${S.speakPassed ? '· Başardın!' : '(olana kadar deneyebilir veya geçebilirsin)'}</p>
    <p class="en-sentence en-speak-target"${rtlAttr}>${sentenceNodes}</p>
    <p class="en-tr">${esc(q.tr)}</p>
    <div class="en-speak-tools">${speaker(q.text, 'Örnek dinle')}<button class="btn ghost sm" type="button" data-en="say-slow" data-text="${esc(q.text)}"><span>Yavaş dinle</span></button></div>
    ${attemptBar}
    ${canMic
      ? `<button class="en-mic ${S.listening ? 'on' : ''}" type="button" data-en="mic" ${S.checked ? 'disabled' : ''} aria-label="Konuşmaya başla">${icon('chat')}<span>${S.listening ? 'Dinliyorum…' : S.speakAttempts ? 'Tekrar söyle' : 'Konuşmak için bas'}</span></button>`
      : '<p class="en-note">Bu tarayıcı konuşma tanımayı desteklemiyor. Cümleyi kendin sesli okuyup aşağıdan devam edebilir veya geçebilirsin.</p>'}
    ${tryFeedback}`;
}

function questionHtml(q, activeLang) {
  const rtlTarget = activeLang.rtl && q.ask === 'Türkçesi nedir?' ? ' dir="rtl"' : '';
  const rtlSentence = activeLang.rtl ? ' dir="rtl"' : '';
  const opts = q.options ? `<div class="en-opts">${q.options.map((o, i) => {
    const cls = ['en-opt', S.picked === i ? 'picked' : '', S.checked && o === q.answer ? 'right' : '', S.checked && S.picked === i && !S.ok ? 'wrong' : ''].join(' ');
    return `<button class="${cls}" type="button" data-en="opt" data-i="${i}" ${S.checked ? 'disabled' : ''}>${esc(o)}</button>`;
  }).join('')}</div>` : '';
  const speaker = (text, label = 'Dinle') => `<button class="btn ghost sm" type="button" data-en="say" data-text="${esc(text)}">${icon('bell')}<span>${label}</span></button>`;
  if (q.type === 'fill') {
    const chosen = S.picked !== null ? q.options[S.picked] : '';
    const sentence = esc(q.text).replace('___', `<span class="en-blank ${chosen ? 'filled' : ''}">${esc(chosen) || '&nbsp;'}</span>`);
    return `<p class="en-ask">Boşluğu doldur</p><p class="en-sentence"${rtlSentence}>${sentence}</p><p class="en-tr">${esc(q.tr)}</p>${speaker(q.full)}${opts}`;
  }
  if (q.type === 'choice') {
    return `<p class="en-ask">${esc(q.ask)}</p><p class="en-word"${rtlTarget}>${esc(q.prompt)}</p>${q.reading && q.ask === 'Türkçesi nedir?' ? `<p class="en-reading">Okunuş: ${esc(q.reading)}</p>` : ''}${q.say ? speaker(q.say) : ''}${opts}`;
  }
  if (q.type === 'listen') {
    return `<p class="en-ask">Duyduğun kelimeyi seç</p><button class="en-bigspeak" type="button" data-en="say" data-text="${esc(q.say)}" aria-label="Dinle">${icon('bell')}</button>${opts}`;
  }
  return speakPromptHtml(q, activeLang);
}

function feedbackDetailsHtml(q) {
  if (q.type === 'speak') {
    return S.ok
      ? `<strong>${esc(pickMotivation('speakOk', S.speakAttempts))}</strong><span>${esc(q.text)}</span>`
      : `<strong>Bu konuşma geçildi — sorun değil!</strong><span>Örnek: ${esc(q.text)} (${esc(q.tr)})</span>`;
  }
  if (S.ok) {
    const msg = q.isRetry
      ? pickMotivation('retryOk', S.i)
      : S.combo >= 2
        ? `${pickMotivation('combo', S.combo)} (${S.combo}x seri)`
        : pickMotivation('correct', S.i);
    return `<strong>${esc(msg)}</strong>`;
  }
  const meaning = q.type === 'fill'
    ? `Cümle: ${q.full} (${q.tr})`
    : q.hintTr && q.hintTr !== q.answer
      ? `Türkçesi: ${q.hintTr}`
      : q.tr ? `Türkçesi: ${q.tr}` : '';
  return `<div class="en-fb-copy">
    <strong>Doğrusu: ${esc(q.answer)}</strong>
    ${meaning ? `<span class="en-fb-tr">${esc(meaning)}</span>` : ''}
    <small class="en-fb-motto">${esc(S.motto || pickMotivation('wrong', S.wrongCount))}</small>
  </div>`;
}

function lessonHtml() {
  const q = S.qs[S.i];
  const activeLang = getLanguage(S.unitLang || S.lang);
  const total = S.qs.length;
  const pctDone = Math.round(((S.i + (S.checked ? 1 : 0)) / total) * 100);
  const canCheck = q.type !== 'speak' && S.picked !== null && !S.checked;
  const cardCls = ['en-card', S.animCard ? 'is-entering' : '', S.animCheck && S.checked ? (S.ok ? 'is-ok' : 'is-bad') : ''].filter(Boolean).join(' ');
  const isLast = S.i + 1 === total && (S.retryQueue.length === 0 || S.phase === 'retry');

  let footer;
  if (S.checked) {
    footer = `<div class="en-feedback ${S.ok ? 'ok' : 'bad'} ${S.animCheck ? 'is-pop' : ''}" role="status">${feedbackDetailsHtml(q)}</div>
      <button class="btn primary en-main" type="button" data-en="next">${isLast && !(S.phase === 'main' && S.retryQueue.length) ? 'Bitir' : 'Devam'}</button>`;
  } else if (q.type === 'speak') {
    footer = SR
      ? `<div class="en-speak-actions">
          <button class="btn ghost en-main" type="button" data-en="skip">Şimdi geç</button>
        </div>`
      : `<div class="en-speak-actions">
          <button class="btn primary en-main" type="button" data-en="speak-manual">Söyledim, devam et</button>
          <button class="btn ghost" type="button" data-en="skip">Şimdi geç</button>
        </div>`;
  } else {
    footer = `<button class="btn primary en-main" type="button" data-en="check" ${canCheck ? '' : 'disabled'}>Kontrol et</button>`;
  }

  const pills = [
    `<span class="en-lang-pill">${activeLang.flag} ${esc(activeLang.name)}</span>`,
    S.phase === 'retry' ? `<span class="en-phase-tag">Tekrar Turu</span>` : '',
    S.combo >= 2 ? `<span class="en-combo-tag">${S.combo}x seri</span>` : '',
    S.retryQueue.length && S.phase === 'main' ? `<span class="en-queue-tag">Sonda tekrar: ${S.retryQueue.length}</span>` : '',
  ].filter(Boolean).join('');

  return `<div class="en-lesson">
    <div class="en-top"><button class="btn ghost sm" type="button" data-en="quit" aria-label="Dersten çık">${icon('close')}</button>
      <div class="bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pctDone}"><i data-w="${pctDone}"></i></div>
      <span class="en-count">${S.i + 1}/${total}</span></div>
    ${pills ? `<div class="en-lesson-meta">${pills}</div>` : ''}
    <div class="${cardCls}">${questionHtml(q, activeLang)}</div>
    <div class="en-foot">${footer}</div></div>`;
}

function retryIntroHtml() {
  const count = S.retryQueue.length;
  return `<div class="en-retry-stage">
    <div class="en-retry-badge" aria-hidden="true">🔁</div>
    <h2>Tekrar Turu Başlıyor!</h2>
    <p class="en-retry-lead">${count} soruda yanlış yaptın; şimdi onları sırayla yeniden çözelim.</p>
    <p class="en-motto-card">${esc(pickMotivation('retryIntro', count))}</p>
    <button class="btn primary en-main" type="button" data-en="start-retry">Tekrar turuna başla</button>
  </div>`;
}

function doneHtml(gain, accuracy) {
  const isStudent = state.me?.role === 'student';
  const activeLang = getLanguage(S.unitLang || S.lang);
  const mottoKind = accuracy >= 80 ? 'doneHigh' : accuracy >= 50 ? 'doneMid' : 'doneLow';
  const confetti = fxEnabled()
    ? `<div class="en-confetti" aria-hidden="true">${Array.from({ length: 14 }, (_, k) => `<i style="--c:${k}"></i>`).join('')}</div>`
    : '';
  return `<div class="en-done">${confetti}<div class="en-trophy" aria-hidden="true">🏆</div>
    <h2>${activeLang.flag} ${esc(activeLang.name)} dersi tamamlandı!</h2>
    <p>${S.firstCorrect} / ${S.initialTotal} doğru · %${accuracy} başarı</p>
    ${S.retryRecovered ? `<p class="en-recovered">Tekrar turunda ${S.retryRecovered} soru başarıyla telafi edildi!</p>` : ''}
    <p class="en-xp">+${gain} XP</p>
    <p class="en-motto-card">${esc(pickMotivation(mottoKind, gain))}</p>
    ${isStudent ? '<p class="muted small">İlerlemen kaydedildi; öğretmenin ve velin görebilir.</p>' : ''}
    <div class="head-actions"><button class="btn ghost" type="button" data-en="again">Tekrar çalış</button><button class="btn primary" type="button" data-en="home">Ünitelere dön</button></div></div>`;
}

export async function pageEnglish(params = {}) {
  const root = { el: null };
  const clearLivePlayback = () => {
    for (const src of S.liveScheduled) {
      try { src.onended = null; src.stop(); src.disconnect(); } catch { /* yok say */ }
    }
    S.liveScheduled.clear();
    S.liveNextTime = 0;
  };

  const stopLiveSession = () => {
    clearLivePlayback();
    try { S.liveProcessor?.disconnect(); } catch { /* yok say */ }
    if (S.liveProcessor) S.liveProcessor.onaudioprocess = null;
    S.liveProcessor = null;
    try { S.liveSource?.disconnect(); } catch { /* yok say */ }
    S.liveSource = null;
    try { S.liveGain?.disconnect(); } catch { /* yok say */ }
    S.liveGain = null;
    try { S.liveStream?.getTracks().forEach(t => t.stop()); } catch { /* yok say */ }
    S.liveStream = null;
    try { S.liveInCtx?.close(); } catch { /* yok say */ }
    S.liveInCtx = null;
    try { S.liveOutCtx?.close(); } catch { /* yok say */ }
    S.liveOutCtx = null;
    if (S.liveWs) {
      try {
        S.liveWs.onopen = null;
        S.liveWs.onmessage = null;
        S.liveWs.onerror = null;
        S.liveWs.onclose = null;
        if (S.liveWs.readyState <= WebSocket.OPEN) S.liveWs.close(1000);
      } catch { /* yok say */ }
    }
    S.liveWs = null;
    S.liveState = 'off';
    S.liveInIdx = -1;
    S.liveOutIdx = -1;
    S.liveTurnDone = false;
  };

  const stopTalkMedia = () => {
    try { S.talkRec?.abort(); } catch { /* yok say */ }
    S.talkRec = null;
    try {
      if (S.talkMediaRec && S.talkMediaRec.state !== 'inactive') S.talkMediaRec.stop();
    } catch { /* yok say */ }
    S.talkMediaRec = null;
    try { S.talkMediaStream?.getTracks().forEach(t => t.stop()); } catch { /* yok say */ }
    S.talkMediaStream = null;
    try {
      if (S.talkAudio) {
        S.talkAudio.onended = null;
        S.talkAudio.onerror = null;
        S.talkAudio.pause();
      }
    } catch { /* yok say */ }
    S.talkAudio = null;
    if (S.talkAudioUrl) {
      try { URL.revokeObjectURL(S.talkAudioUrl); } catch { /* yok say */ }
      S.talkAudioUrl = '';
    }
  };

  const stopAudio = () => {
    try { speechSynthesis?.cancel(); S.rec?.abort(); } catch { /* yok say */ }
    S.listening = false;
    stopTalkMedia();
    stopLiveSession();
  };
  const role = state.me?.role;
  S.view = 'home';
  S.tab = params?.tab === 'talk' ? 'talk' : role === 'student' ? 'topics' : 'progress';
  S.classFilter = params?.classId || '';
  S.lang = params?.lang && LANGUAGES.some(l => l.code === params.lang) ? params.lang : loadSavedLang();

  const defaultGradeForRole = () => {
    if (role === 'student') return gradeFromClassName(state.me?.className) || 5;
    if (role === 'teacher' && state.teaching?.length) return gradeFromClassName(state.teaching[0].className) || 5;
    if (role === 'principal' && state.classes?.length) return gradeFromClassName(state.classes[0].name) || 5;
    return 5;
  };
  S.previewGrade = defaultGradeForRole();
  const gradeInit = gradeFromClassName(state.me?.className) || S.previewGrade || 5;
  S.talkLevel = gradeInit >= 11 ? 'C1' : gradeInit >= 7 ? 'B1' : 'A1';

  const paint = html => {
    if (!root.el?.isConnected) return;
    root.el.innerHTML = html;
    paintWidths(root.el);
  };

  const show = () => {
    const p = mergeStudentProgress(loadLocalProgress(), S.serverProgress);
    if (S.view === 'retry-intro') {
      paint(retryIntroHtml());
      S.animCard = false; S.animCheck = false;
      return;
    }
    if (S.view === 'lesson') {
      paint(lessonHtml());
      S.animCard = false; S.animCheck = false;
      const q = S.qs[S.i];
      const activeLang = getLanguage(S.unitLang || S.lang);
      if (q.type === 'listen' && !S.checked && S.picked === null && !S.listening) {
        setTimeout(() => say(q.say, 0.9, activeLang.bcp), 250);
      }
      return;
    }
    if (role === 'student') {
      paint(studentHomeHtml(p));
    } else if (role === 'parent') {
      paint(S.tab === 'talk' ? `${`<div class="seg en-tabs" role="tablist" aria-label="Veli dil görünümü">
        <button class="seg-btn" type="button" role="tab" aria-selected="false" data-en="tab" data-tab="progress">Çocuklarımın ilerlemesi</button>
        <button class="seg-btn" type="button" role="tab" aria-selected="false" data-en="tab" data-tab="topics">Diller ve konular</button>
        <button class="seg-btn on" type="button" role="tab" aria-selected="true" data-en="tab" data-tab="talk">🎙️ Sesli AI Konuşma</button>
      </div>`}${languageSwitcherHtml(p)}${talkStudioHtml()}` : S.tab === 'topics' ? topicBrowserHtml(p) : parentProgressHtml());
    } else {
      paint(S.tab === 'talk' ? `${staffTabsHtml()}${languageSwitcherHtml(p)}${talkStudioHtml()}` : S.tab === 'topics' ? topicBrowserHtml(p) : staffProgressHtml());
    }
  };

  const ensureAiStatus = async () => {
    if (S.aiStatus || S.aiStatusLoading) return;
    S.aiStatusLoading = true;
    show();
    try {
      S.aiStatus = await api('/ai/status');
    } catch (err) {
      S.aiStatus = { enabled: false };
      S.talkError = err.message;
    } finally {
      S.aiStatusLoading = false;
      show();
    }
  };

  const fetchServerData = async () => {
    try {
      if (role === 'student') {
        const res = await api('/english/progress');
        S.serverProgress = res;
        if (res.gradeLevel) S.previewGrade = res.gradeLevel;
        saveLocalProgress(mergeStudentProgress(loadLocalProgress(), res));
      } else if (role === 'parent') {
        const [enRes, labRes] = await Promise.all([api('/english/progress'), api('/lab/progress')]);
        S.parentChildren = enRes.children || [];
        S.parentLabChildren = labRes.children || [];
        const firstGrade = S.parentChildren.map(c => c.gradeLevel || gradeFromClassName(c.className)).find(Boolean);
        if (firstGrade) S.previewGrade = firstGrade;
      } else if (role === 'teacher' || role === 'principal') {
        const qs = S.classFilter ? `?classId=${encodeURIComponent(S.classFilter)}` : '';
        const [enRes, labRes] = await Promise.all([api(`/english/progress${qs}`), api(`/lab/progress${qs}`)]);
        S.teacherRows = enRes.students || [];
        S.labRows = labRes.students || [];
      }
    } catch {
      /* yerel mod ya da geçici bağlantı hatasında mevcut durumu koru */
    }
  };

  const resetQuestionState = () => {
    S.picked = null;
    S.checked = false;
    S.ok = false;
    S.heard = '';
    S.speakAttempts = 0;
    S.speakAnalysis = null;
    S.speakPassed = false;
    S.motto = '';
    S.animCard = true;
    S.animCheck = false;
  };

  const finishAnswer = ok => {
    const q = S.qs[S.i];
    S.checked = true;
    S.ok = ok;
    S.animCheck = true;
    if (ok) {
      S.combo += 1;
      if (q.isRetry) S.retryRecovered += 1;
      else S.firstCorrect += 1;
      playTone(S.combo >= 3 ? 'combo' : 'ok');
    } else {
      S.combo = 0;
      S.wrongCount += 1;
      S.motto = pickMotivation('wrong', S.wrongCount);
      if (q.type !== 'speak' && (q.retryCount || 0) < 2) {
        S.retryQueue.push(retryQuestion(q));
      }
      playTone('bad');
    }
    show();
  };

  const startLesson = (id, gradeHint) => {
    const found = findAnyUnitById(id);
    if (!found) return;
    const langMeta = found.lang || getLanguage('en');
    S.unit = found.unit;
    S.unitLang = langMeta.code;
    S.unitGrade = found.grade ? (Number(gradeHint) || found.grade) : null;
    S.qs = buildLesson(S.unit, langMeta);
    S.retryQueue = [];
    S.phase = 'main';
    S.i = 0;
    S.initialTotal = S.qs.length;
    S.firstCorrect = 0;
    S.retryRecovered = 0;
    S.combo = 0;
    S.wrongCount = 0;
    S.view = 'lesson';
    resetQuestionState();
    show();
  };

  const completeLesson = async () => {
    const p = mergeStudentProgress(loadLocalProgress(), S.serverProgress);
    const activeLang = getLanguage(S.unitLang || S.lang);
    const total = Math.max(1, S.initialTotal);
    const correctCount = Math.min(total, S.firstCorrect + S.retryRecovered);
    const accuracy = Math.round((S.firstCorrect / total) * 100);
    const gain = S.firstCorrect * 10 + S.retryRecovered * 5 + (accuracy >= 80 ? 5 : 0);
    const unitLabel = activeLang.code === 'en' ? S.unit.title : `${activeLang.name}: ${S.unit.title}`;
    const info = p.units[S.unit.id] || { done: 0, best: 0 };
    p.units[S.unit.id] = { done: info.done + 1, best: Math.max(info.best || 0, accuracy), title: unitLabel, grade: S.unitGrade };
    p.xp += gain; bumpStreak(p); saveLocalProgress(p);
    S.view = 'done';
    playTone('done');
    paint(doneHtml(gain, accuracy));
    if (role === 'student') {
      try {
        const saved = await api('/english/progress', {
          method: 'POST',
          body: { unitId: S.unit.id, unitTitle: unitLabel, gradeLevel: S.unitGrade || S.previewGrade, correct: correctCount, total },
        });
        if (!saved.mock) {
          S.serverProgress = saved;
          saveLocalProgress(mergeStudentProgress(loadLocalProgress(), saved));
        }
      } catch {
        toast('İlerleme bu cihaza kaydedildi; sunucu bağlantısı sağlanınca eşitlenir.', 'warn');
      }
    }
  };

  const next = async () => {
    if (S.i + 1 < S.qs.length) {
      S.i += 1;
      resetQuestionState();
      show();
      return;
    }
    if (S.retryQueue.length > 0) {
      S.view = 'retry-intro';
      show();
      return;
    }
    await completeLesson();
  };

  const startRetryRound = () => {
    S.qs = S.retryQueue.splice(0);
    S.phase = 'retry';
    S.i = 0;
    S.view = 'lesson';
    resetQuestionState();
    show();
  };

  const startMic = () => {
    const q = S.qs[S.i];
    const activeLang = getLanguage(S.unitLang || S.lang);
    if (!SR || S.listening || S.checked) return;
    stopAudio();
    const rec = new SR();
    rec.lang = activeLang.bcp || 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    S.rec = rec; S.listening = true;
    rec.onresult = e => {
      const alts = [...e.results[0]].map(a => a.transcript);
      const analysis = analyzeSpeech(q.text, alts);
      S.heard = alts[0] || '';
      S.speakAttempts += 1;
      S.speakAnalysis = analysis;
      S.listening = false;
      if (analysis.score >= 0.7) {
        S.speakPassed = true;
        finishAnswer(true);
      } else {
        S.speakPassed = false;
        playTone('bad');
        show();
      }
    };
    rec.onerror = e => {
      S.listening = false;
      toast(e.error === 'not-allowed' ? 'Mikrofon izni verilmedi. Tarayıcı ayarlarından izin ver.' : 'Sesi duyamadım, tekrar dene.', 'error');
      show();
    };
    rec.onend = () => { if (S.listening) { S.listening = false; show(); } };
    try { rec.start(); show(); } catch { S.listening = false; show(); }
  };

  // ---------- Sesli AI Konuşma Akışı (Gerçek Zamanlı Gemini Live API + HTTP Yedek) ----------
  let startTalkListen;

  const downsampleFloatTo16kPcmBase64 = (float32, srcRate) => {
    let outLen = float32.length;
    if (srcRate > 16000) outLen = Math.max(1, Math.floor((float32.length * 16000) / srcRate));
    const int16 = new Int16Array(outLen);
    const ratio = srcRate / 16000;
    for (let k = 0; k < outLen; k += 1) {
      const sample = srcRate === 16000 ? float32[k] : float32[Math.min(float32.length - 1, Math.floor(k * ratio))];
      const clamped = Math.max(-1, Math.min(1, sample));
      int16[k] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
    }
    const bytes = new Uint8Array(int16.buffer);
    let bin = '';
    for (let k = 0; k < bytes.length; k += 8192) {
      bin += String.fromCharCode(...bytes.subarray(k, k + 8192));
    }
    return btoa(bin);
  };

  const scheduleLivePcmChunk = base64 => {
    const ctx = S.liveOutCtx;
    if (!ctx || !base64 || S.liveState !== 'connected') return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let k = 0; k < bin.length; k += 1) bytes[k] = bin.charCodeAt(k);
    const samples = Math.floor(bytes.length / 2);
    if (!samples) return;
    const pcm16 = new Int16Array(bytes.buffer, 0, samples);
    const float32 = new Float32Array(samples);
    for (let k = 0; k < samples; k += 1) float32[k] = pcm16[k] / 32768;

    const buffer = ctx.createBuffer(1, samples, 24000);
    buffer.getChannelData(0).set(float32);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);

    const now = ctx.currentTime;
    if (S.liveNextTime < now) S.liveNextTime = now + 0.025;
    const startAt = S.liveNextTime;
    S.liveNextTime += buffer.duration;
    S.liveScheduled.add(src);

    if (S.talkPhase !== 'speaking') {
      S.talkPhase = 'speaking';
      updateLiveDom();
    }

    src.onended = () => {
      S.liveScheduled.delete(src);
      if (S.liveScheduled.size === 0 && S.liveTurnDone && S.liveState === 'connected') {
        S.talkPhase = S.talkMuted ? 'idle' : 'listening';
        updateLiveDom();
      }
    };
    src.start(startAt);
  };

  const syncLiveFeedDom = () => {
    if (!root.el?.isConnected) return;
    const wrap = root.el.querySelector('.talk-transcript-wrap');
    if (!wrap && S.talkTurns.length) {
      show();
      return;
    }
    const feed = root.el.querySelector('.talk-feed');
    if (!feed) return;
    const activeLang = getLanguage(S.lang);
    feed.innerHTML = S.talkTurns.slice(-8).map(t => `<article class="talk-msg ${t.role}">
      <span class="talk-who">${t.role === 'assistant' ? `${activeLang.flag} AI Partner` : 'Sen'}</span>
      <p class="talk-text"${activeLang.rtl && t.role === 'assistant' ? ' dir="rtl"' : ''}>${esc(t.text)}</p>
      ${t.tr ? `<small class="talk-tr">${esc(t.tr)}</small>` : ''}
    </article>`).join('');
    feed.scrollTop = feed.scrollHeight;
  };

  const updateLiveDom = () => {
    if (!root.el?.isConnected) return;
    const orb = root.el.querySelector('.talk-orb');
    if (orb) {
      orb.className = `talk-orb state-${S.talkPhase} ${S.liveState === 'connected' ? 'is-live' : ''}`;
    }
    const statusEl = root.el.querySelector('.talk-status');
    const subEl = root.el.querySelector('.talk-sub');
    const activeLang = getLanguage(S.lang);
    if (statusEl) {
      statusEl.textContent = S.liveState === 'connecting'
        ? 'Canlı ses bağlantısı kuruluyor…'
        : S.talkPhase === 'speaking'
          ? `${activeLang.name} partnerin konuşuyor…`
          : S.talkPhase === 'listening'
            ? (S.talkMuted ? 'Mikrofon susturuldu' : 'Anlık dinliyorum… Konuşabilirsin')
            : S.talkActive
              ? 'Konuşmaya hazır'
              : `${activeLang.name} anlık sesli görüşmeye hazır`;
    }
    if (subEl) {
      subEl.textContent = S.talkPhase === 'speaking'
        ? 'Konuşmaya başladığında partnerin sözü otomatik kesilir ve seni dinler'
        : S.talkPhase === 'listening'
          ? (S.talkInterim ? `"${S.talkInterim}"` : 'Doğal hızda konuş — cümlen bittiğinde anında sesli yanıt verir')
          : 'Mikrofonu açıp konuşmaya devam edebilirsin';
    }
  };

  const appendLiveTranscript = (kind, chunk) => {
    const piece = String(chunk || '');
    if (!piece) return;
    if (kind === 'input') {
      S.liveOutIdx = -1;
      if (S.liveInIdx < 0 || S.talkTurns[S.liveInIdx]?.role !== 'user') {
        S.talkTurns = [...S.talkTurns, { role: 'user', text: piece.trimStart() }];
        S.liveInIdx = S.talkTurns.length - 1;
      } else {
        const cur = S.talkTurns[S.liveInIdx].text;
        S.talkTurns[S.liveInIdx].text = `${cur}${piece}`;
      }
      S.talkInterim = S.talkTurns[S.liveInIdx].text.trim();
      updateLiveDom();
    } else {
      S.liveInIdx = -1;
      S.talkInterim = '';
      if (S.liveOutIdx < 0 || S.talkTurns[S.liveOutIdx]?.role !== 'assistant') {
        S.talkTurns = [...S.talkTurns, { role: 'assistant', text: piece.trimStart() }];
        S.liveOutIdx = S.talkTurns.length - 1;
      } else {
        const cur = S.talkTurns[S.liveOutIdx].text;
        S.talkTurns[S.liveOutIdx].text = `${cur}${piece}`;
      }
    }
    syncLiveFeedDom();
  };

  const startLiveSession = async () => {
    if (S.liveState === 'connecting') return;
    stopAudio();
    const activeLang = getLanguage(S.lang);
    S.talkActive = true;
    S.talkMuted = false;
    S.talkError = '';
    S.talkInterim = '';
    S.talkRetryPayload = null;
    S.talkPhase = 'thinking';
    S.liveState = 'connecting';
    S.liveTurnDone = false;
    show();

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx || !navigator.mediaDevices?.getUserMedia || typeof WebSocket === 'undefined') {
      S.liveState = 'off';
      await sendTalkTurn({ startGreeting: true });
      return;
    }

    let micStream;
    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch {
      S.liveState = 'off';
      S.talkPhase = 'idle';
      S.talkError = 'Mikrofon izni verilmedi. Tarayıcı ayarlarından mikrofon izni verip tekrar deneyin.';
      show();
      return;
    }

    if (!S.talkActive) {
      micStream.getTracks().forEach(t => t.stop());
      return;
    }

    try {
      S.liveOutCtx = new AudioCtx({ sampleRate: 24000 });
    } catch {
      S.liveOutCtx = new AudioCtx();
    }
    if (S.liveOutCtx.state === 'suspended') S.liveOutCtx.resume().catch(() => {});

    try {
      S.liveInCtx = new AudioCtx({ sampleRate: 16000 });
    } catch {
      S.liveInCtx = new AudioCtx();
    }
    if (S.liveInCtx.state === 'suspended') S.liveInCtx.resume().catch(() => {});

    S.liveStream = micStream;
    const params = new URLSearchParams({
      langCode: activeLang.code,
      langName: activeLang.name,
      langNative: activeLang.native,
      langBcp: activeLang.bcp,
      level: S.talkLevel,
      scenario: S.talkScenario,
      voice: S.talkVoice,
      greet: '1',
    });

    const ws = new WebSocket(wsUrl(`/ai/language-live?${params.toString()}`));
    S.liveWs = ws;
    let openedOnce = false;

    const startMicPump = () => {
      if (!S.liveInCtx || !S.liveStream || S.liveProcessor) return;
      const source = S.liveInCtx.createMediaStreamSource(S.liveStream);
      const processor = S.liveInCtx.createScriptProcessor(2048, 1, 1);
      const zeroGain = S.liveInCtx.createGain();
      zeroGain.gain.value = 0;
      source.connect(processor);
      processor.connect(zeroGain);
      zeroGain.connect(S.liveInCtx.destination);
      S.liveSource = source;
      S.liveProcessor = processor;
      S.liveGain = zeroGain;

      processor.onaudioprocess = ev => {
        if (S.liveState !== 'connected' || S.talkMuted || ws.readyState !== WebSocket.OPEN) return;
        const input = ev.inputBuffer.getChannelData(0);
        let sum = 0;
        for (let k = 0; k < input.length; k += 8) sum += Math.abs(input[k]);
        const lvl = Math.min(1, (sum / (input.length / 8)) * 5);
        const orb = root.el?.querySelector('.talk-orb');
        if (orb) orb.style.setProperty('--mic-lvl', lvl.toFixed(2));
        const base64 = downsampleFloatTo16kPcmBase64(input, S.liveInCtx.sampleRate);
        try { ws.send(JSON.stringify({ type: 'audio', data: base64 })); } catch { /* kapalı */ }
      };
    };

    ws.onopen = () => {
      /* ready mesajı Gemini Live oturumu açılınca gelir */
    };

    ws.onmessage = ev => {
      if (S.liveWs !== ws) return;
      let msg;
      try { msg = JSON.parse(ev.data); } catch { return; }
      if (msg.type === 'ready') {
        openedOnce = true;
        S.liveState = 'connected';
        S.talkError = '';
        S.talkPhase = 'listening';
        startMicPump();
        show();
      } else if (msg.type === 'audio' && msg.data) {
        S.liveTurnDone = false;
        scheduleLivePcmChunk(msg.data);
      } else if (msg.type === 'inputTranscript' && msg.text) {
        appendLiveTranscript('input', msg.text);
      } else if (msg.type === 'outputTranscript' && msg.text) {
        appendLiveTranscript('output', msg.text);
      } else if (msg.type === 'interrupted') {
        clearLivePlayback();
        S.liveOutIdx = -1;
        S.liveTurnDone = false;
        S.talkPhase = S.talkMuted ? 'idle' : 'listening';
        updateLiveDom();
      } else if (msg.type === 'turnComplete') {
        S.liveTurnDone = true;
        S.liveInIdx = -1;
        S.liveOutIdx = -1;
        if (S.liveScheduled.size === 0) {
          S.talkPhase = S.talkMuted ? 'idle' : 'listening';
          updateLiveDom();
        }
      } else if (msg.type === 'error') {
        S.talkError = msg.message || 'Canlı ses bağlantısında hata oluştu.';
        stopLiveSession();
        S.talkActive = true;
        S.talkPhase = 'idle';
        show();
      }
    };

    ws.onerror = () => {
      if (S.liveWs !== ws) return;
      if (!openedOnce) {
        S.talkError = 'Canlı ses bağlantısı kurulamadı. Sunucu bağlantısını kontrol edip tekrar deneyin.';
        stopLiveSession();
        S.talkActive = true;
        S.talkPhase = 'idle';
        show();
      }
    };

    ws.onclose = () => {
      if (S.liveWs !== ws) return;
      const hadError = Boolean(S.talkError);
      stopLiveSession();
      if (S.talkActive) {
        S.talkPhase = 'idle';
        if (!hadError && !openedOnce) {
          S.talkError = 'Canlı ses oturumu başlatılamadı. Lütfen tekrar deneyin.';
        }
        show();
      }
    };
  };

  const playTalkResponse = (turn, activeLang) => {
    stopTalkMedia();
    try { speechSynthesis?.cancel(); } catch { /* yok say */ }
    if (!S.talkActive) return;
    S.talkPhase = 'speaking';
    show();

    const finishSpeaking = () => {
      if (!S.talkActive) return;
      S.talkPhase = 'idle';
      show();
      if (S.talkAutoLoop && S.tab === 'talk' && S.liveState === 'off') {
        setTimeout(() => {
          if (S.talkActive && S.talkPhase === 'idle' && S.tab === 'talk') {
            startTalkListen();
          }
        }, 320);
      }
    };

    if (turn.audioBase64) {
      try {
        const bin = atob(turn.audioBase64);
        const bytes = new Uint8Array(bin.length);
        for (let k = 0; k < bin.length; k += 1) bytes[k] = bin.charCodeAt(k);
        const blob = new Blob([bytes], { type: turn.audioMime || 'audio/wav' });
        const url = URL.createObjectURL(blob);
        const audio = new Audio(url);
        S.talkAudio = audio;
        S.talkAudioUrl = url;
        audio.onended = () => {
          stopTalkMedia();
          finishSpeaking();
        };
        audio.onerror = () => {
          stopTalkMedia();
          say(turn.reply, 0.95, activeLang.bcp, finishSpeaking);
        };
        audio.play().catch(() => {
          stopTalkMedia();
          say(turn.reply, 0.95, activeLang.bcp, finishSpeaking);
        });
        return;
      } catch {
        /* tarayıcı TTS yedeğine düş */
      }
    }
    say(turn.reply, 0.95, activeLang.bcp, finishSpeaking);
  };

  const sendTalkTurn = async ({ message = '', audioBase64 = '', audioMime = '', startGreeting = false, isRetry = false } = {}) => {
    if (S.liveWs && S.liveWs.readyState === WebSocket.OPEN && S.liveState === 'connected' && message) {
      clearLivePlayback();
      S.liveInIdx = -1;
      S.liveOutIdx = -1;
      S.talkTurns = [...S.talkTurns, { role: 'user', text: message }];
      S.talkPhase = 'thinking';
      try {
        S.liveWs.send(JSON.stringify({ type: 'text', text: message }));
      } catch {
        S.talkError = 'Canlı bağlantı kesildi.';
      }
      show();
      return;
    }
    if (S.talkPhase === 'thinking') return;
    const activeLang = getLanguage(S.lang);
    stopTalkMedia();
    S.talkError = '';
    S.talkInterim = '';
    S.talkPhase = 'thinking';
    const historyForReq = S.talkTurns.slice(-8).map(t => ({ role: t.role, text: t.text }));
    const lastTurn = S.talkTurns[S.talkTurns.length - 1];
    if (message && !startGreeting && !(isRetry && lastTurn?.role === 'user' && lastTurn?.text === message)) {
      S.talkTurns = [...S.talkTurns, { role: 'user', text: message }];
    }
    show();
    try {
      const res = await api('/ai/language-talk', {
        method: 'POST',
        timeoutMs: 45_000,
        body: {
          langCode: activeLang.code,
          langName: activeLang.name,
          langNative: activeLang.native,
          langBcp: activeLang.bcp,
          level: S.talkLevel,
          scenario: S.talkScenario,
          voice: S.talkVoice,
          message,
          audioBase64,
          audioMime,
          history: historyForReq,
          startGreeting,
        },
      });
      S.talkRetryPayload = null;
      if (res.userTranscript && !message && !startGreeting) {
        S.talkTurns = [...S.talkTurns, { role: 'user', text: res.userTranscript }];
      }
      const turn = {
        role: 'assistant',
        text: res.reply,
        tr: res.translationTr || '',
        coachTip: res.coachTip || '',
        audioBase64: res.audioBase64 || null,
        audioMime: res.audioMime || null,
      };
      S.talkTurns = [...S.talkTurns, turn];
      S.talkSuggestions = Array.isArray(res.suggestions) ? res.suggestions : [];
      playTalkResponse(turn, activeLang);
    } catch (err) {
      S.talkPhase = 'idle';
      S.talkRetryPayload = { message, audioBase64, audioMime, startGreeting };
      S.talkError = err.message || 'Yanıt alınamadı, tekrar dene.';
      show();
    }
  };

  const startMediaRecorderFallback = async () => {
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      S.talkPhase = 'idle';
      S.talkError = 'Bu tarayıcıda mikrofon kaydı desteklenmiyor. Aşağıdan yazarak devam edebilirsin.';
      show();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const rec = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      const chunks = [];
      S.talkMediaStream = stream;
      S.talkMediaRec = rec;
      S.talkPhase = 'listening';
      S.talkInterim = 'Sesin kaydediliyor… bitirince Gönder’e bas';
      rec.ondataavailable = ev => { if (ev.data?.size) chunks.push(ev.data); };
      rec.onstop = () => {
        try { stream.getTracks().forEach(t => t.stop()); } catch { /* yok say */ }
        S.talkMediaStream = null;
        S.talkMediaRec = null;
        if (!S.talkActive || S.talkPhase !== 'listening') return;
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        if (blob.size < 400) {
          S.talkPhase = 'idle';
          show();
          return;
        }
        const reader = new FileReader();
        reader.onload = () => {
          const base64 = String(reader.result || '').split(',')[1] || '';
          if (base64) sendTalkTurn({ audioBase64: base64, audioMime: blob.type || 'audio/webm' });
        };
        reader.readAsDataURL(blob);
      };
      rec.start();
      show();
    } catch {
      S.talkPhase = 'idle';
      S.talkError = 'Mikrofon izni verilmedi. Tarayıcı ayarlarından izin ver.';
      show();
    }
  };

  startTalkListen = () => {
    if (!S.talkActive || S.talkPhase === 'thinking') return;
    const activeLang = getLanguage(S.lang);
    stopTalkMedia();
    try { speechSynthesis?.cancel(); } catch { /* yok say */ }
    S.talkError = '';
    S.talkInterim = '';

    if (SR) {
      let finalText = '';
      const rec = new SR();
      rec.lang = activeLang.bcp || 'en-US';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      S.talkRec = rec;
      S.talkPhase = 'listening';
      rec.onresult = e => {
        let interim = '';
        for (let k = e.resultIndex; k < e.results.length; k += 1) {
          const txt = e.results[k][0]?.transcript || '';
          if (e.results[k].isFinal) finalText += ` ${txt}`;
          else interim += ` ${txt}`;
        }
        S.talkInterim = (finalText + interim).trim();
        const sub = root.el?.querySelector('.talk-sub');
        if (sub && S.talkInterim) sub.textContent = `"${S.talkInterim}"`;
      };
      rec.onerror = e => {
        S.talkRec = null;
        if (e.error === 'language-not-supported' || e.error === 'service-not-allowed') {
          startMediaRecorderFallback();
          return;
        }
        if (e.error === 'aborted') return;
        S.talkPhase = 'idle';
        S.talkError = e.error === 'not-allowed' ? 'Mikrofon izni verilmedi.' : 'Ses duyulamadı, tekrar konuşmayı dene.';
        show();
      };
      rec.onend = () => {
        S.talkRec = null;
        const spoken = (finalText || S.talkInterim || '').trim();
        if (S.talkActive && S.talkPhase === 'listening') {
          if (spoken) {
            sendTalkTurn({ message: spoken });
          } else {
            S.talkPhase = 'idle';
            show();
          }
        }
      };
      try {
        rec.start();
        show();
        return;
      } catch {
        S.talkRec = null;
      }
    }
    startMediaRecorderFallback();
  };

  const stopTalkMicAndSend = () => {
    if (S.talkMediaRec && S.talkMediaRec.state === 'recording') {
      S.talkMediaRec.stop();
      return;
    }
    if (S.talkRec) {
      try { S.talkRec.stop(); } catch { /* yok say */ }
    }
  };

  const startTalkSession = async () => {
    S.talkTurns = [];
    S.talkSuggestions = [];
    S.talkError = '';
    S.talkRetryPayload = null;
    await startLiveSession();
  };

  const endTalkSession = () => {
    S.talkActive = false;
    S.talkPhase = 'idle';
    S.talkInterim = '';
    S.talkMuted = false;
    S.talkRetryPayload = null;
    stopAudio();
    show();
  };

  const onClick = async e => {
    const btn = e.target.closest('[data-en]');
    if (!btn || !root.el?.contains(btn)) return;
    const q = S.qs[S.i];
    const activeLang = getLanguage(S.unitLang || S.lang);
    switch (btn.dataset.en) {
      case 'pick-lang': {
        const nextLang = btn.dataset.lang;
        if (nextLang && LANGUAGES.some(l => l.code === nextLang)) {
          stopAudio();
          S.lang = nextLang;
          S.langCatalogOpen = false;
          S.langSearch = '';
          S.talkActive = false;
          S.talkPhase = 'idle';
          S.talkTurns = [];
          S.talkSuggestions = [];
          S.talkError = '';
          saveLangPref(nextLang);
          show();
        }
        break;
      }
      case 'toggle-catalog':
        S.langCatalogOpen = !S.langCatalogOpen;
        show();
        if (S.langCatalogOpen) root.el?.querySelector('#langSearchInput')?.focus();
        break;
      case 'unit': startLesson(btn.dataset.unit, btn.dataset.grade); break;
      case 'tab':
        stopAudio();
        S.tab = btn.dataset.tab;
        show();
        if (S.tab === 'talk') ensureAiStatus();
        break;
      case 'go-talk':
        stopAudio();
        S.tab = 'talk';
        show();
        ensureAiStatus();
        break;
      case 'talk-consent':
        try {
          await api('/ai/consent', { method: 'POST', body: { version: S.aiStatus?.notice?.version || '2026-10-v2' } });
          S.aiStatus = await api('/ai/status');
          show();
        } catch (err) {
          toast(err.message, 'error');
        }
        break;
      case 'talk-start': startTalkSession(); break;
      case 'talk-retry':
        if (S.talkRetryPayload) sendTalkTurn({ ...S.talkRetryPayload, isRetry: true });
        else startLiveSession();
        break;
      case 'talk-toggle-mute':
        if (S.liveState === 'connected') {
          S.talkMuted = !S.talkMuted;
          if (!S.talkMuted && S.liveScheduled.size > 0) clearLivePlayback();
          S.talkPhase = S.talkMuted ? 'idle' : (S.liveScheduled.size > 0 ? 'speaking' : 'listening');
          show();
        }
        break;
      case 'talk-listen': startTalkListen(); break;
      case 'talk-stop-mic': stopTalkMicAndSend(); break;
      case 'talk-end': endTalkSession(); break;
      case 'talk-orb':
        if (!S.talkActive || S.liveState === 'off') {
          startTalkSession();
        } else if (S.liveState === 'connected') {
          if (S.liveScheduled.size > 0) {
            clearLivePlayback();
            S.talkMuted = false;
            S.talkPhase = 'listening';
          } else {
            S.talkMuted = !S.talkMuted;
            S.talkPhase = S.talkMuted ? 'idle' : 'listening';
          }
          show();
        } else if (S.talkPhase === 'listening') {
          stopTalkMicAndSend();
        } else if (S.talkPhase === 'idle' || S.talkPhase === 'speaking') {
          startTalkListen();
        }
        break;
      case 'talk-replay': {
        const last = [...S.talkTurns].reverse().find(t => t.role === 'assistant');
        if (last) playTalkResponse(last, getLanguage(S.lang));
        break;
      }
      case 'talk-toggle-loop': S.talkAutoLoop = !S.talkAutoLoop; show(); break;
      case 'talk-toggle-voiceonly': S.talkVoiceOnly = !S.talkVoiceOnly; if (S.talkVoiceOnly) S.talkShowText = false; show(); break;
      case 'talk-toggle-text': S.talkShowText = !S.talkShowText; show(); break;
      case 'talk-use-hint': {
        const item = S.talkSuggestions[Number(btn.dataset.i)];
        if (item?.target) sendTalkTurn({ message: item.target });
        break;
      }
      case 'preview-grade': S.lang = 'en'; S.previewGrade = Number(btn.dataset.grade) || 5; S.tab = 'topics'; show(); break;
      case 'opt': if (!S.checked) { S.picked = Number(btn.dataset.i); show(); } break;
      case 'check': if (S.picked !== null) finishAnswer(q.options[S.picked] === q.answer); break;
      case 'say': say(btn.dataset.text, 0.9, activeLang.bcp); break;
      case 'say-slow': say(btn.dataset.text, 0.65, activeLang.bcp); break;
      case 'mic': startMic(); break;
      case 'speak-manual': stopAudio(); S.speakAttempts += 1; S.speakPassed = true; finishAnswer(true); break;
      case 'skip': stopAudio(); S.checked = true; S.ok = false; S.combo = 0; S.animCheck = true; show(); break;
      case 'next': next(); break;
      case 'start-retry': startRetryRound(); break;
      case 'quit': stopAudio(); S.view = 'home'; show(); break;
      case 'again': startLesson(S.unit.id, S.unitGrade); break;
      case 'home': S.view = 'home'; show(); break;
      default:
    }
  };

  const onChange = async e => {
    const el = e.target.closest('[data-en-change]');
    if (!el || !root.el?.contains(el)) return;
    if (el.dataset.enChange === 'gradePick') {
      S.previewGrade = Number(el.value) || 5;
      show();
    } else if (el.dataset.enChange === 'classFilter') {
      S.classFilter = el.value;
      await fetchServerData();
      show();
    } else if (el.dataset.enChange === 'talkScenario') {
      S.talkScenario = el.value;
      if (S.liveWs?.readyState === WebSocket.OPEN) {
        try { S.liveWs.send(JSON.stringify({ type: 'updateConfig', level: S.talkLevel, scenario: S.talkScenario })); } catch { /* yok say */ }
      }
      show();
    } else if (el.dataset.enChange === 'talkLevel') {
      S.talkLevel = el.value;
      if (S.liveWs?.readyState === WebSocket.OPEN) {
        try { S.liveWs.send(JSON.stringify({ type: 'updateConfig', level: S.talkLevel, scenario: S.talkScenario })); } catch { /* yok say */ }
      }
      show();
    } else if (el.dataset.enChange === 'talkVoice') {
      S.talkVoice = el.value;
      if (S.liveState === 'connected') startLiveSession();
      else show();
    }
  };

  const onSubmit = e => {
    const form = e.target.closest('[data-en-form]');
    if (!form || !root.el?.contains(form)) return;
    if (form.dataset.enForm === 'talkType') {
      e.preventDefault();
      const input = form.querySelector('#talkTypeInput');
      const val = String(input?.value || '').trim();
      if (val && S.talkPhase !== 'thinking') {
        input.value = '';
        sendTalkTurn({ message: val });
      }
    }
  };

  const onInput = e => {
    const el = e.target.closest('[data-en-input]');
    if (!el || !root.el?.contains(el)) return;
    if (el.dataset.enInput === 'langSearch') {
      S.langSearch = el.value;
      const grid = root.el.querySelector('#langAllGrid');
      if (grid) {
        const p = mergeStudentProgress(loadLocalProgress(), S.serverProgress);
        grid.innerHTML = allLanguagesGridHtml(p, S.langSearch);
      }
    }
  };

  await fetchServerData();
  if (S.tab === 'talk') await ensureAiStatus();
  const subTitle = role === 'student'
    ? 'En bilinen dillerden tüm dünya dillerine: kelime öğren, yanlışlarını pekiştir ve AI partnerle sesli konuş.'
    : role === 'parent'
      ? 'Çocuğunuzun dil ünite ilerlemesini takip edin veya sesli AI partnerini deneyin.'
      : 'Öğrencilerin dil çalışmalarını takip edin veya sesli AI partnerini deneyin.';
  const html = `<header class="page-head"><div><p class="eyebrow">${esc(ROLE[role])} alanı · Laboratuvarlar</p><h1>Dil Laboratuvarı</h1>
    <p class="subtitle">${esc(subTitle)}</p></div></header><div id="enRoot" class="en-wrap"></div>`;
  return {
    html,
    after() {
      root.el = document.getElementById('enRoot');
      root.el.addEventListener('click', onClick);
      root.el.addEventListener('change', onChange);
      root.el.addEventListener('submit', onSubmit);
      root.el.addEventListener('input', onInput);
      window.addEventListener('hashchange', stopAudio, { once: true });
      show();
    },
  };
}
