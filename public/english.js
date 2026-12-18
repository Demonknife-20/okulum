// İngilizce Laboratuvarı: 1-12. sınıflara göre ayrılmış üniteler, öğrenci çalışma modu,
// öğretmen ve veli ilerleme takibi.
import { api, esc, icon, state, ROLE, paintWidths, toast, todayIso, fmtDate } from './core.js';
import { GRADES, GRADE_META, UNITS_BY_GRADE, gradeFromClassName, unitsForGrade, findUnitById, buildLesson, speakScore } from './english-curriculum.js';

export { GRADES, GRADE_META, UNITS_BY_GRADE, gradeFromClassName, unitsForGrade, findUnitById, buildLesson, speakScore };

const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
const HAS_TTS = typeof window !== 'undefined' && 'speechSynthesis' in window;

// ---------- Yerel yedek ilerleme ----------
const storeKey = () => `okulum.en.${state.me?.id ?? 'x'}`;
function loadLocalProgress() {
  try { return { xp: 0, streak: 0, last: '', units: {}, ...JSON.parse(localStorage.getItem(storeKey()) || '{}') }; } catch { return { xp: 0, streak: 0, last: '', units: {} }; }
}
function saveLocalProgress(p) {
  try { localStorage.setItem(storeKey(), JSON.stringify(p)); } catch { /* depolama kapalı */ }
}
function bumpStreak(p) {
  const today = todayIso();
  if (p.last === today) return;
  const yesterday = new Date(Date.parse(`${today}T12:00:00Z`) - 86400000).toISOString().slice(0, 10);
  p.streak = p.last === yesterday ? p.streak + 1 : 1;
  p.last = today;
}

// ---------- Ses ----------
function say(text, rate = 0.9) {
  if (!HAS_TTS || !text) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = rate;
  const voice = speechSynthesis.getVoices().find(v => /^en[-_]US/i.test(v.lang));
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

// ---------- Görünüm durumu ----------
const S = {
  view: 'home',
  tab: 'progress',
  unit: null,
  unitGrade: null,
  qs: [],
  i: 0,
  correct: 0,
  picked: null,
  checked: false,
  ok: false,
  heard: '',
  listening: false,
  rec: null,
  previewGrade: 5,
  classFilter: '',
  serverProgress: null,
  teacherRows: [],
  labRows: [],
  parentChildren: [],
  parentLabChildren: [],
  loading: false,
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

function unitGridHtml(units, progress, grade) {
  return `<div class="en-units">${units.map(u => {
    const info = progress.units?.[u.id] || {};
    const pctDone = Math.min(100, (info.done || 0) * 25);
    return `<button class="en-unit" type="button" data-en="unit" data-unit="${esc(u.id)}" data-grade="${grade}">
      <span class="en-emoji" aria-hidden="true">${u.emoji}</span>
      <strong>${esc(u.title)}</strong><small>${esc(u.sub)}</small>
      <span class="bar-track" aria-hidden="true"><i data-w="${pctDone}"></i></span>
      <em>${info.done ? `${info.done} ders · en iyi %${info.best || 0}` : 'Başla'}</em>
    </button>`;
  }).join('')}</div>`;
}

function studentHomeHtml(p) {
  const autoGrade = gradeFromClassName(state.me?.className) || S.serverProgress?.gradeLevel || null;
  const activeGrade = autoGrade || S.previewGrade || 5;
  const meta = GRADE_META[activeGrade] || { label: `${activeGrade}. Sınıf`, desc: '' };
  const units = unitsForGrade(activeGrade);
  const done = Object.values(p.units || {}).reduce((n, u) => n + (Number(u.done) || 0), 0);
  const statCards = [['XP', p.xp, 'Toplam puan', 'star'], ['Seri', `${p.streak} gün`, 'Üst üste çalışma', 'bolt'], ['Ders', done, 'Tamamlanan', 'check']]
    .map(([l, v, n, ic]) => `<article class="stat"><div class="stat-top"><span>${l}</span><span class="stat-icon">${icon(ic)}</span></div><strong class="stat-value">${esc(v)}</strong><small>${n}</small></article>`).join('');

  const gradeBanner = autoGrade
    ? `<div class="en-grade-bar">
        <div>
          <span class="badge ok">${esc(state.me?.className || meta.label)}</span>
          <strong>${esc(meta.label)} İngilizce Konuları</strong>
          <small class="muted">${esc(meta.desc)}</small>
        </div>
        <span class="muted small">Sınıfına göre otomatik tanımlandı</span>
      </div>`
    : `<div class="en-grade-bar">
        <div>
          <strong>${esc(meta.label)} İngilizce Konuları</strong>
          <small class="muted">Kayıtlı sınıfında düzey numarası bulunamadı; buradan sınıf seçebilirsin.</small>
        </div>
        <label class="en-grade-pick"><span>Sınıf düzeyi</span>
          <select data-en-change="gradePick">${GRADES.map(g => `<option value="${g}" ${g === activeGrade ? 'selected' : ''}>${esc(GRADE_META[g].label)}</option>`).join('')}</select>
        </label>
      </div>`;

  const note = !HAS_TTS || !SR
    ? `<p class="en-note">${!HAS_TTS ? 'Bu tarayıcı sesli okumayı desteklemiyor. ' : ''}${!SR ? 'Konuşma tanıma bu tarayıcıda yok; en iyi sonuç için Chrome veya Edge kullan.' : ''}</p>` : '';

  return `<div class="stats en-stats">${statCards}</div>${gradeBanner}${note}${unitGridHtml(units, p, activeGrade)}`;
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
    const found = findUnitById(id);
    const label = info.title || found?.unit?.title || id;
    const best = Number(info.best) || 0;
    const done = Number(info.done) || 0;
    const toneCls = best >= 80 ? 'ok' : best >= 50 ? 'warn' : 'neutral';
    return `<span class="badge ${toneCls}" title="${esc(label)}: ${done} ders">${esc(label)} · %${best} (${done})</span>`;
  }).join('')}</div>`;
}

function staffTabsHtml() {
  return `<div class="seg en-tabs" role="tablist" aria-label="İngilizce görünümü">
    <button class="seg-btn ${S.tab === 'progress' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'progress'}" data-en="tab" data-tab="progress">Öğrenci ilerlemesi</button>
    <button class="seg-btn ${S.tab === 'topics' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'topics'}" data-en="tab" data-tab="topics">Sınıf konuları (1–12. Sınıf)</button>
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
    ['Aktif çalışan', activeCount, 'İngilizce dersi tamamlayan', 'bolt'],
    ['Toplam ders', totalLessons, 'Tamamlanan İngilizce dersi', 'check'],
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

  return `${staffTabsHtml()}<div class="stats en-stats">${statCards}</div><section class="panel"><header class="panel-head"><div><h2>Öğrenci İngilizce ve Laboratuvar İlerlemesi</h2><small class="muted">Öğrencilerin tamamladığı dersler, doğruluk oranları ve laboratuvar etkinlikleri</small></div></header>${filterBar}${table}</section>`;
}

function parentProgressHtml() {
  const children = S.parentChildren || [];
  const labByChild = new Map((S.parentLabChildren || []).map(c => [c.id, c]));
  const tabs = `<div class="seg en-tabs" role="tablist" aria-label="Veli İngilizce görünümü">
    <button class="seg-btn ${S.tab === 'progress' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'progress'}" data-en="tab" data-tab="progress">Çocuklarımın ilerlemesi</button>
    <button class="seg-btn ${S.tab === 'topics' ? 'on' : ''}" type="button" role="tab" aria-selected="${S.tab === 'topics'}" data-en="tab" data-tab="topics">Sınıf konuları</button>
  </div>`;

  if (!children.length) {
    return `${tabs}<section class="panel"><div class="empty"><p class="empty-title">Bağlı öğrenci yok</p><p class="muted">Okul müdürünüz hesabınıza çocuğunuzu bağladığında ilerleme burada görünür.</p></div></section>`;
  }

  const cards = children.map(c => {
    const grade = c.gradeLevel || gradeFromClassName(c.className);
    const units = grade ? unitsForGrade(grade) : [];
    const lab = labByChild.get(c.studentId);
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
          <article class="stat"><div class="stat-top"><span>İngilizce</span><span class="stat-icon">${icon('globe')}</span></div><strong class="stat-value">${esc(c.completedLessons || 0)}</strong><small>Tamamlanan ders</small></article>
          <article class="stat"><div class="stat-top"><span>Laboratuvar</span><span class="stat-icon">${icon('chart')}</span></div><strong class="stat-value">${esc(lab?.total || 0)}</strong><small>Toplam etkinlik</small></article>
        </div>
        <div>
          <p class="field-label">Sınıf ünitelerindeki ilerleme ${c.lastActive ? `<span class="muted">· Son çalışma: ${esc(fmtDate(c.lastActive, { time: false }))}</span>` : ''}</p>
          ${unitRows}
        </div>
      </div>
    </section>`;
  }).join('');

  return `${tabs}<div class="stack">${cards}</div>`;
}

function topicBrowserHtml(p) {
  const isStaff = state.me.role === 'teacher' || state.me.role === 'principal';
  const tabs = isStaff ? staffTabsHtml() : `<div class="seg en-tabs" role="tablist" aria-label="Veli İngilizce görünümü">
    <button class="seg-btn" type="button" role="tab" aria-selected="false" data-en="tab" data-tab="progress">Çocuklarımın ilerlemesi</button>
    <button class="seg-btn on" type="button" role="tab" aria-selected="true" data-en="tab" data-tab="topics">Sınıf konuları</button>
  </div>`;
  const grade = S.previewGrade || 5;
  const meta = GRADE_META[grade] || { label: `${grade}. Sınıf`, desc: '' };
  const units = unitsForGrade(grade);
  return `${tabs}
    <div class="en-grade-bar">
      <div>
        <strong>${esc(meta.label)} Konuları</strong>
        <small class="muted">${esc(meta.desc)}</small>
      </div>
      <label class="en-grade-pick"><span>Sınıf seç</span>
        <select data-en-change="gradePick">${GRADES.map(g => `<option value="${g}" ${g === grade ? 'selected' : ''}>${esc(GRADE_META[g].label)}</option>`).join('')}</select>
      </label>
    </div>
    ${unitGridHtml(units, p, grade)}`;
}

function questionHtml(q) {
  const opts = q.options ? `<div class="en-opts">${q.options.map((o, i) => {
    const cls = ['en-opt', S.picked === i ? 'picked' : '', S.checked && o === q.answer ? 'right' : '', S.checked && S.picked === i && !S.ok ? 'wrong' : ''].join(' ');
    return `<button class="${cls}" type="button" data-en="opt" data-i="${i}" ${S.checked ? 'disabled' : ''}>${esc(o)}</button>`;
  }).join('')}</div>` : '';
  const speaker = (text, label = 'Dinle') => `<button class="btn ghost sm" type="button" data-en="say" data-text="${esc(text)}">${icon('bell')}<span>${label}</span></button>`;
  if (q.type === 'fill') {
    const chosen = S.picked !== null ? q.options[S.picked] : '';
    const sentence = esc(q.text).replace('___', `<span class="en-blank ${chosen ? 'filled' : ''}">${esc(chosen) || '&nbsp;'}</span>`);
    return `<p class="en-ask">Boşluğu doldur</p><p class="en-sentence">${sentence}</p><p class="en-tr">${esc(q.tr)}</p>${speaker(q.full)}${opts}`;
  }
  if (q.type === 'choice') return `<p class="en-ask">${esc(q.ask)}</p><p class="en-word">${esc(q.prompt)}</p>${q.say ? speaker(q.say) : ''}${opts}`;
  if (q.type === 'listen') return `<p class="en-ask">Duyduğun kelimeyi seç</p><button class="en-bigspeak" type="button" data-en="say" data-text="${esc(q.say)}" aria-label="Dinle">${icon('bell')}</button>${opts}`;
  const canMic = Boolean(SR);
  return `<p class="en-ask">Cümleyi yüksek sesle söyle</p><p class="en-sentence">${esc(q.text)}</p><p class="en-tr">${esc(q.tr)}</p>${speaker(q.text, 'Örnek dinle')}
    ${canMic ? `<button class="en-mic ${S.listening ? 'on' : ''}" type="button" data-en="mic" ${S.checked ? 'disabled' : ''} aria-label="Konuşmaya başla">${icon('chat')}<span>${S.listening ? 'Dinliyorum…' : 'Konuşmak için bas'}</span></button>` : '<p class="en-note">Bu tarayıcı konuşma tanımayı desteklemiyor. Cümleyi kendin söyleyip "Söyledim" düğmesine bas.</p>'}
    ${S.heard ? `<p class="en-heard">Duyduğum: <b>${esc(S.heard)}</b></p>` : ''}`;
}

function lessonHtml() {
  const q = S.qs[S.i];
  const total = S.qs.length;
  const pctDone = Math.round((S.i / total) * 100);
  const canCheck = q.type !== 'speak' && S.picked !== null && !S.checked;
  let footer;
  if (S.checked) {
    const answer = q.type === 'speak' ? q.text : q.answer;
    footer = `<div class="en-feedback ${S.ok ? 'ok' : 'bad'}" role="status"><strong>${S.ok ? 'Doğru! 🎉' : (q.type === 'speak' ? 'Tekrar dene, yaklaştın' : 'Doğrusu:')}</strong>${S.ok && q.type !== 'speak' ? '' : `<span>${esc(answer)}</span>`}</div>
      <button class="btn primary en-main" type="button" data-en="next">${S.i + 1 === total ? 'Bitir' : 'Devam'}</button>`;
  } else if (q.type === 'speak') {
    footer = `<button class="btn ghost en-main" type="button" data-en="skip">${SR ? 'Şimdi söyleyemem' : 'Söyledim'}</button>`;
  } else {
    footer = `<button class="btn primary en-main" type="button" data-en="check" ${canCheck ? '' : 'disabled'}>Kontrol et</button>`;
  }
  return `<div class="en-lesson">
    <div class="en-top"><button class="btn ghost sm" type="button" data-en="quit" aria-label="Dersten çık">${icon('close')}</button>
      <div class="bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pctDone}"><i data-w="${pctDone}"></i></div>
      <span class="en-count">${S.i + 1}/${total}</span></div>
    <div class="en-card">${questionHtml(q)}</div>
    <div class="en-foot">${footer}</div></div>`;
}

function doneHtml(gain, accuracy) {
  const isStudent = state.me?.role === 'student';
  return `<div class="en-done"><div class="en-trophy" aria-hidden="true">🏆</div><h2>Ders tamamlandı!</h2>
    <p>${S.correct} / ${S.qs.length} doğru · %${accuracy} başarı</p><p class="en-xp">+${gain} XP</p>
    ${isStudent ? '<p class="muted small">İlerlemen kaydedildi; öğretmenin ve velin görebilir.</p>' : ''}
    <div class="head-actions"><button class="btn ghost" type="button" data-en="again">Tekrar çalış</button><button class="btn primary" type="button" data-en="home">Ünitelere dön</button></div></div>`;
}

export async function pageEnglish(params = {}) {
  const root = { el: null };
  const stopAudio = () => { try { speechSynthesis?.cancel(); S.rec?.abort(); } catch { /* yok say */ } S.listening = false; };
  const role = state.me?.role;
  S.view = 'home';
  S.tab = role === 'student' ? 'topics' : 'progress';
  S.classFilter = params?.classId || '';

  const defaultGradeForRole = () => {
    if (role === 'student') return gradeFromClassName(state.me?.className) || 5;
    if (role === 'teacher' && state.teaching?.length) return gradeFromClassName(state.teaching[0].className) || 5;
    if (role === 'principal' && state.classes?.length) return gradeFromClassName(state.classes[0].name) || 5;
    return 5;
  };
  S.previewGrade = defaultGradeForRole();

  const paint = html => {
    if (!root.el?.isConnected) return;
    root.el.innerHTML = html;
    paintWidths(root.el);
  };

  const show = () => {
    const p = mergeStudentProgress(loadLocalProgress(), S.serverProgress);
    if (S.view === 'lesson') {
      paint(lessonHtml());
      const q = S.qs[S.i];
      if (q.type === 'listen' && !S.checked && S.picked === null) setTimeout(() => say(q.say), 250);
      return;
    }
    if (role === 'student') {
      paint(studentHomeHtml(p));
    } else if (role === 'parent') {
      paint(S.tab === 'topics' ? topicBrowserHtml(p) : parentProgressHtml());
    } else {
      paint(S.tab === 'topics' ? topicBrowserHtml(p) : staffProgressHtml());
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

  const finishAnswer = ok => { S.checked = true; S.ok = ok; if (ok) S.correct += 1; show(); };
  const startLesson = (id, gradeHint) => {
    const found = findUnitById(id);
    if (!found) return;
    S.unit = found.unit;
    S.unitGrade = Number(gradeHint) || found.grade;
    S.qs = buildLesson(S.unit); S.i = 0; S.correct = 0; S.picked = null; S.checked = false; S.heard = ''; S.view = 'lesson';
    show();
  };
  const next = async () => {
    if (S.i + 1 < S.qs.length) { S.i += 1; S.picked = null; S.checked = false; S.ok = false; S.heard = ''; show(); return; }
    const p = mergeStudentProgress(loadLocalProgress(), S.serverProgress);
    const accuracy = Math.round((S.correct / S.qs.length) * 100);
    const gain = S.correct * 10 + (accuracy >= 80 ? 5 : 0);
    const info = p.units[S.unit.id] || { done: 0, best: 0 };
    p.units[S.unit.id] = { done: info.done + 1, best: Math.max(info.best || 0, accuracy), title: S.unit.title, grade: S.unitGrade };
    p.xp += gain; bumpStreak(p); saveLocalProgress(p);
    paint(doneHtml(gain, accuracy));
    if (role === 'student') {
      try {
        const saved = await api('/english/progress', {
          method: 'POST',
          body: { unitId: S.unit.id, unitTitle: S.unit.title, gradeLevel: S.unitGrade, correct: S.correct, total: S.qs.length },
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
  const startMic = () => {
    const q = S.qs[S.i];
    if (!SR || S.listening || S.checked) return;
    stopAudio();
    const rec = new SR();
    rec.lang = 'en-US'; rec.interimResults = false; rec.maxAlternatives = 3;
    S.rec = rec; S.listening = true; S.heard = '';
    rec.onresult = e => {
      const alts = [...e.results[0]].map(a => a.transcript);
      S.heard = alts[0] || '';
      S.listening = false;
      finishAnswer(speakScore(q.text, alts) >= 0.7);
    };
    rec.onerror = e => {
      S.listening = false;
      toast(e.error === 'not-allowed' ? 'Mikrofon izni verilmedi. Tarayıcı ayarlarından izin ver.' : 'Sesi duyamadım, tekrar dene.', 'error');
      show();
    };
    rec.onend = () => { if (S.listening) { S.listening = false; show(); } };
    try { rec.start(); show(); } catch { S.listening = false; show(); }
  };

  const onClick = e => {
    const btn = e.target.closest('[data-en]');
    if (!btn || !root.el?.contains(btn)) return;
    const q = S.qs[S.i];
    switch (btn.dataset.en) {
      case 'unit': startLesson(btn.dataset.unit, btn.dataset.grade); break;
      case 'tab': S.tab = btn.dataset.tab; show(); break;
      case 'preview-grade': S.previewGrade = Number(btn.dataset.grade) || 5; S.tab = 'topics'; show(); break;
      case 'opt': if (!S.checked) { S.picked = Number(btn.dataset.i); show(); } break;
      case 'check': if (S.picked !== null) finishAnswer(q.options[S.picked] === q.answer); break;
      case 'say': say(btn.dataset.text); break;
      case 'mic': startMic(); break;
      case 'skip': stopAudio(); S.checked = true; S.ok = false; S.heard = ''; show(); break;
      case 'next': next(); break;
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
    }
  };

  await fetchServerData();
  const subTitle = role === 'student'
    ? 'Sınıf düzeyine göre üniteler: boşluk doldur, dinle ve yüksek sesle konuş.'
    : role === 'parent'
      ? 'Çocuğunuzun İngilizce ünite ilerlemesini ve laboratuvar çalışmalarını takip edin.'
      : 'Öğrencilerin sınıf düzeyindeki İngilizce ve laboratuvar ilerlemesini takip edin.';
  const html = `<header class="page-head"><div><p class="eyebrow">${esc(ROLE[role])} alanı · Laboratuvarlar</p><h1>İngilizce Laboratuvarı</h1>
    <p class="subtitle">${esc(subTitle)}</p></div></header><div id="enRoot" class="en-wrap"></div>`;
  return {
    html,
    after() {
      root.el = document.getElementById('enRoot');
      root.el.addEventListener('click', onClick);
      root.el.addEventListener('change', onChange);
      window.addEventListener('hashchange', stopAudio, { once: true });
      show();
    },
  };
}
