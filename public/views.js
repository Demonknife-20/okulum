import { pageEnglish } from './english.js';
import { renderMarkdown } from './markdown.js';
import { enablePush, disablePush, isSubscribed } from './push.js';
import { mountGraph } from './graph.js';
import { projectile, trajectory, titrationPH, equivalenceVolume, titrationSeries, ohm, equivalentResistance, pendulum, thinLens, uniformlyAccelerated, kineticEnergy, potentialEnergy, waveSpeed, punnettSquare, dnaReplication, enzymeKinetics, photosynthesis, cellCycle, heartRate, springOscillator, springSeries, normalizeSortStep } from './labs.js';
import { ELEMENTS, bestReaction, parseFormulaComp, atomComp, iconFor, molarMass, moles, molarity, dilutionVolume, strongAcidPH, strongBasePH, elementCategory, elementDetails, indicatorColor, idealGas, percentYield } from './chem.js';
import { parseBase, toBase, truthTable, bubbleSortSteps, mergeSortSteps, quickSortSteps, textToBinary, binaryToText, hexToRgb, rgbToHex, binaryAdd } from './computing.js';
import { runPython, highlightPython, pyHint } from './pyterm.js';
import { fxEnabled, setFx } from './fx.js';
import { microscopeField } from './biology.js';
import { guideProgress } from './chem-guide.js';
import { inclinedSeries, freeFall, freeFallSeries, collision1D, pendulum as pendulumPhys, pendulumSeries, pushedBlockSeries, SURFACES } from './physics.js';
import { evaluatePolynomial, polynomialRoots, quadraticRoots, quadraticSteps, solveLinearSystem, triangleFromSides, describeNumbers, percentChange, compoundGrowth, primeFactors, gcdLcm, combinatorics } from './math-tools.js';
import { helpHtml } from './help.js';
import { initChem3d, CHEM3D_MATERIALS } from './chem3d.js';
import { tabSwitch } from './motion.js';
import { state, api, apiUrl, $, $$, esc, ROLE, icon, fmtDate, todayIso, pct, initials, tone, readFile, toast, openModal, closeModal, confirmDialog, refreshMe, refresh, val, setBusy, setQuery, parseHash, paintWidths, refreshBadges } from './core.js';

export const ACTIONS = {}, FORMS = {}, CHANGES = {}, INPUTS = {};

let timers = [];
export function stopTimers() { timers.forEach(clearInterval); timers = []; clearQuizTimer(); }
const every = (fn, ms) => { const id = setInterval(fn, ms); timers.push(id); return id; };

// ---------- Ortak parçalar ----------
const head = (title, subtitle = '', actions = '') => `
  <header class="page-head">
    <div>
      <p class="eyebrow">${esc(ROLE[state.me.role])} alanı</p>
      <h1>${esc(title)}</h1>
      ${subtitle ? `<p class="subtitle">${esc(subtitle)}</p>` : ''}
    </div>
    ${actions ? `<div class="head-actions">${actions}</div>` : ''}
  </header>`;
const stat = (label, value, note, ic, kind = '', href = '') => `
  <${href ? `a href="${href}"` : 'article'} class="stat ${kind}${href ? ' stat-link' : ''}">
    <div class="stat-top"><span>${esc(label)}</span><span class="stat-icon">${icon(ic)}</span></div>
    <strong class="stat-value">${esc(value)}</strong>
    <small>${esc(note)}</small>
  </${href ? 'a' : 'article'}>`;
const panel = (title, meta, body) => `
  <section class="panel">
    <header class="panel-head"><h2>${esc(title)}</h2>${meta ? `<span class="muted">${esc(meta)}</span>` : ''}</header>
    ${body}
  </section>`;
const empty = (title, text, action = '') => `<div class="empty"><p class="empty-title">${esc(title)}</p><p>${esc(text)}</p>${action}</div>`;
const badge = (text, kind = 'neutral') => `<span class="badge ${kind}">${esc(text)}</span>`;
// Sayfa yüklenemediğinde gösterilen "Yeniden dene" düğmesi (v85)
ACTIONS['retry-page'] = () => location.reload();
const meter = (present, total) => {
  const v = pct(present, total);
  if (v === null) return '<span class="muted">Kayıt yok</span>';
  return `<span class="meter"><span class="bar"><i data-w="${v}"></i></span><b>%${v}</b></span>`;
};
const quick = items => `<div class="quick">${items.map(([href, label, ic]) => `<a class="quick-link" href="${href}">${icon(ic)}<span>${esc(label)}</span></a>`).join('')}</div>`;
const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
};
const firstName = name => String(name || '').split(' ')[0];
const isPast = iso => Boolean(iso) && new Date(iso) < new Date();
const uniqueBy = (list, key) => [...new Map(list.map(item => [item[key], item])).values()];
const pager = (total, page, size, action) => {
  const safeTotal = Math.max(0, Number(total) || 0);
  const safeSize = Math.max(1, Number(size) || 20);
  const pages = Math.max(1, Math.ceil(safeTotal / safeSize));
  if (pages <= 1) return '';
  return `<nav class="pager" aria-label="Sayfa gezinmesi">
    <button class="btn ghost sm" type="button" data-action="${action}" data-page="${page - 1}" ${page <= 1 ? 'disabled' : ''}>← Önceki</button>
    <span class="muted">Sayfa ${page} / ${pages} · ${safeTotal} kayıt</span>
    <button class="btn ghost sm" type="button" data-action="${action}" data-page="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sonraki →</button>
  </nav>`;
};
const alertList = (alerts, role) => {
  if (!alerts.length) return empty('Uyarı yok', role === 'student' ? 'Devamın eşiklerin üzerinde görünüyor.' : 'Eşiklerin altında devam kaydı yok.');
  return `<ul class="list">${alerts.slice(0, 8).map(a => `
    <li class="list-row">
      <div class="list-main"><strong>${esc(a.studentName)}</strong><small>${esc(a.className)} · ${esc(a.subjectName)}${role !== 'student' && a.studentNo ? ` · ${esc(a.studentNo)}` : ''}</small></div>
      ${a.reason === 'streak' ? badge(`${a.streak} ders üst üste yok`, 'danger') : badge(`%${a.rate} devam (${a.total} ders)`, 'warn')}
    </li>`).join('')}</ul>${alerts.length > 8 ? `<p class="muted small pad">+${alerts.length - 8} uyarı daha</p>` : ''}`;
};
const kindLabel = kind => (kind === 'paper' ? 'Kağıt' : 'Online');

function assignmentStatus(a) {
  if (a.kind === 'paper') return badge('Kağıt ödev');
  if (a.mySubmission) return a.mySubmission.grade ? badge(`Not: ${a.mySubmission.grade}`, 'ok') : badge('Teslim edildi', 'ok');
  if (isPast(a.dueAt)) return badge('Süresi geçti', 'danger');
  if (a.dueSoon) return badge('Yakında teslim', 'warn');
  return badge('Bekliyor', 'warn');
}

function assignmentList(items, mode) {
  if (!items.length) {
    return empty('Henüz ödev yok', mode === 'student' ? 'Öğretmenin ödev verdiğinde burada görünecek.' : 'Ödev oluşturduğunda burada listelenir.');
  }
  return `<ul class="list">${items.map(a => `
    <li class="list-row">
      <div class="list-main">
        <strong>${esc(a.title)}</strong>
        <small>${esc(a.className)} · ${esc(a.subjectName)}${a.dueAt ? ` · Son teslim ${esc(fmtDate(a.dueAt))}` : ''}</small>
      </div>
      ${mode === 'student' ? assignmentStatus(a) : badge(`${a.submissionCount}/${a.studentCount} teslim`)}
    </li>`).join('')}</ul>`;
}

function gradeList(items) {
  if (!items.length) return empty('Henüz not yok', 'Öğretmenin ödevini değerlendirdiğinde notun burada görünür.');
  return `<ul class="list">${items.map(g => `
    <li class="list-row">
      <div class="list-main"><strong>${esc(g.title)}</strong><small>${esc(g.subjectName)}${g.feedback ? ` · ${esc(g.feedback)}` : ''}</small></div>
      ${badge(g.grade, 'ok')}
    </li>`).join('')}</ul>`;
}

// ---------- Genel bakış ----------
// Müdür için başlangıç listesi: hepsi tamamlanınca gizlenir.
function setupChecklist(s) {
  const steps = [
    ['Sınıf tanımlandı', s.classes > 0, 'school'],
    ['Ders tanımlandı', s.subjects > 0, 'school'],
    ['Öğretmen hesabı açıldı', s.teachers > 0, 'people'],
    ['Öğrenci hesabı açıldı', s.students > 0, 'people'],
    ['İlk ödev veya yoklama girildi', s.assignments > 0 || s.attTotal > 0, 'people'],
  ];
  if (steps.every(([, done]) => done)) return '';
  const doneCount = steps.filter(([, done]) => done).length;
  return panel('Başlangıç listesi', `${doneCount} / ${steps.length} tamamlandı`, `<div class="pad"><div class="bar-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(doneCount / steps.length * 100)}"><i data-w="${Math.round(doneCount / steps.length * 100)}"></i></div></div><ul class="checklist">${steps.map(([label, done, page]) => `
      <li class="${done ? 'done' : ''}">
        <span class="check-mark" aria-hidden="true">${done ? '✓' : ''}</span>
        <a href="#/${page}">${esc(label)}</a>
      </li>`).join('')}</ul>`);
}

async function pageOverview() {
  const [data, alertData] = await Promise.all([api('/overview'), api('/alerts')]);
  const me = state.me;
  const subtitle = state.school ? `${state.school.name} · ${state.school.year}` : '';
  const alertsPanel = panel('Devamsızlık uyarıları', `${alertData.alerts.length} uyarı · son 90 gün`, alertList(alertData.alerts, data.role));

  if (data.role === 'principal') {
    const s = data.stats, rate = pct(s.attPresent, s.attTotal);
    return { html: `
      ${head(`${greeting()}, ${firstName(me.name)}`, subtitle, `<button class="btn primary" type="button" data-action="new-user">${icon('plus')}<span>Yeni hesap</span></button>`)}
      <div class="stats">
        ${stat('Öğretmen', s.teachers, 'Kadrodaki öğretmen', 'users', '', '#/people')}
        ${stat('Öğrenci', s.students, 'Kayıtlı öğrenci', 'users', '', '#/people')}
        ${stat('Sınıf', s.classes, `${s.subjects} ders tanımlı`, 'grid', '', '#/school')}
        ${stat('Notlanacak', s.ungraded, 'Değerlendirme bekleyen teslim', 'file', s.ungraded ? 'attention' : '', '#/assignments')}
        ${stat('Devam · 30 gün', rate === null ? '—' : `%${rate}`, rate === null ? 'Henüz yoklama yok' : `${s.attPresent} / ${s.attTotal} kayıt`, 'check', '', '#/attendance')}
      </div>
      ${setupChecklist(s)}
      <div class="two-col">
        ${panel('Son ödevler', `${data.recent.length} kayıt`, assignmentList(data.recent, 'staff'))}
        ${alertsPanel}
      </div>
      ${panel('Hızlı erişim', '', quick([['#/people', 'Kişiler', 'users'], ['#/school', 'Okul ve sınıflar', 'school'], ['#/analiz', 'Analiz', 'chart'], ['#/qbank', 'Soru Bankası', 'quiz'], ['#/messages', 'Mesajlar', 'chat'], ['#/audit', 'Denetim kaydı', 'file']]))}` };
  }

  if (data.role === 'teacher') {
    const s = data.stats, rate = pct(s.attPresent, s.attTotal);
    const classes = data.classes.length
      ? `<ul class="list">${data.classes.map(c => `
          <li class="list-row">
            <div class="list-main"><strong>${esc(c.name)}</strong><small>${esc(c.subjects.join(' · '))}</small></div>
            <a class="btn ghost sm" href="#/attendance?classId=${esc(c.id)}">Yoklama</a>
          </li>`).join('')}</ul>`
      : empty('Sınıf ataman yok', 'Müdür sana sınıf ve ders atadığında burada görünecek.');
    return { html: `
      ${head(`${greeting()}, ${firstName(me.name)}`, subtitle, `
        <a class="btn ghost" href="#/attendance">${icon('check')}<span>Yoklama al</span></a>
        <button class="btn primary" type="button" data-action="new-assignment" ${state.teaching.length ? '' : 'disabled'}>${icon('plus')}<span>Ödev oluştur</span></button>`)}
      <div class="stats">
        ${stat('Sınıf', s.classes, 'Verdiğin dersler', 'grid', '', '#/classes')}
        ${stat('Ödev', s.assignments, 'Sana ait ödevler', 'file', '', '#/assignments')}
        ${stat('Notlanacak', s.ungraded, 'Teslim bekleyen', 'file', s.ungraded ? 'attention' : '', '#/assignments')}
        ${stat('Devam · 30 gün', rate === null ? '—' : `%${rate}`, rate === null ? 'Henüz yoklama yok' : `${s.attPresent} / ${s.attTotal} kayıt`, 'check', '', '#/attendance')}
      </div>
      <div class="two-col">
        ${panel('Yaklaşan teslimler', '', assignmentList(data.upcoming, 'staff'))}
        ${panel('Sınıflarım', '', classes)}
      </div>
      ${alertsPanel}
      ${panel('Hızlı erişim', '', quick([['#/classes', 'Sınıflarım', 'grid'], ['#/sinavlar', 'Sınavlar', 'quiz'], ['#/canli', 'Canlı yarışma', 'bolt'], ['#/dil', 'Dil Laboratuvarı', 'globe'], ['#/kimya3d', 'Kimya 3D', 'cube'], ['#/panolar', 'Panolar', 'board']]))}` };
  }

  const s = data.stats, rate = pct(s.attPresent, s.attTotal);
  return { html: `
    ${head(`${greeting()}, ${firstName(me.name)}`, data.className ? `${data.className} sınıfı` : 'Henüz bir sınıfa atanmadın', `
      <a class="btn ghost" href="#/assignments">${icon('file')}<span>Ödevlerim</span></a>
      <a class="btn primary" href="#/dil">${icon('globe')}<span>Dil Laboratuvarı</span></a>`)}
    <div class="stats">
      ${stat('Sınıf', data.className || '—', 'Kayıtlı sınıfın', 'grid')}
      ${stat('Bekleyen ödev', s.pending, 'Teslim etmen gereken', 'file', s.pending ? 'attention' : '', '#/assignments')}
      ${stat('Devam · 30 gün', rate === null ? '—' : `%${rate}`, rate === null ? 'Henüz yoklama yok' : `${s.attPresent} / ${s.attTotal} ders`, 'check', '', '#/attendance')}
    </div>
    <div class="two-col">
      ${panel('Yaklaşan ödevler', '', assignmentList(data.upcoming, 'student'))}
      ${panel('Son notlar', '', gradeList(data.grades))}
    </div>
    ${alertsPanel}
    ${panel('Çalışma ve laboratuvarlar', '', quick([['#/sinavlar', 'Sınavlarım', 'quiz'], ['#/dil', 'Dil ve AI Stüdyo', 'globe'], ['#/kimya3d', 'Kimya 3D', 'cube'], ['#/geogebra', 'Matematik Lab', 'chart'], ['#/notlar', 'Notlarım', 'chart'], ['#/asistan', 'Asistan', 'spark']]))}` };
}

// ---------- Sınıflarım (öğretmen) ----------
async function pageClasses() {
  const ids = [...new Set(state.teaching.map(t => t.classId))];
  if (!ids.length) {
    return { html: `${head('Sınıflarım', 'Sana atanmış sınıflar ve dersler.')}${panel('Sınıflar', '', empty('Sınıf ataman yok', 'Müdür sana sınıf ve ders atadığında burada görünecek.'))}` };
  }
  const rosters = await Promise.all(ids.map(id => api(`/classes/${id}/students`).then(r => [id, r.students])));
  const cards = ids.map(id => {
    const rows = state.teaching.filter(t => t.classId === id);
    const students = rosters.find(([key]) => key === id)[1];
    const subjects = [...new Set(rows.map(r => r.subjectName))].join(' · ');
    return `
      <section class="panel">
        <header class="panel-head">
          <div><h2>${esc(rows[0].className)}</h2><small class="muted">${esc(subjects)} · ${students.length} öğrenci</small></div>
          <div class="head-actions">
            <a class="btn ghost sm" href="#/dil?classId=${esc(id)}">Dil ilerlemesi</a>
            <a class="btn ghost sm" href="#/attendance?classId=${esc(id)}">Yoklama al</a>
          </div>
        </header>
        ${students.length ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Okul no</th><th>Ad soyad</th><th>Devam</th></tr></thead>
            <tbody>${students.map(s => `<tr><td>${esc(s.studentNo)}</td><td><strong>${esc(s.name)}</strong></td><td>${meter(s.present, s.total)}</td></tr>`).join('')}</tbody>
          </table></div>` : empty('Öğrenci yok', 'Müdür bu sınıfa öğrenci eklediğinde burada görünür.')}
      </section>`;
  }).join('');
  return { html: `${head('Sınıflarım', 'Sınıflarındaki öğrencilerin devam durumu.')}<div class="class-grid">${cards}</div>` };
}

// ---------- Ödevler ----------
function assignmentCards(items) {
  if (!items.length) return empty('Henüz ödev yok', 'Öğretmenin ödev verdiğinde burada görünecek. Sınava girmek için Menü → Sınavlarım.');
  return `<div class="cards">${items.map(a => {
    const sub = a.mySubmission;
    const open = !isPast(a.dueAt);
    return `
      <article class="card-item">
        <header class="card-head">
          <div><h3>${esc(a.title)}</h3><small class="muted">${esc(a.subjectName)} · ${a.dueAt ? `Son teslim ${esc(fmtDate(a.dueAt))}` : 'Son teslim tarihi yok'}</small></div>
          ${assignmentStatus(a)}
        </header>
        ${a.instructions ? `<p class="instructions">${esc(a.instructions)}</p>` : ''}
        ${sub?.feedback ? `<p class="feedback"><strong>Öğretmen notu:</strong> ${esc(sub.feedback)}</p>` : ''}
        ${a.quizId ? `<p class="instructions quiz-attach">Bu ödevin mini sınavı var${a.quizSubmitted ? ' (tamamlandı)' : ''}: <a class="link" href="#/sinav?id=${esc(a.quizId)}">${esc(a.quizTitle || 'Sınava git')}</a> (${a.quizQuestionCount} soru)</p>` : ''}
        <footer class="card-actions">
          ${a.hasFile ? `<a class="btn ghost sm" href="${apiUrl(`/files/assignment/${esc(a.id)}`)}">${icon('download')}<span>Ödev dosyası</span></a>` : ''}
          ${sub ? `<a class="btn ghost sm" href="${apiUrl(`/files/submission/${esc(sub.id)}`)}">${icon('download')}<span>Teslimim</span></a>` : ''}
          ${a.kind === 'online' && open ? `<button class="btn primary sm" type="button" data-action="submit" data-id="${esc(a.id)}">${sub ? 'Yeniden gönder' : 'Teslim et'}</button>` : ''}
        </footer>
      </article>`;
  }).join('')}</div>`;
}

let assignmentIndex = new Map();

async function pageAssignments(params) {
  const role = state.me.role;
  const page = Math.max(1, Number(params.page) || 1);
  const classId = params.classId || '';
  const search = params.q || '';
  const query = new URLSearchParams({ page, size: 20, ...(classId ? { classId } : {}), ...(search ? { q: search } : {}) });
  const { assignments, total, size } = await api(`/assignments?${query}`);
  assignmentIndex = new Map(assignments.map(a => [a.id, a]));
  if (role === 'student') {
    return { html: `${head('Ödevlerim', 'Derslerin için verilen ödevler ve teslimlerin.')}${assignmentCards(assignments)}${pager(total, page, size, 'page-assign')}` };
  }
  const canCreate = role === 'teacher' && state.teaching.length > 0;
  const classOptions = role === 'teacher'
    ? uniqueBy(state.teaching.map(t => ({ id: t.classId, name: t.className })), 'id')
    : state.classes;
  const rows = assignments.map(a => `
    <tr>
      <td><strong>${esc(a.title)}</strong>${a.instructions ? `<small class="cell-note">${esc(a.instructions.slice(0, 100))}</small>` : ''}${a.quizId ? `<small class="cell-note">Sınav: ${esc(a.quizTitle)} (${a.quizQuestionCount} soru)</small>` : ''}</td>
      <td>${esc(a.className)}<small class="cell-note">${esc(a.subjectName)}</small></td>
      <td>${esc(fmtDate(a.dueAt))}</td>
      <td>${badge(kindLabel(a.kind), a.kind === 'online' ? 'ok' : 'neutral')}</td>
      <td>${a.kind === 'online'
        ? `${a.submissionCount} / ${a.studentCount}${a.ungradedCount ? ` ${badge(`${a.ungradedCount} notsuz`, 'warn')}` : ''}`
        : '<span class="muted">—</span>'}</td>
      <td class="row-actions">
        ${a.kind === 'online' ? `<button class="btn ghost sm" type="button" data-action="open-submissions" data-id="${esc(a.id)}">Teslimler</button>` : ''}
        ${a.hasFile ? `<a class="btn ghost sm" href="${apiUrl(`/files/assignment/${esc(a.id)}`)}">${icon('download')}<span>Dosya</span></a>` : ''}
        ${canCreate ? `<button class="icon-btn sm" type="button" data-action="edit-assignment" data-id="${esc(a.id)}" aria-label="Ödevi düzenle">✎</button>
          <button class="icon-btn sm" type="button" data-action="delete-assignment" data-id="${esc(a.id)}" aria-label="Ödevi sil">${icon('trash')}</button>` : ''}
      </td>
    </tr>`).join('');
  const table = assignments.length
    ? `<div class="table-wrap"><table class="table">
        <thead><tr><th>Ödev</th><th>Sınıf · Ders</th><th>Son teslim</th><th>Tür</th><th>Teslim</th><th><span class="sr-only">İşlemler</span></th></tr></thead>
        <tbody id="assignRows">${rows}</tbody></table></div>${pager(total, page, size, 'page-assign')}`
    : empty('Bu filtrede ödev yok', canCreate ? 'Yeni bir ödev oluşturarak başla.' : 'Öğretmenler ödev oluşturduğunda burada listelenir.');
  return { html: `
    ${head('Ödevler', role === 'principal' ? 'Okuldaki tüm ödevler (salt okunur).' : 'Oluşturduğun ödevleri ve teslimleri takip et.',
      canCreate ? `<button class="btn primary" type="button" data-action="new-assignment">${icon('plus')}<span>Ödev oluştur</span></button>` : '')}
    <section class="panel">
      <div class="toolbar">
        <label class="inline-field"><span>Sınıf</span>
          <select data-change="filterAssignments"><option value="all">Tüm sınıflar</option>${classOptions.map(c => `<option value="${esc(c.id)}" ${c.id === classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
        </label>
        <form class="search-form" data-form="assign-search" role="search">
          <input type="search" name="q" value="${esc(search)}" placeholder="Ödev başlığında ara…" maxlength="80" aria-label="Ödev ara">
          <button class="btn ghost sm" type="submit">Ara</button>
        </form>
        <span class="muted">${total} ödev</span>
      </div>
      ${table}
    </section>` };
}

FORMS['assign-search'] = async form => setQuery('assignments', { ...parseHash().params, q: val(form, 'q').trim(), page: 1 });

CHANGES.filterAssignments = el => setQuery('assignments', { classId: el.value === 'all' ? '' : el.value, page: 1 });
ACTIONS['page-assign'] = el => setQuery('assignments', { ...parseHash().params, page: el.dataset.page });

const toLocalInput = iso => {
  if (!iso) return '';
  const d = new Date(iso), pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

ACTIONS['edit-assignment'] = el => {
  const a = assignmentIndex.get(el.dataset.id);
  if (!a) return;
  openModal('Ödevi düzenle', `<form class="stack" data-form="edit-assignment" data-id="${esc(a.id)}">
    <label class="field"><span>Ödev başlığı</span><input name="title" required maxlength="160" value="${esc(a.title)}"></label>
    <label class="field"><span>Son teslim</span><input name="dueAt" type="datetime-local" value="${esc(toLocalInput(a.dueAt))}"></label>
    <label class="field"><span>Yönerge</span><textarea name="instructions" rows="3" maxlength="2000">${esc(a.instructions)}</textarea></label>
    <label class="field"><span>Sınavı ödeve bağla</span>
      <select name="quizId" disabled><option value="">Yükleniyor…</option></select>
      <small>Yalnızca bu sınıf ve dersin yayınlanmış sınavları listelenir.</small></label>
    <p class="muted small">Dosyayı değiştirmek için ödevi silip yeniden oluşturman gerekir.</p>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kaydet</button></div>
  </form>`);
  const form = document.querySelector('#modalBody form');
  fillAssignmentQuizSelect(form.querySelector('[name=quizId]'), a.classId, a.subjectId, a.quizId || '');
};

FORMS['edit-assignment'] = async form => {
  const due = val(form, 'dueAt');
  await api(`/assignments/${form.dataset.id}`, { method: 'PATCH', body: {
    title: val(form, 'title'), instructions: val(form, 'instructions'), dueAt: due ? new Date(due).toISOString() : null,
    quizId: val(form, 'quizId') || null,
  } });
  closeModal();
  toast('Ödev güncellendi');
  refresh();
};

function assignmentForm() {
  return `<form class="stack" data-form="assignment">
    <label class="field"><span>Ödev başlığı</span><input name="title" required maxlength="160" placeholder="Örn. Kesirler çalışma kâğıdı"></label>
    <label class="field"><span>Sınıf ve ders</span>
      <select name="pair" data-change="assignPair" required>${state.teaching.map(t => `<option value="${esc(t.classId)}|${esc(t.subjectId)}">${esc(t.className)} · ${esc(t.subjectName)}</option>`).join('')}</select>
    </label>
    <div class="grid-2">
      <label class="field"><span>Tür</span>
        <select name="kind"><option value="online">Online teslim (öğrenci dosya yükler)</option><option value="paper">Kağıt / sınıf içi</option></select>
      </label>
      <label class="field"><span>Son teslim</span><input name="dueAt" type="datetime-local"></label>
    </div>
    <label class="field"><span>Yönerge</span><textarea name="instructions" rows="3" maxlength="2000" placeholder="Örn. Ders kitabı sayfa 42, 1–10 arası sorular"></textarea></label>
    <label class="field"><span>Sınavı ödeve bağla (isteğe bağlı)</span>
      <select name="quizId" disabled><option value="">Yükleniyor…</option></select>
      <small>Yalnızca seçilen sınıf ve dersin yayınlanmış sınavları listelenir. Öğrenci ödev kartından sınava girer.</small>
    </label>
    <label class="field"><span>Ödev dosyası (isteğe bağlı)</span>
      <input name="file" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"><small>PDF, Word veya görsel · en fazla 5 MB</small>
    </label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Ödevi yayınla</button></div>
  </form>`;
}

// Ödeve bağlanabilecek yayınlanmış sınavları seçme kutusuna doldurur (v84)
async function fillAssignmentQuizSelect(select, classId, subjectId, selectedId = '') {
  if (!select) return;
  select.disabled = true;
  select.innerHTML = '<option value="">Yükleniyor…</option>';
  try {
    const { quizzes } = await api('/quizzes');
    const options = quizzes.filter(z => z.published && z.classId === classId && z.subjectId === subjectId);
    select.innerHTML = `<option value="">Bağlı sınav yok</option>${options.map(z => `<option value="${esc(z.id)}" ${z.id === selectedId ? 'selected' : ''}>${esc(z.title)} · ${z.questionCount} soru</option>`).join('')}`;
    select.disabled = false;
  } catch {
    select.innerHTML = '<option value="">Sınavlar yüklenemedi</option>';
  }
}

CHANGES.assignPair = el => {
  const [classId, subjectId] = el.value.split('|');
  const select = el.closest('form').querySelector('[name=quizId]');
  fillAssignmentQuizSelect(select, classId, subjectId);
};

ACTIONS['new-assignment'] = () => {
  openModal('Yeni ödev', assignmentForm());
  const form = document.querySelector('#modalBody form');
  if (!form) return;
  const [classId, subjectId] = form.querySelector('[name=pair]').value.split('|');
  fillAssignmentQuizSelect(form.querySelector('[name=quizId]'), classId, subjectId);
};

FORMS.assignment = async form => {
  const [classId, subjectId] = val(form, 'pair').split('|');
  const due = val(form, 'dueAt');
  const file = form.querySelector('[name=file]').files[0];
  const body = {
    title: val(form, 'title'), classId, subjectId, kind: val(form, 'kind'),
    instructions: val(form, 'instructions'), dueAt: due ? new Date(due).toISOString() : null,
    quizId: val(form, 'quizId') || null,
  };
  if (file) body.file = await readFile(file);
  await api('/assignments', { method: 'POST', body });
  closeModal();
  toast('Ödev yayınlandı');
  refresh();
};

ACTIONS.submit = el => openModal('Ödevi teslim et', `
  <form class="stack" data-form="submission" data-id="${esc(el.dataset.id)}">
    <label class="field"><span>Ödev dosyan</span>
      <input name="file" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" required><small>PDF, Word veya görsel · en fazla 5 MB</small>
    </label>
    <label class="field"><span>Öğretmenine not (isteğe bağlı)</span><textarea name="note" rows="3" maxlength="500"></textarea></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Dosyayı gönder</button></div>
  </form>`);

FORMS.submission = async form => {
  const file = form.querySelector('[name=file]').files[0];
  if (!file) throw new Error('Bir dosya seç.');
  if (file.size > 5 * 1024 * 1024) throw new Error('Dosya 5 MB sınırını aşıyor.');
  const payload = await readFile(file);
  await api(`/assignments/${form.dataset.id}/submission`, { method: 'POST', body: { file: payload, note: val(form, 'note') } });
  closeModal();
  toast('Ödev öğretmenine gönderildi');
  refresh();
};

ACTIONS['open-submissions'] = async el => {
  const { assignment, submitted, missing } = await api(`/assignments/${el.dataset.id}/submissions`);
  const editable = state.me.role === 'teacher' && assignment.kind === 'online';
  const head = s => `<div class="grade-head">
      <div><strong>${esc(s.studentName)}</strong><small class="muted">${esc(s.studentNo || '')} · ${esc(fmtDate(s.submittedAt))}</small></div>
      <a class="link" href="${apiUrl(`/files/submission/${esc(s.id)}`)}">${icon('download')}<span>${esc(s.fileName)}</span></a>
    </div>${s.note ? `<p class="note">“${esc(s.note)}”</p>` : ''}`;
  const rows = submitted.map(s => editable
    ? `<div class="grade-row" data-sub="${esc(s.id)}">${head(s)}
        <div class="grade-fields">
          <label class="field narrow"><span>Not</span><input name="grade-${esc(s.id)}" data-field="grade" data-orig="${esc(s.grade ?? '')}" maxlength="10" value="${esc(s.grade ?? '')}" placeholder="Örn. 90"></label>
          <label class="field"><span>Geri bildirim</span><input name="feedback-${esc(s.id)}" data-field="feedback" data-orig="${esc(s.feedback ?? '')}" maxlength="1000" value="${esc(s.feedback ?? '')}" placeholder="İsteğe bağlı"></label>
        </div></div>`
    : `<div class="grade-row">${head(s)}<p class="muted small">Not: ${esc(s.grade || 'Verilmedi')}${s.feedback ? ` · ${esc(s.feedback)}` : ''}</p></div>`).join('');
  const table = !submitted.length
    ? empty('Henüz teslim yok', 'Öğrenciler dosyalarını yüklediğinde burada görünür.')
    : editable
      ? `<form class="stack" data-form="bulk-grade" data-id="${esc(assignment.id)}">${rows}
          <div class="form-actions mt"><span class="muted small">Yalnızca değiştirdiğin satırlar kaydedilir.</span>
          <button class="btn primary" type="submit">Tüm notları kaydet</button></div>
          <p class="form-error" data-error role="alert"></p></form>`
      : rows;
  const missingList = missing.length
    ? `<h3 class="sub-title">Teslim etmeyenler (${missing.length})</h3><ul class="chips">${missing.map(m => `<li class="chip warn">${esc(m.studentName)}${m.studentNo ? ` · ${esc(m.studentNo)}` : ''}</li>`).join('')}</ul>`
    : '';
  const info = assignment.kind === 'paper' ? '<p class="notice">Bu ödev kağıt üzerinde; dosya teslimi yoktur.</p>' : '';
  openModal(assignment.title, `
    <p class="muted mb">${esc(kindLabel(assignment.kind))} ödev${assignment.dueAt ? ` · Son teslim ${esc(fmtDate(assignment.dueAt))}` : ''}</p>
    <p class="mb"><a class="btn ghost sm" href="${apiUrl(`/export/grades?assignmentId=${esc(assignment.id)}`)}" download>${icon('download')}<span>Notları CSV olarak indir</span></a></p>
    ${info}${table}${missingList}`, { wide: true });
};

FORMS['bulk-grade'] = async form => {
  const changes = [];
  form.querySelectorAll('[data-sub]').forEach(row => {
    const grade = row.querySelector('[data-field=grade]'), feedback = row.querySelector('[data-field=feedback]');
    const g = grade.value.trim(), f = feedback.value.trim();
    if (g !== grade.dataset.orig.trim() || f !== feedback.dataset.orig.trim()) changes.push({ id: row.dataset.sub, grade: g, feedback: f });
  });
  if (!changes.length) throw new Error('Değiştirilmiş not yok.');
  await api(`/assignments/${form.dataset.id}/grades`, { method: 'PUT', body: { grades: changes } });
  closeModal();
  toast(`${changes.length} not kaydedildi`);
  refresh();
};

ACTIONS['delete-assignment'] = async el => {
  const yes = await confirmDialog('Ödevi sil', 'Ödev, yüklenen dosyalar ve tüm teslimler silinecek. Bu işlem geri alınamaz.');
  if (!yes) return;
  await api(`/assignments/${el.dataset.id}`, { method: 'DELETE' });
  toast('Ödev silindi');
  refresh();
};


// ---------- Yoklama ----------
let att = null;

function attRows() {
  return att.students.map(s => {
    const v = att.values[s.id];
    const control = att.readonly
      ? (v === 'present' ? badge('Geldi', 'ok') : v === 'absent' ? badge('Gelmedi', 'danger') : v === 'excused' ? badge('Mazeretli') : badge('Kaydedilmedi'))
      : `<div class="seg" role="group" aria-label="${esc(s.name)} yoklaması">
          <button type="button" class="seg-btn ${v === 'present' ? 'on' : ''}" data-action="att-set" data-id="${esc(s.id)}" data-value="present" aria-pressed="${v === 'present'}">Geldi</button>
          <button type="button" class="seg-btn absent ${v === 'absent' ? 'on' : ''}" data-action="att-set" data-id="${esc(s.id)}" data-value="absent" aria-pressed="${v === 'absent'}">Gelmedi</button>
          <button type="button" class="seg-btn excused ${v === 'excused' ? 'on' : ''}" data-action="att-set" data-id="${esc(s.id)}" data-value="excused" aria-pressed="${v === 'excused'}">Mazeretli</button>
        </div>`;
    return `<tr><td>${esc(s.studentNo)}</td><td><strong>${esc(s.name)}</strong></td><td>${control}</td><td>${meter(s.present, s.total)}</td></tr>`;
  }).join('') || `<tr><td colspan="4">${empty('Öğrenci yok', 'Müdür bu sınıfa öğrenci eklediğinde yoklama burada görünür.')}</td></tr>`;
}

function paintAttendance() {
  const body = $('#attBody');
  if (!body || !att) return;
  body.innerHTML = attRows();
  const values = Object.values(att.values);
  const present = values.filter(v => v === 'present').length;
  const marked = values.filter(Boolean).length;
  $('#attSummary').innerHTML = `<span><strong>${present}</strong> / ${att.students.length} öğrenci geldi</span>
    <span class="muted">${marked ? `${marked} öğrenci işaretlendi` : 'Henüz işaretleme yapılmadı'}</span>`;
  paintWidths(document);
}

async function pageAttendance(params) {
  if (state.me.role === 'student') return pageMyAttendance();
  const role = state.me.role;
  const classes = role === 'teacher' ? uniqueBy(state.teaching.map(t => ({ id: t.classId, name: t.className })), 'id') : state.classes;
  if (!classes.length) {
    return { html: `${head('Yoklama', 'Sınıf ve derslerine göre yoklama al.')}${panel('Yoklama', '', empty('Sınıf ataman yok', 'Müdür sana sınıf ve ders atadığında yoklama burada açılır.'))}` };
  }
  const classId = classes.some(c => c.id === params.classId) ? params.classId : classes[0].id;
  const subjects = role === 'teacher'
    ? uniqueBy(state.teaching.filter(t => t.classId === classId).map(t => ({ id: t.subjectId, name: t.subjectName })), 'id')
    : state.subjects;
  if (!subjects.length) {
    return { html: `${head('Yoklama')}${panel('Yoklama', '', empty('Ders bulunamadı', 'Bu sınıfta henüz ders tanımlı değil.'))}` };
  }
  const subjectId = subjects.some(s => s.id === params.subjectId) ? params.subjectId : subjects[0].id;
  const date = params.date || todayIso();
  const roster = await api(`/attendance/roster?classId=${classId}&subjectId=${subjectId}&date=${date}`);
  const readonly = role === 'principal';
  att = {
    classId, subjectId, date, readonly, students: roster.students,
    values: Object.fromEntries(roster.students.map(s => [s.id, s.status])),
  };
  return {
    html: `
      ${head('Yoklama', readonly ? 'Sınıf ve ders bazında devam kayıtları (salt okunur).' : 'Dersine girdiğin sınıfın yoklamasını al.',
        readonly ? '' : `<button class="btn primary" type="button" data-action="att-save">${icon('check')}<span>Yoklamayı kaydet</span></button>`)}
      <section class="panel">
        <div class="toolbar">
          <div class="toolbar-group">
            <label class="inline-field"><span>Sınıf</span>
              <select data-change="attClass">${classes.map(c => `<option value="${esc(c.id)}" ${c.id === classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
            <label class="inline-field"><span>Ders</span>
              <select data-change="attSubject">${subjects.map(s => `<option value="${esc(s.id)}" ${s.id === subjectId ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select></label>
            <label class="inline-field"><span>Tarih</span>
              <input type="date" value="${esc(date)}" max="${esc(todayIso())}" data-change="attDate"></label>
          </div>
          <div class="head-actions">
            ${readonly ? '' : '<button class="btn ghost sm" type="button" data-action="att-all">Hepsi geldi</button>'}
            <a class="btn ghost sm" href="${apiUrl(`/export/attendance?classId=${esc(classId)}&subjectId=${esc(subjectId)}`)}" download>${icon('download')}<span>CSV indir</span></a>
          </div>
        </div>
        <div class="att-summary" id="attSummary"></div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Okul no</th><th>Ad soyad</th><th>Yoklama</th><th>Devam (dönem)</th></tr></thead>
          <tbody id="attBody"></tbody>
        </table></div>
      </section>`,
    after: paintAttendance,
  };
}

CHANGES.attClass = el => setQuery('attendance', { classId: el.value });
CHANGES.attSubject = el => setQuery('attendance', { classId: att.classId, subjectId: el.value, date: att.date });
CHANGES.attDate = el => setQuery('attendance', { classId: att.classId, subjectId: att.subjectId, date: el.value || todayIso() });

ACTIONS['att-set'] = el => {
  const { id, value } = el.dataset;
  att.values[id] = att.values[id] === value ? null : value;
  paintAttendance();
};
ACTIONS['att-all'] = () => {
  for (const id of Object.keys(att.values)) att.values[id] = 'present';
  paintAttendance();
};
ACTIONS['att-save'] = async el => {
  setBusy(el, true);
  try {
    await api('/attendance', { method: 'PUT', body: { classId: att.classId, subjectId: att.subjectId, date: att.date, records: att.values } });
    toast('Yoklama kaydedildi');
    refresh();
  } finally {
    setBusy(el, false);
  }
};

async function pageMyAttendance() {
  const { subjects, recent } = await api('/attendance/me');
  const subjectList = subjects.length
    ? `<ul class="list">${subjects.map(s => `
        <li class="list-row"><div class="list-main"><strong>${esc(s.subjectName)}</strong><small>${s.present} / ${s.total} ders</small></div>${meter(s.present, s.total)}</li>`).join('')}</ul>`
    : empty('Henüz yoklama yok', 'Öğretmenin yoklama aldığında devamın burada görünür.');
  const recentList = recent.length
    ? `<ul class="list">${recent.map(r => `
        <li class="list-row"><div class="list-main"><strong>${esc(r.subjectName)}</strong><small>${esc(fmtDate(r.date, { time: false }))}</small></div>${r.present ? badge('Geldi', 'ok') : badge('Gelmedi', 'danger')}</li>`).join('')}</ul>`
    : empty('Kayıt yok', 'Yoklama kayıtların burada tarih sırasıyla listelenecek.');
  return { html: `${head('Devamım', 'Derslerine göre devam durumun ve son yoklama kayıtların.')}
    <div class="two-col">${panel('Derslerine göre', '', subjectList)}${panel('Son kayıtlar', '', recentList)}</div>`, after: () => paintWidths(document) };
}

// ---------- Mesajlar ----------
let conv = { id: null, lastId: null, timer: null };

function bubble(m) {
  const mine = m.senderId === state.me.id;
  const deleted = Boolean(m.deletedAt);
  return `<div class="bubble ${mine ? 'mine' : ''} ${deleted ? 'deleted' : ''}" data-mid="${esc(String(m.id))}">
    ${mine || deleted ? '' : `<span class="who">${esc(m.senderName || 'Silinmiş kullanıcı')}</span>`}
    <p>${deleted ? '<em>Bu mesaj silindi.</em>' : esc(m.body)}</p>
    ${deleted ? '' : `<time>${esc(fmtDate(m.createdAt))}</time>`}
    ${mine && !deleted ? `<button class="bubble-del" type="button" data-action="del-message" data-id="${esc(String(m.id))}" aria-label="Mesajı sil" title="Mesajı sil">${icon('trash')}</button>` : ''}
  </div>`;
}

// Gönderen kendi mesajını geri çağırabilir: içerik sunucuda yer tutucuyla değiştirilir.
ACTIONS['del-message'] = async el => {
  const yes = await confirmDialog('Mesajı sil', 'Mesaj karşı taraftan da kaldırılır ve yerine "Bu mesaj silindi." yazar. Bu işlem geri alınamaz.');
  if (!yes) return;
  await api(`/messages/${el.dataset.id}`, { method: 'DELETE' });
  document.querySelectorAll(`[data-mid="${el.dataset.id}"]`).forEach(b => {
    b.classList.add('deleted');
    b.querySelector('p')?.replaceWith(Object.assign(document.createElement('p'), { innerHTML: '<em>Bu mesaj silindi.</em>' }));
    b.querySelector('time')?.remove();
    b.querySelector('.bubble-del')?.remove();
  });
  toast('Mesaj silindi');
};

const markRead = id => api(`/conversations/${id}/read`, { method: 'POST', body: {} })
  .then(() => refreshBadges()).catch(() => {});

const olderButton = '<div class="older"><button class="btn ghost sm" type="button" data-action="older">Daha eski mesajlar</button></div>';

function drawMessages(list, replace) {
  const box = $('#msgList');
  if (!box) return;
  const near = box.scrollHeight - box.scrollTop - box.clientHeight < 140;
  if (replace) {
    // Geçmişi baştan çizer; son ve ilk kimlikleri de buna göre sıfırlar ki sonraki çekmeler eksik kalmasın.
    conv.lastId = list.length ? String(list.at(-1).id) : null;
    conv.firstId = list.length ? String(list[0].id) : null;
    box.innerHTML = (conv.more ? olderButton : '')
      + (list.length ? list.map(bubble).join('') : '<p class="muted center">Henüz mesaj yok. İlk mesajı sen yaz.</p>');
  } else {
    const fresh = list.filter(m => conv.lastId === null || BigInt(m.id) > BigInt(conv.lastId));
    if (fresh.length) {
      box.querySelector('.center')?.remove();
      box.insertAdjacentHTML('beforeend', fresh.map(bubble).join(''));
      conv.lastId = String(fresh.at(-1).id);
    }
  }
  if (replace || near) box.scrollTop = box.scrollHeight;
}

ACTIONS.older = async el => {
  const id = conv.id, box = $('#msgList');
  if (!conv.firstId || !box) return;
  el.disabled = true;
  try {
    const data = await api(`/conversations/${id}/messages?before=${conv.firstId}`);
    if (conv.id !== id) return;
    if (!data.messages.length) { conv.more = false; box.querySelector('.older')?.remove(); return toast('Daha eski mesaj yok'); }
    const previousHeight = box.scrollHeight;
    conv.firstId = String(data.messages[0].id);
    conv.more = data.more;
    box.querySelector('.older')?.remove();
    box.insertAdjacentHTML('afterbegin', (conv.more ? olderButton : '') + data.messages.map(bubble).join(''));
    box.scrollTop = box.scrollHeight - previousHeight;
  } finally {
    el.disabled = false;
  }
};

async function fetchNewMessages(id) {
  const next = await api(`/conversations/${id}/messages?after=${conv.lastId ?? 0}`);
  if (conv.id === id && next.messages.length) { drawMessages(next.messages, false); markRead(id); }
}

async function openRoom(id) {
  clearInterval(conv.timer);
  conv = { id, lastId: null, timer: null };
  const data = await api(`/conversations/${id}/messages`);
  if (conv.id !== id || !$('#msgList')) return;
  conv.more = data.more;
  $('#roomHead').innerHTML = `<span class="avatar sm">${esc(initials(data.conversation.title))}</span>
    <div><strong>${esc(data.conversation.title)}</strong><small class="muted">${data.conversation.kind === 'class' ? 'Sınıf grubu' : 'Birebir sohbet'}</small></div>`;
  drawMessages(data.messages, true);
  markRead(id);
  // İlk yükleme sürerken gönderilen mesajlar geçmişin dışında kalmasın diye hemen bir kez daha çek.
  await fetchNewMessages(id).catch(() => {});
  conv.timer = every(() => fetchNewMessages(id).catch(() => {}), 4000);
}

async function pageMessages(params) {
  const [{ conversations }, notes] = await Promise.all([api('/conversations'), api('/notifications')]);
  const selectedId = conversations.some(c => c.id === params.c) ? params.c : conversations[0]?.id;
  const list = conversations.length
    ? `<ul class="conv-list">${conversations.map(c => `
        <li><a class="conv ${c.id === selectedId ? 'active' : ''}" href="#/messages?c=${esc(c.id)}">
          <span class="avatar sm">${esc(initials(c.title))}</span>
          <span class="conv-copy"><strong>${esc(c.title)}</strong><small>${esc(c.lastBody || 'Henüz mesaj yok')}</small></span>
          ${notes.byConversation[c.id] && c.id !== selectedId ? `<span class="conv-unread">${notes.byConversation[c.id]}</span>` : ''}
        </a></li>`).join('')}</ul>`
    : empty('Sohbet yok', 'Bir kişi seçip ilk sohbeti başlat.');
  const room = selectedId
    ? `<div class="room-head" id="roomHead"></div>
       <div class="room-body" id="msgList" aria-live="polite"></div>
       <form class="composer" data-form="message" data-conv="${esc(selectedId)}">
         <input name="body" maxlength="2000" placeholder="Mesaj yaz…" autocomplete="off" required aria-label="Mesaj">
         <button class="btn primary" type="submit">${icon('send')}<span>Gönder</span></button>
       </form>`
    : empty('Sohbet seç', 'Soldaki listeden bir sohbet seç ya da yeni bir sohbet başlat.');
  return {
    html: `${head('Mesajlar', 'Yalnızca yetkili olduğun kişi ve sınıf gruplarıyla yazışırsın.',
      `<button class="btn primary" type="button" data-action="new-chat">${icon('plus')}<span>Yeni sohbet</span></button>`)}
      <section class="chat"><div>${list}</div><div class="room">${room}</div></section>`,
    after: () => { if (selectedId) openRoom(selectedId); else conv = { id: null, lastId: null, timer: null }; },
  };
}

FORMS.message = async form => {
  // Mesaj, formun ait olduğu sohbete gider; ekran başka bir sohbete geçtiyse yanlış odaya düşmez.
  const id = form.dataset.conv;
  const input = form.querySelector('[name=body]');
  const text = input.value.trim();
  if (!text || !id) return;
  const { message } = await api(`/conversations/${id}/messages`, { method: 'POST', body: { body: text } });
  input.value = '';
  if (conv.id === id) drawMessages([message], false);
};

ACTIONS['new-chat'] = async () => {
  const { users } = await api('/users');
  const options = users.filter(u => u.id !== state.me.id)
    .map(u => `<option value="${esc(u.id)}">${esc(u.name)} — ${esc(ROLE[u.role])}${u.className ? ` (${esc(u.className)})` : ''}</option>`).join('');
  if (!options) return toast('Mesaj gönderebileceğin kimse yok.', 'error');
  openModal('Yeni sohbet', `<form class="stack" data-form="new-chat">
    <label class="field"><span>Kişi ara</span><input type="search" data-input="chatFilter" placeholder="İsim yazın…" aria-label="Kişi ara"></label>
    <label class="field"><span>Kime yazmak istersin?</span><select name="userId" id="chatSelect" required size="6">${options}</select></label>
    <p class="muted small">Yalnızca yetkili olduğun kişilerle sohbet açabilirsin.</p>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Sohbeti aç</button></div>
  </form>`);
};

INPUTS.chatFilter = el => {
  const term = el.value.trim().toLocaleLowerCase('tr-TR');
  document.querySelectorAll('#chatSelect option').forEach(option => {
    option.hidden = Boolean(term) && !option.textContent.toLocaleLowerCase('tr-TR').includes(term);
  });
};

FORMS['new-chat'] = async form => {
  const { id } = await api('/conversations', { method: 'POST', body: { userId: val(form, 'userId') } });
  closeModal();
  setQuery('messages', { c: id });
};

ACTIONS['chat-with'] = async el => {
  const { id } = await api('/conversations', { method: 'POST', body: { userId: el.dataset.id } });
  setQuery('messages', { c: id });
};

// ---------- Kişiler ----------
let peopleCache = [];

function teachingMatrix(selected = []) {
  if (!state.classes.length || !state.subjects.length) {
    return '<p class="muted small">Önce “Okul” sayfasında sınıf ve ders ekle.</p>';
  }
  const keys = new Set(selected.map(p => `${p.classId}|${p.subjectId}`));
  return `<div class="matrix-wrap"><table class="matrix">
    <thead><tr><th>Sınıf</th>${state.subjects.map(s => `<th>${esc(s.name)}</th>`).join('')}</tr></thead>
    <tbody>${state.classes.map(c => `<tr><th scope="row">${esc(c.name)}</th>${state.subjects.map(s => `
      <td><input type="checkbox" name="pair" value="${esc(c.id)}|${esc(s.id)}" ${keys.has(`${c.id}|${s.id}`) ? 'checked' : ''} aria-label="${esc(c.name)} ${esc(s.name)}"></td>`).join('')}</tr>`).join('')}
    </tbody></table></div>`;
}

const checkedChildren = form => [...form.querySelectorAll('input[name=child]:checked')].map(input => input.value);

const checkedPairs = form => [...form.querySelectorAll('input[name=pair]:checked')].map(input => {
  const [classId, subjectId] = input.value.split('|');
  return { classId, subjectId };
});

function userForm(user = null, students = []) {
  const editing = Boolean(user);
  const role = user?.role || 'teacher';
  const hasClasses = state.classes.length > 0;
  const classOptions = state.classes.map(c => `<option value="${esc(c.id)}" ${user?.classId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
  const studentClassField = hasClasses
    ? `<label class="field"><span>Sınıf</span>
        <select name="classId" data-change="studentClassPick">
          <option value="">Sınıf seçin…</option>
          ${classOptions}
          <option value="__new__">+ Yeni sınıf oluştur…</option>
        </select>
        <small class="muted">Öğrencinin İngilizce konuları sınıfına göre otomatik açılır.</small>
      </label>`
    : `<label class="field" data-new-class><span>Sınıf (ör. 6/A)</span>
        <input name="className" maxlength="20" placeholder="Örn. 6/A">
        <small class="muted">Sınıf otomatik oluşturulur; İngilizce konuları buna göre açılır.</small>
      </label>`;
  return `<form class="stack" data-form="${editing ? 'edit-user' : 'new-user'}" ${editing ? `data-id="${esc(user.id)}" data-role="${esc(role)}"` : ''}>
    <div class="grid-2">
      ${editing
        ? `<label class="field"><span>Rol</span><input value="${esc(ROLE[role])}" disabled></label>`
        : `<label class="field"><span>Rol</span><select name="role" data-change="roleToggle"><option value="teacher">Öğretmen</option><option value="student">Öğrenci</option><option value="parent">Veli</option><option value="principal">Müdür (ek yönetici)</option></select></label>`}
      <label class="field"><span>Ad soyad</span><input name="name" required maxlength="80" value="${esc(user?.name || '')}"></label>
    </div>
    <label class="field"><span>E-posta (şifre sıfırlama için)</span><input name="email" type="email" maxlength="120" autocomplete="off" value="${esc(user?.email || '')}"></label>
    ${editing ? '' : `<div class="grid-2">
      <label class="field"><span>Kullanıcı adı</span><input name="username" required minlength="3" maxlength="32" autocomplete="off"></label>
      <label class="field"><span>İlk şifre</span><input name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password"><small>En az 8 karakter; harf ve rakam.</small></label>
    </div>`}
    <div class="stack" data-for="student" ${role === 'student' ? '' : 'hidden'}>
      <div class="grid-2">
        <label class="field"><span>Okul numarası</span><input name="studentNo" maxlength="20" value="${esc(user?.studentNo || '')}"></label>
        ${studentClassField}
      </div>
      ${hasClasses ? `<label class="field" data-new-class hidden><span>Yeni sınıf adı (ör. 6/A)</span><input name="className" maxlength="20" placeholder="Örn. 6/A"><small class="muted">Yeni sınıf otomatik oluşturulup öğrenciye atanır.</small></label>` : ''}
    </div>
    <div data-for="teacher" ${role === 'teacher' ? '' : 'hidden'}>
      <span class="field-label">Verdiği sınıf ve dersler</span>
      ${teachingMatrix(user?.teaching || [])}
    </div>
    <div data-for="parent" ${role === 'parent' ? '' : 'hidden'}>
      <span class="field-label">Bağlı çocuklar</span>
      <div class="member-list">${students.length
        ? students.map(st => `<label class="member-row"><input type="checkbox" name="child" value="${esc(st.id)}" ${(user?.childIds || []).includes(st.id) ? 'checked' : ''}>
            <span><strong>${esc(st.name)}</strong><small class="muted">${esc(st.className || 'Sınıfsız')} · ${esc(st.studentNo || '')}</small></span></label>`).join('')
        : '<p class="muted small">Önce öğrenci hesabı açın.</p>'}</div>
    </div>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button>
      <button class="btn primary" type="submit">${editing ? 'Kaydet' : 'Hesabı oluştur'}</button></div>
  </form>`;
}

ACTIONS['new-user'] = async () => {
  const { users } = await api('/users?role=student&size=100');
  openModal('Yeni hesap', userForm(null, users));
};
ACTIONS['edit-user'] = async el => {
  const user = peopleCache.find(u => u.id === el.dataset.id);
  if (!user) return;
  const { users } = await api('/users?role=student&size=100');
  openModal('Hesabı düzenle', userForm(user, users));
};
CHANGES.roleToggle = el => $$('[data-for]').forEach(node => { node.hidden = node.dataset.for !== el.value; });
CHANGES.studentClassPick = el => {
  const form = el.closest('form');
  const box = form?.querySelector('[data-new-class]');
  if (!box) return;
  box.hidden = el.value !== '__new__';
  if (!box.hidden) box.querySelector('input[name="className"]')?.focus();
};

function readStudentClass(form) {
  const classId = val(form, 'classId');
  const className = val(form, 'className').trim();
  if (classId && classId !== '__new__') return { classId, createdNew: false };
  if (className) return { classId: null, className, createdNew: true };
  throw new Error('Öğrenci için bir sınıf seçin veya yeni sınıf adı yazın (ör. 6/A).');
}

FORMS['new-user'] = async form => {
  const role = val(form, 'role');
  const body = { role, name: val(form, 'name'), username: val(form, 'username'), password: val(form, 'password'), email: val(form, 'email').trim() };
  let createdNewClass = false;
  if (role === 'student') {
    body.studentNo = val(form, 'studentNo');
    const cls = readStudentClass(form);
    body.classId = cls.classId;
    if (cls.className) body.className = cls.className;
    createdNewClass = cls.createdNew;
  } else if (role === 'parent') {
    body.childIds = checkedChildren(form);
  } else {
    body.teaching = checkedPairs(form);
  }
  const created = await api('/users', { method: 'POST', body });
  closeModal();
  if (created?.guardian?.username) {
    toast(`Öğrenci hesabı oluşturuldu. Veli hesabı: ${created.guardian.username} (şifre öğrencinin şifresiyle aynı)`);
  } else {
    toast('Hesap oluşturuldu');
  }
  if (createdNewClass) await refreshMe();
  else refresh();
};

FORMS['edit-user'] = async form => {
  const body = { name: val(form, 'name'), email: val(form, 'email').trim() };
  let createdNewClass = false;
  if (form.dataset.role === 'student') {
    body.studentNo = val(form, 'studentNo');
    const cls = readStudentClass(form);
    body.classId = cls.classId;
    if (cls.className) body.className = cls.className;
    createdNewClass = cls.createdNew;
  } else if (form.dataset.role === 'parent') {
    body.childIds = checkedChildren(form);
  } else {
    body.teaching = checkedPairs(form);
  }
  await api(`/users/${form.dataset.id}`, { method: 'PATCH', body });
  closeModal();
  toast('Hesap güncellendi');
  if (createdNewClass) await refreshMe();
  else refresh();
};

ACTIONS['reset-password'] = el => openModal('Şifre sıfırla', `
  <form class="stack" data-form="reset-password" data-id="${esc(el.dataset.id)}">
    <p class="muted">Yeni şifreyi belirle. Bu kişinin açık oturumları kapanır.</p>
    <label class="field"><span>Yeni şifre (en az 8)</span><input name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Şifreyi değiştir</button></div>
  </form>`);

FORMS['reset-password'] = async form => {
  await api(`/users/${form.dataset.id}/password`, { method: 'PUT', body: { password: val(form, 'password') } });
  closeModal();
  toast('Şifre güncellendi');
};

ACTIONS['delete-user'] = async el => {
  const yes = await confirmDialog('Hesabı sil', 'Hesap, kişi kaydı ve bu kişinin ödev teslimleri kalıcı olarak silinir. Bu işlem geri alınamaz.');
  if (!yes) return;
  await api(`/users/${el.dataset.id}`, { method: 'DELETE' });
  toast('Hesap silindi');
  refresh();
};

const classInfo = u => {
  if (u.role === 'student') return u.className || 'Sınıfsız';
  if (u.role === 'principal') return 'Okul müdürü';
  if (u.role === 'parent') return `${(u.childIds || []).length} çocuk bağlı`;
  if (u.teaching) return u.teaching.map(t => `${t.className} · ${t.subjectName}`).join(', ') || 'Ders ataması yok';
  return 'Öğretmen';
};

function personRow(u, principal) {
  const isSelf = u.id === state.me.id;
  const actions = [];
  if (!isSelf) actions.push(`<button class="btn ghost sm" type="button" data-action="chat-with" data-id="${esc(u.id)}">Mesaj</button>`);
  if (principal && !isSelf) {
    actions.push(`<button class="icon-btn sm" type="button" data-action="edit-user" data-id="${esc(u.id)}" aria-label="${esc(u.name)} düzenle">✎</button>`);
    actions.push(`<button class="btn ghost sm" type="button" data-action="reset-password" data-id="${esc(u.id)}">Şifre</button>`);
    actions.push(`<button class="icon-btn sm" type="button" data-action="delete-user" data-id="${esc(u.id)}" aria-label="${esc(u.name)} hesabını sil">${icon('trash')}</button>`);
  }
  const roleKind = u.role === 'teacher' ? 'ok' : u.role === 'principal' ? 'brand' : 'neutral';
  return `<tr>
    <td><div class="person"><span class="avatar sm ${tone(u.role)}">${esc(initials(u.name))}</span><div><strong>${esc(u.name)}</strong>${principal ? (u.email ? `<small class="person-mail">${esc(u.email)}</small>` : '<small class="person-mail none">E-posta yok</small>') : ''}${principal && u.username ? `<small class="cell-note">@${esc(u.username)}</small>` : ''}</div></div></td>
    <td>${badge(ROLE[u.role], roleKind)}</td>
    <td>${esc(classInfo(u))}</td>
    <td>${esc(u.studentNo || '—')}</td>
    <td class="row-actions">${actions.join('')}</td>
  </tr>`;
}

const people = { page: 1, size: 25, role: 'all', q: '' };
let searchTimer = null;

async function loadPeople() {
  const principal = state.me.role === 'principal';
  const query = new URLSearchParams({ page: people.page, size: people.size });
  if (people.role !== 'all') query.set('role', people.role);
  if (people.q) query.set('q', people.q);
  const data = await api(`/users?${query}`);
  peopleCache = data.users;
  const body = $('#peopleBody');
  if (!body) return;
  body.innerHTML = data.users.map(u => personRow(u, principal)).join('')
    || `<tr><td colspan="5">${empty('Kişi bulunamadı', 'Filtreyi değiştirmeyi ya da yeni bir hesap eklemeyi dene.')}</td></tr>`;
  $('#peopleCount').textContent = `${data.total} kişi`;
  $('#peoplePager').innerHTML = pager(data.total, data.page, data.size, 'page-people');
}

CHANGES.peopleRole = el => { people.role = el.value; people.page = 1; loadPeople().catch(e => toast(e.message, 'error')); };
INPUTS.peopleSearch = el => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => { people.q = el.value.trim(); people.page = 1; loadPeople().catch(e => toast(e.message, 'error')); }, 300);
};
ACTIONS['page-people'] = el => { people.page = Number(el.dataset.page); loadPeople().catch(e => toast(e.message, 'error')); };

async function pagePeople() {
  const principal = state.me.role === 'principal';
  const mailStatus = principal ? await api('/mail/status').catch(() => null) : null;
  const mailBanner = mailStatus && !mailStatus.configured
    ? '<div class="mail-warn"><strong>E-posta gönderimi kapalı.</strong> Şifre sıfırlama kodları gönderilemiyor. Render ortam değişkenlerinde SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS ve SMTP_FROM tanımlanmalı.</div>'
    : '';
  const actions = principal ? `<button class="btn ghost" type="button" data-action="mail-test">Test e-postası</button>
    <button class="btn ghost" type="button" data-action="deletion-open">Silme talepleri</button>
    <button class="btn ghost" type="button" data-action="import-open">${icon('plus')}<span>CSV ile ekle</span></button><a class="btn ghost" href="${apiUrl('/export/users')}" download>${icon('download')}<span>CSV indir</span></a><button class="btn primary" type="button" data-action="new-user">${icon('plus')}<span>Yeni hesap</span></button>` : '';
  const option = (value, label) => `<option value="${value}" ${people.role === value ? 'selected' : ''}>${label}</option>`;
  return {
    html: `${head('Kişiler', principal ? 'Okul hesaplarını yönet: ekle, düzenle, şifre sıfırla.' : 'Sınıfınla ilgili kişiler ve iletişim.', actions)}${mailBanner}
      <section class="panel">
        <div class="toolbar">
          <div class="toolbar-group">
            <select data-change="peopleRole" aria-label="Rol filtresi">
              ${option('all', 'Tüm roller')}${option('teacher', 'Öğretmen')}${option('student', 'Öğrenci')}${principal ? option('principal', 'Müdür') : ''}
            </select>
            <input type="search" data-input="peopleSearch" value="${esc(people.q)}" placeholder="İsim veya okul numarası ara…" aria-label="Kişi ara">
          </div>
          <span class="muted" id="peopleCount"></span>
        </div>
        <div class="table-wrap"><table class="table">
          <thead><tr><th>Ad soyad</th><th>Rol</th><th>Sınıf / ders</th><th>Okul no</th><th><span class="sr-only">İşlemler</span></th></tr></thead>
          <tbody id="peopleBody"></tbody>
        </table></div>
        <div id="peoplePager"></div>
      </section>`,
    after: () => loadPeople().catch(e => toast(e.message, 'error')),
  };
}

// ---------- Toplu hesap ekleme (CSV) ----------
const IMPORT_TEMPLATE = [
  'ad_soyad;rol;kullanici_adi;parola;okul_no;sinif;ders_atamalari',
  'Örnek Öğrenci;öğrenci;ornek.ogrenci;;1001;6/A;',
  'Örnek Öğretmen;öğretmen;ornek.ogretmen;;;;6/A:Matematik|7/B:Türkçe',
].join('\n');

function downloadText(filename, text) {
  const url = URL.createObjectURL(new Blob(['\uFEFF' + text], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

let importCredentials = [];

ACTIONS['import-open'] = () => openModal('CSV ile toplu hesap ekleme', `
  <div class="stack">
    <p class="muted small">Dosyayı Excel'de hazırlayıp CSV olarak kaydedin. Sütunlar: ad_soyad, rol, kullanici_adi, parola, okul_no, sinif, ders_atamalari. Parolayı boş bırakırsanız güvenli bir parola üretilir ve size bir kez gösterilir. Önce önizleme yapılır; hatalı satır varsa hiçbir hesap eklenmez.</p>
    <div class="grid-2">
      <button class="btn ghost" type="button" data-action="import-template">${icon('download')}<span>Şablonu indir</span></button>
      <label class="btn ghost file-pick">${icon('plus')}<span>CSV dosyası seç</span><input type="file" accept=".csv,text/csv" data-change="importFile" hidden></label>
    </div>
    <label class="field"><span>CSV içeriği</span><textarea id="importText" rows="7" placeholder="ad_soyad;rol;kullanici_adi;parola;okul_no;sinif;ders_atamalari"></textarea></label>
    <div id="importPreview"></div>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions">
      <button class="btn ghost" type="button" data-action="import-preview">Önizle</button>
      <button class="btn primary" type="button" id="importCommit" data-action="import-commit" disabled>Hesapları ekle</button>
    </div>
  </div>`, { wide: true });

CHANGES.importFile = el => {
  const file = el.files[0];
  if (!file) return;
  if (file.size > 300 * 1024) { toast('Dosya 300 KB sınırını aşıyor.', 'error'); return; }
  file.text().then(text => { const box = document.querySelector('#importText'); if (box) box.value = text; });
};

ACTIONS['import-template'] = () => downloadText('okulum-hesap-sablonu.csv', IMPORT_TEMPLATE);

ACTIONS['import-preview'] = async () => {
  const csv = document.querySelector('#importText')?.value || '';
  if (!csv.trim()) throw new Error('Önce bir CSV dosyası seçin ya da içeriği yapıştırın.');
  const result = await api('/import/users', { method: 'POST', body: { csv, dryRun: true } });
  const rows = result.rows.map(row => `
    <tr class="${row.status === 'hata' ? 'row-error' : ''}">
      <td>${row.line}</td><td><strong>${esc(row.name)}</strong></td><td>${esc(row.username)}</td>
      <td>${badge(ROLE[row.role] || row.role, row.role === 'teacher' ? 'ok' : 'neutral')}</td>
      <td>${row.status === 'ok' ? badge('Uygun', 'ok') : badge('Hata', 'danger')}${row.generated ? ' <span class="small muted">parola üretilecek</span>' : ''}</td>
      <td><small>${esc(row.message)}</small></td>
    </tr>`).join('');
  document.querySelector('#importPreview').innerHTML = `
    <p class="import-summary"><strong>${result.okCount}</strong> uygun, <strong>${result.errorCount}</strong> hatalı satır.</p>
    <div class="table-wrap import-table"><table class="table"><thead><tr><th>Satır</th><th>Ad soyad</th><th>Kullanıcı adı</th><th>Rol</th><th>Durum</th><th>Mesaj</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  const commit = document.querySelector('#importCommit');
  if (commit) commit.disabled = result.errorCount > 0 || result.okCount === 0;
};

ACTIONS['import-commit'] = async () => {
  const csv = document.querySelector('#importText')?.value || '';
  const result = await api('/import/users', { method: 'POST', body: { csv, dryRun: false } });
  const generated = result.credentials || [];
  const list = generated.length
    ? `<h3 class="sub-title">Üretilen parolalar (bir kez gösterilir)</h3>
       <div class="table-wrap"><table class="table"><thead><tr><th>Ad soyad</th><th>Kullanıcı adı</th><th>Parola</th></tr></thead>
       <tbody>${generated.map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.username)}</td><td><code>${esc(c.password)}</code></td></tr>`).join('')}</tbody></table></div>
       <div class="form-actions"><button class="btn ghost" type="button" data-action="import-credentials">${icon('download')}<span>Parolaları CSV indir</span></button></div>`
    : '<p class="muted">Tüm parolalar dosyada belirtildi, üretilen parola yok.</p>';
  openModal('Hesaplar eklendi', `<div class="stack">
    <p class="import-summary"><strong>${result.created}</strong> hesap eklendi.</p>${list}
    <div class="form-actions"><button class="btn primary" type="button" data-action="import-done">Tamam</button></div>
  </div>`, { wide: true });
  importCredentials = generated;
};

ACTIONS['import-credentials'] = () => {
  const rows = importCredentials.map(c => [c.name, c.username, c.password].map(v => `"${String(v).replace(/"/g, '""')}"`).join(';'));
  downloadText('okulum-uretilen-parolalar.csv', ['ad_soyad;kullanici_adi;parola', ...rows].join('\r\n'));
};

ACTIONS['import-done'] = () => { closeModal(); refresh(); };

// ---------- Okul (müdür) ----------
async function pageSchool() {
  const [{ classes }, { subjects }] = await Promise.all([api('/classes'), api('/subjects')]);
  const school = state.school || {};
  const chips = (items, kind, deleteAction) => items.length
    ? `<ul class="chips">${items.map(i => `<li class="chip">${esc(i.name)}${kind === 'class' ? `<small>${i.studentCount} öğrenci</small>` : ''}
        <button class="chip-x" type="button" data-action="${deleteAction}" data-id="${esc(i.id)}" aria-label="${esc(i.name)} sil">${icon('close')}</button></li>`).join('')}</ul>`
    : '<p class="muted small">Henüz eklenmedi.</p>';
  return {
    html: `${head('Okul', 'Okul bilgileri, sınıflar ve dersler.')}
      <div class="two-col">
        ${panel('Okul bilgileri', '', `<form class="stack pad" data-form="school">
          <label class="field"><span>Okul adı</span><input name="name" required maxlength="120" value="${esc(school.name || '')}"></label>
          <div class="grid-2">
            <label class="field"><span>Şehir</span><input name="city" required maxlength="80" value="${esc(school.city || '')}"></label>
            <label class="field"><span>Eğitim yılı</span><input name="year" required maxlength="20" value="${esc(school.year || '')}"></label>
          </div>
          <hr><h3>Veri sorumlusu iletişim bilgileri</h3>
          <p class="muted small">Bu bilgiler okulun gizlilik sayfasında ve aydınlatma metninde gösterilir. Gerçek ve güncel bilgileri girin.</p>
          <label class="field"><span>Veri sorumlusu unvanı</span><input name="controllerName" required maxlength="120" value="${esc(school.controllerName || '')}" autocomplete="organization"></label>
          <label class="field"><span>Tebligat / başvuru adresi</span><textarea name="controllerAddress" required maxlength="300" rows="2">${esc(school.controllerAddress || '')}</textarea></label>
          <div class="grid-2">
            <label class="field"><span>Başvuru e-postası</span><input name="controllerEmail" type="email" required maxlength="120" value="${esc(school.controllerEmail || '')}" autocomplete="email"></label>
            <label class="field"><span>Telefon (isteğe bağlı)</span><input name="controllerPhone" type="tel" maxlength="40" value="${esc(school.controllerPhone || '')}" autocomplete="tel"></label>
          </div>
          <p class="small"><a href="${privacyPath()}" target="_blank" rel="noopener">Okulun gizlilik sayfasını görüntüle</a></p>
          <p class="form-error" data-error role="alert"></p>
          <div class="form-actions"><button class="btn primary" type="submit">Kaydet</button></div>
        </form>`)}
        ${panel('Sınıflar', `${classes.length} sınıf`, `<div class="pad">
          ${chips(classes, 'class', 'delete-class')}
          <form class="inline-add" data-form="class"><input name="name" required maxlength="20" placeholder="Örn. 6/A" aria-label="Yeni sınıf adı"><button class="btn primary sm" type="submit">Ekle</button></form>
          <p class="form-error" data-error role="alert"></p></div>`)}
      </div>
      ${panel('Dersler', `${subjects.length} ders`, `<div class="pad">
        ${chips(subjects, 'subject', 'delete-subject')}
        <form class="inline-add" data-form="subject"><input name="name" required maxlength="40" placeholder="Örn. Matematik" aria-label="Yeni ders adı"><button class="btn primary sm" type="submit">Ekle</button></form>
        <p class="form-error" data-error role="alert"></p></div>`)}`,
  };
}

FORMS.school = async form => {
  await api('/school', { method: 'PUT', body: {
    name: val(form, 'name'), city: val(form, 'city'), year: val(form, 'year'),
    controllerName: val(form, 'controllerName'), controllerAddress: val(form, 'controllerAddress'),
    controllerEmail: val(form, 'controllerEmail'), controllerPhone: val(form, 'controllerPhone'),
  } });
  toast('Okul ve veri sorumlusu bilgileri kaydedildi');
  await refreshMe();
};
FORMS.class = async form => {
  await api('/classes', { method: 'POST', body: { name: val(form, 'name') } });
  toast('Sınıf eklendi');
  await refreshMe();
};
FORMS.subject = async form => {
  await api('/subjects', { method: 'POST', body: { name: val(form, 'name') } });
  toast('Ders eklendi');
  await refreshMe();
};
ACTIONS['delete-class'] = async el => {
  const yes = await confirmDialog('Sınıfı sil', 'Bu sınıfın ödevleri, yoklama kayıtları ve öğrenci sınıf atamaları silinir. Bu işlem geri alınamaz.');
  if (!yes) return;
  await api(`/classes/${el.dataset.id}`, { method: 'DELETE' });
  toast('Sınıf silindi');
  await refreshMe();
};
ACTIONS['delete-subject'] = async el => {
  const yes = await confirmDialog('Dersi sil', 'Bu dersin ödevleri, yoklama kayıtları ve öğretmen atamaları silinir. Bu işlem geri alınamaz.');
  if (!yes) return;
  await api(`/subjects/${el.dataset.id}`, { method: 'DELETE' });
  toast('Ders silindi');
  await refreshMe();
};

// ---------- Şifre ----------
ACTIONS.account = () => openModal('Hesabım', `<form class="stack" data-form="account">
  <label class="field"><span>Ad soyad</span><input name="name" required minlength="2" maxlength="80" value="${esc(state.me.name)}"></label>
  <p class="muted small">Kullanıcı adınız (${esc(state.me.username || '')}) değiştirilemez.</p>
  <div class="security-box">
    <p><strong>Son giriş:</strong> ${esc(state.me.lastLoginAt ? fmtDate(state.me.lastLoginAt) : 'Bilgi yok')}${state.me.lastLoginIp ? ` · IP ${esc(state.me.lastLoginIp)}` : ''}</p>
    <p class="small muted">Tanımadığınız bir giriş görürseniz hemen şifrenizi değiştirin ve tüm cihazlardan çıkış yapın.</p>
    <button class="btn ghost sm" type="button" data-action="email-open">E-posta adresi</button>
    ${state.me.role === 'principal' ? '<button class="btn ghost sm" type="button" data-action="mfa-open">İki adımlı doğrulama</button>' : ''}
    <button class="btn ghost sm" type="button" data-action="calendar-link">Takvim bağlantısı</button>
    <a class="btn ghost sm" href="${apiUrl('/me/export')}" download>Verilerimi indir</a>
    <small class="muted">JSON dökümü başlıca hesap verilerini içerir; dosyalar ve tüm kayıtlar için okulun veri sorumlusuna başvurun.</small>
    ${state.me.role === 'principal' ? '' : '<button class="btn ghost sm" type="button" data-action="delete-request">Hesap silme talebi</button>'}
    <button class="btn ghost sm" type="button" data-action="notify-settings">Bildirim ayarları</button>
    <button class="btn ghost sm" type="button" data-action="revoke-sessions">Tüm cihazlardan çıkış yap</button>
  </div>
  <p class="form-error" data-error role="alert"></p>
  <div class="form-actions">
    <button class="btn ghost" type="button" data-action="password">Şifreyi değiştir</button>
    <button class="btn primary" type="submit">Kaydet</button>
  </div>
</form>`);

ACTIONS['revoke-sessions'] = async () => {
  const yes = await confirmDialog('Tüm cihazlardan çıkış', 'Bu hesabın açık olduğu tüm cihazlardan çıkış yapılacak. Bu tarayıcıda da yeniden giriş yapmanız gerekecek.', 'Evet, çıkış yap');
  if (!yes) return;
  await api('/me/sessions/revoke', { method: 'POST', body: {} });
  closeModal();
  window.dispatchEvent(new Event('okulum:logged-out'));
};

FORMS.account = async form => {
  await api('/me', { method: 'PATCH', body: { name: val(form, 'name').trim() } });
  closeModal();
  toast('Ad soyad güncellendi');
  await refreshMe();
};

ACTIONS.password = () => openModal('Şifreni değiştir', `<form class="stack" data-form="password">
  <label class="field"><span>Mevcut şifre</span><input name="current" type="password" required autocomplete="current-password"></label>
  <label class="field"><span>Yeni şifre</span><input name="next" type="password" required minlength="8" maxlength="128" autocomplete="new-password"><small>En az 8 karakter; harf ve rakam içermeli. Yaygın şifreler kabul edilmez.</small></label>
  <label class="field"><span>Yeni şifre (tekrar)</span><input name="repeat" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label>
  <p class="form-error" data-error role="alert"></p>
  <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Şifreyi güncelle</button></div>
</form>`);

FORMS.password = async form => {
  if (val(form, 'next') !== val(form, 'repeat')) throw new Error('Yeni şifreler eşleşmiyor.');
  await api('/me/password', { method: 'PUT', body: { current: val(form, 'current'), next: val(form, 'next') } });
  closeModal();
  toast('Şifren güncellendi. Diğer oturumlar kapatıldı.');
};

ACTIONS['close-modal'] = () => closeModal();

// ---------- Panolar (sınıf ve okul panoları) ----------
const NOTE_COLORS = [['sun', 'Sarı'], ['mint', 'Nane'], ['coral', 'Mercan'], ['sky', 'Gök'], ['lilac', 'Leylak']];
const scopeLabel = scope => (scope === 'school' ? 'Okul panosu' : 'Sınıf panosu');
let currentBoard = null;

async function pagePanolar(params) {
  const scope = params.scope || 'all';
  const search = params.q || '';
  const query = new URLSearchParams({ ...(scope !== 'all' ? { scope } : {}), ...(search ? { q: search } : {}) });
  const { boards } = await api(`/boards?${query}`);
  const role = state.me.role;
  const canCreate = role === 'principal' || (role === 'teacher' && state.teaching.length > 0);
  const cards = boards.map(b => {
    const flags = [b.assignedOnly ? 'Atamalı' : '', b.moderated ? 'Onaylı' : ''].filter(Boolean).join(' · ');
    return `<a class="board-card ${b.scope}" href="#/pano?id=${esc(b.id)}">
      <div class="board-card-top">
        <span class="board-scope ${b.scope === 'school' ? 'is-school' : 'is-class'}">${esc(scopeLabel(b.scope))}${b.className ? ` · ${esc(b.className)}` : ''}</span>
        ${flags ? `<span class="board-flags">${esc(flags)}</span>` : ''}
      </div>
      <p class="pin-title">${esc(b.title)}</p>
      <p class="muted small">${esc(b.description || '')}</p>
      <footer class="board-card-foot"><span>${b.noteCount} not</span><span>${esc(b.createdBy || '')}</span></footer>
    </a>`;
  }).join('');
  const filter = `<form class="search-form" data-form="board-search" role="search">
      <select name="scope" aria-label="Pano türü">
        ${[['all', 'Tüm panolar'], ['class', 'Sınıf panoları'], ['school', 'Okul panoları']]
          .map(([value, label]) => `<option value="${value}" ${value === scope ? 'selected' : ''}>${label}</option>`).join('')}
      </select>
      <input type="search" name="q" value="${esc(search)}" placeholder="Pano adında ara…" maxlength="80" aria-label="Pano ara">
      <button class="btn ghost sm" type="submit">Ara</button>
    </form>`;
  return { html: `
    ${head('Panolar', 'Sınıf ve okul panoları. Notlar, bağlantılar ve dosyalar ekleyebilirsiniz.',
      canCreate ? `<button class="btn primary" type="button" data-action="board-new">${icon('plus')}<span>Yeni pano</span></button>` : '')}
    <section class="panel">
      <div class="toolbar">${filter}<span class="muted">${boards.length} pano</span></div>
      ${boards.length
        ? `<div class="board-grid">${cards}</div>`
        : empty('Pano yok', canCreate ? 'Sınıfınız için ilk panoyu açarak başlayın.' : 'Öğretmenler sınıf panosu açtığında, müdür okul panosu açtığında burada görünür.')}
    </section>` };
}

FORMS['board-search'] = async form => setQuery('panolar', { scope: val(form, 'scope'), q: val(form, 'q').trim() });

const BOARD_LAYOUTS = [['grid', 'Izgara'], ['wall', 'Duvar (kartları sürükleyin)'], ['stream', 'Akış (tek sütun)']];
const BOARD_BACKGROUNDS = [['paper', 'Kağıt'], ['mint', 'Nane'], ['sky', 'Gök'], ['lilac', 'Leylak'], ['sun', 'Sarı'], ['dark', 'Koyu']];

function boardForm(board = null) {
  const role = state.me.role;
  const editing = Boolean(board);
  const classes = role === 'principal' ? state.classes : uniqueBy(state.teaching.map(t => ({ id: t.classId, name: t.className })), 'id');
  return `<form class="stack" data-form="${editing ? 'board-edit' : 'board-create'}" ${editing ? `data-id="${esc(board.id)}"` : ''}>
    <label class="field"><span>Pano adı</span><input name="title" required minlength="2" maxlength="120" value="${esc(board?.title || '')}"></label>
    <label class="field"><span>Açıklama</span><textarea name="description" rows="2" maxlength="500">${esc(board?.description || '')}</textarea></label>
    ${editing && board.scope !== 'class' ? '' : `
      <div class="toggle-stack" ${editing ? '' : 'data-for-scope="class"'}>
        <label class="switch"><input type="checkbox" name="assignedOnly" ${board?.assignedOnly ? 'checked' : ''}><span class="switch-ui" aria-hidden="true"></span>
          <span><strong>Yalnızca atanan öğrenciler not eklesin</strong><small>Öğrencileri pano ayarlarından siz seçersiniz. Öğretmen ve müdür her zaman ekleyebilir.</small></span></label>
        <label class="switch"><input type="checkbox" name="moderated" ${board?.moderated ? 'checked' : ''}><span class="switch-ui" aria-hidden="true"></span>
          <span><strong>Öğrenci notları onaylansın</strong><small>Öğrenci notu siz onaylayana kadar yalnızca yazarın ekranında görünür.</small></span></label>
      </div>`}
    ${editing ? '' : `
      <div class="grid-2">
        <label class="field"><span>Pano türü</span>
          <select name="scope" data-change="boardScope">
            <option value="class">Sınıf panosu</option>
            ${role === 'principal' ? '<option value="school">Okul panosu</option>' : ''}
          </select></label>
        <label class="field" data-for-scope="class"><span>Sınıf</span>
          <select name="classId">${classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
      </div>
      <p class="muted small" data-for-scope="school" hidden>Okul panosunu yalnızca müdür açar. İçine yazdığı notlar ana sayfada okul duyurusu olarak görünür.</p>`}
    <div class="grid-2">
      <label class="field"><span>Düzen</span>
        <select name="layout">${BOARD_LAYOUTS.map(([value, label]) => `<option value="${value}" ${(board?.layout || 'grid') === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
      <label class="field"><span>Arka plan</span>
        <select name="background">${BOARD_BACKGROUNDS.map(([value, label]) => `<option value="${value}" ${(board?.background || 'paper') === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label>
    </div>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button>
      <button class="btn primary" type="submit">${editing ? 'Kaydet' : 'Panoyu aç'}</button></div>
  </form>`;
}

CHANGES.boardScope = el => {
  const isClass = el.value === 'class';
  $$('[data-for-scope=class]').forEach(node => { node.hidden = !isClass; });
  $$('[data-for-scope=school]').forEach(node => { node.hidden = isClass; });
};

ACTIONS['board-new'] = () => openModal('Yeni pano', boardForm());

// Öğrenci atama: sınıftaki öğrenciler listelenir, işaretlenenler panoya not ekleyebilir.
ACTIONS['board-members-open'] = async () => {
  if (!currentBoard) return;
  const { students } = await api(`/boards/${currentBoard.id}/members`);
  const list = students.length
    ? students.map(st => `<label class="member-row">
        <input type="checkbox" name="student" value="${esc(st.id)}" ${st.assigned ? 'checked' : ''}>
        <span class="avatar sm blue">${esc(initials(st.name))}</span>
        <span><strong>${esc(st.name)}</strong><small class="muted">${esc(st.studentNo || '')}</small></span>
      </label>`).join('')
    : empty('Öğrenci yok', 'Bu sınıfa henüz öğrenci eklenmemiş.');
  openModal('Öğrencileri ata', `<form class="stack" data-form="board-members" data-id="${esc(currentBoard.id)}">
    <p class="muted small">${currentBoard.assignedOnly
      ? 'İşaretli öğrenciler bu panoya not ekleyebilir.'
      : 'Bu pano atamalı değil: "Yalnızca atanan öğrenciler not eklesin" açılırsa yalnızca işaretliler ekleyebilir.'}</p>
    <div class="member-list">${list}</div>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button>
      <button class="btn primary" type="submit">Atamaları kaydet</button></div>
  </form>`);
};

FORMS['board-members'] = async form => {
  const studentIds = [...form.querySelectorAll('input[name=student]:checked')].map(input => input.value);
  await api(`/boards/${form.dataset.id}/members`, { method: 'PUT', body: { studentIds } });
  closeModal();
  toast(`${studentIds.length} öğrenci atandı`);
  refresh();
};

ACTIONS['note-approve'] = async el => {
  await api(`/board-notes/${el.dataset.id}`, { method: 'PATCH', body: { approved: true } });
  toast('Not onaylandı');
  refresh();
};
ACTIONS['board-edit-open'] = () => currentBoard && openModal('Panoyu düzenle', boardForm(currentBoard));

FORMS['board-create'] = async form => {
  const scope = val(form, 'scope');
  const body = { title: val(form, 'title').trim(), description: val(form, 'description').trim(), scope, layout: val(form, 'layout'), background: val(form, 'background') };
  if (scope === 'class') {
    body.classId = val(form, 'classId');
    body.assignedOnly = form.querySelector('[name=assignedOnly]')?.checked === true;
    body.moderated = form.querySelector('[name=moderated]')?.checked === true;
  }
  const { id } = await api('/boards', { method: 'POST', body });
  closeModal();
  toast('Pano açıldı');
  setQuery('pano', { id });
};

FORMS['board-edit'] = async form => {
  const body = { title: val(form, 'title').trim(), description: val(form, 'description').trim(), layout: val(form, 'layout'), background: val(form, 'background') };
  if (form.querySelector('[name=assignedOnly]')) {
    body.assignedOnly = form.querySelector('[name=assignedOnly]').checked;
    body.moderated = form.querySelector('[name=moderated]').checked;
  }
  await api(`/boards/${form.dataset.id}`, { method: 'PATCH', body });
  closeModal();
  toast('Pano güncellendi');
  refresh();
};

ACTIONS['board-delete'] = async el => {
  const yes = await confirmDialog('Panoyu sil', 'Pano, içindeki tüm notlar ve yüklenen dosyalar silinecek. Bu işlem geri alınamaz.');
  if (!yes) return;
  await api(`/boards/${el.dataset.id}`, { method: 'DELETE' });
  toast('Pano silindi');
  setQuery('panolar', {});
};

let currentNotes = [];
let currentOpenNote = null;

async function pageBoard(params) {
  if (!params.id) return { html: `${head('Pano')}${panel('Pano', '', empty('Pano seçilmedi', 'Panolar sayfasından bir pano seçin.'))}` };
  const { board, notes } = await api(`/boards/${encodeURIComponent(params.id)}/notes`);
  currentBoard = board;
  currentNotes = notes;
  const rights = board.rights;
  const actions = [
    rights.post ? `<button class="btn primary" type="button" data-action="note-new" data-id="${esc(board.id)}">${icon('plus')}<span>Not ekle</span></button>` : '',
    rights.moderate && board.scope === 'class' ? `<button class="btn ghost" type="button" data-action="board-members-open">Öğrencileri ata</button>` : '',
    rights.moderate ? `<button class="btn ghost" type="button" data-action="board-edit-open">Düzenle</button>
      <button class="btn ghost" type="button" data-action="board-delete" data-id="${esc(board.id)}">${icon('trash')}<span>Panoyu sil</span></button>` : '',
    '<a class="btn ghost" href="#/panolar">← Panolar</a>',
  ].join('');
  const isImage = n => ['image/png', 'image/jpeg'].includes(n.fileMime);
  const layout = board.layout || 'grid';
  const background = `bg-${board.background || 'paper'}`;
  const autoX = index => 20 + (index % 4) * 250;
  const autoY = index => 20 + Math.floor(index / 4) * 200;
  const cardPos = (n, index) => (layout === 'wall'
    ? ` data-x="${n.posX ?? autoX(index)}" data-y="${n.posY ?? autoY(index)}"`
    : '');
  const cards = notes.map((n, index) => `
    <article class="pin pin-${esc(n.color)}${n.approved === false ? ' pin-pending' : ''}${layout === 'wall' && n.canMove ? ' pin-movable' : ''}" data-note="${esc(n.id)}"${cardPos(n, index)}${rights.moderate && layout !== 'wall' ? ' draggable="true"' : ''}>
      ${n.hasFile && isImage(n) ? `<img class="pin-img" src="${apiUrl(`/files/board-note/${esc(n.id)}?inline=1`)}" alt="${esc(n.fileName || 'Pano resmi')}" loading="lazy" decoding="async">` : ''}
      ${n.pinned ? '<span class="badge pin-badge">Sabit</span>' : ''}
      ${n.title ? `<p class="pin-title">${esc(n.title)}</p>` : ''}
      ${n.body ? `<div class="md">${renderMarkdown(n.body)}</div>` : ''}
      ${n.link ? `<span class="badge media-badge">${esc(platformOf(n.link))}</span>` : ''}
      ${n.link ? `<a class="note-link" href="${esc(n.link)}" target="_blank" rel="noopener noreferrer">${icon('send')}<span>${esc(n.link.replace(/^https?:\/\//, '').slice(0, 60))}</span></a>` : ''}
      ${n.hasFile && n.fileMime === 'application/pdf' ? `<iframe class="pin-pdf" src="${apiUrl(`/files/board-note/${esc(n.id)}?inline=1`)}" title="${esc(n.fileName || 'PDF')}" loading="lazy"></iframe>` : ''}
      ${n.hasFile ? `<a class="note-link" href="${apiUrl(`/files/board-note/${esc(n.id)}`)}" download>${icon('download')}<span>${esc(n.fileName)}</span></a>` : ''}
      ${n.approved === false ? '<span class="badge warn">Onay bekliyor</span>' : ''}
      <footer class="note-foot">
        <span>${esc(n.authorName || 'Silinmiş kullanıcı')} · ${esc(ROLE[n.authorRole] || '')} · ${esc(fmtDate(n.createdAt))}</span>
        <span class="note-actions">
          ${rights.moderate && layout !== 'wall' ? `<span class="order-btns"><button class="icon-btn sm" type="button" data-action="note-up" data-id="${esc(n.id)}" aria-label="Notu yukarı taşı">▲</button><button class="icon-btn sm" type="button" data-action="note-down" data-id="${esc(n.id)}" aria-label="Notu aşağı taşı">▼</button></span>` : ''}
          ${n.canPin ? `<button class="btn ghost sm" type="button" data-action="note-pin" data-id="${esc(n.id)}" data-pinned="${n.pinned ? '1' : '0'}">${n.pinned ? 'Sabiti kaldır' : 'Sabitle'}</button>` : ''}
          <button class="btn ghost sm" type="button" data-action="note-expand" data-id="${esc(n.id)}">Büyüt</button>
          <button class="pin-like${n.likedByMe ? ' on' : ''}" type="button" data-action="note-like" data-id="${esc(n.id)}" aria-pressed="${n.likedByMe ? 'true' : 'false'}" aria-label="Beğen">♥ <b>${n.likeCount}</b></button>
          <button class="pin-comments" type="button" data-action="pin-comments-open" data-id="${esc(n.id)}">Yorum <b>${n.commentCount}</b></button>
          ${n.canApprove ? `<button class="btn ghost sm" type="button" data-action="note-approve" data-id="${esc(n.id)}">Onayla</button>` : ''}
          ${n.canDelete ? `<button class="icon-btn sm" type="button" data-action="note-delete" data-id="${esc(n.id)}" aria-label="Notu sil">${icon('trash')}</button>` : ''}
        </span>
      </footer>
    </article>`).join('');
  const wallHeight = layout === 'wall'
    ? Math.max(520, ...notes.map((n, index) => (n.posY ?? autoY(index)) + 230)) + 40
    : 0;
  const surface = layout === 'wall'
    ? `<div class="pad-wall ${background}" data-wall data-height="${wallHeight}">${cards}</div>`
    : layout === 'stream'
      ? `<div class="pad-stream ${background}">${cards}</div>`
      : `<div class="pin-grid pad-surface ${background}">${cards}</div>`;
  const pending = rights.pendingCount
    ? `<div class="pending-banner" role="status">${rights.pendingCount} öğrenci notu onayınızı bekliyor.</div>` : '';
  const assignNotice = board.assignedOnly && !rights.post
    ? '<p class="notice">Bu panoya yalnızca öğretmeninin atadığı öğrenciler not ekleyebilir.</p>' : '';
  return {
    html: `
    ${head(board.title, `${scopeLabel(board.scope)}${board.className ? ` · ${board.className}` : ''}${board.description ? ` — ${board.description}` : ''}`, actions)}
    ${assignNotice}${pending}
    ${notes.length
      ? surface
      : empty('Henüz not yok', rights.post ? 'İlk notu ekleyerek panoyu başlatın.' : 'Bu pano için henüz not eklenmedi.')}`,
    after: () => { setupWall(); setupReorder(); },
  };
}

// Akış ve ızgarada kartı sürükleyip başka kartın üzerine bırakarak sıralama (yalnızca yönetici)
function setupReorder() {
  const container = document.querySelector('.pad-stream, .pad-surface');
  if (!container || container.dataset.reorder) return;
  container.dataset.reorder = '1';
  let dragging = null;
  container.addEventListener('dragstart', event => {
    const card = event.target.closest('.pin[draggable=true]');
    if (!card) return;
    dragging = card.dataset.note;
    card.classList.add('pin-dragging');
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', dragging);
  });
  container.addEventListener('dragover', event => {
    if (!dragging) return;
    const card = event.target.closest('.pin');
    if (!card) return;
    event.preventDefault();
    container.querySelectorAll('.drop-target').forEach(el => el.classList.remove('drop-target'));
    card.classList.add('drop-target');
  });
  container.addEventListener('dragend', () => {
    dragging = null;
    container.querySelectorAll('.pin-dragging, .drop-target').forEach(el => el.classList.remove('pin-dragging', 'drop-target'));
  });
  container.addEventListener('drop', async event => {
    if (!dragging) return;
    const target = event.target.closest('.pin');
    event.preventDefault();
    if (!target || target.dataset.note === dragging) return;
    const ids = currentNotes.map(n => n.id);
    const from = ids.indexOf(dragging);
    ids.splice(from, 1);
    ids.splice(ids.indexOf(target.dataset.note), 0, dragging);
    dragging = null;
    await saveNoteOrder(ids);
  });
}

// Duvar düzeninde kartları sürükleyerek yerleştirme; yeni konum sunucuya kaydedilir
function setupWall() {
  const wall = document.querySelector('[data-wall]');
  if (!wall || wall.dataset.ready) return;
  wall.dataset.ready = '1';
  // Konumları ve yüksekliği CSP uyumlu şekilde, sayfa yüklendikten sonra uygula
  wall.style.height = `min(78vh, ${wall.dataset.height}px)`;
  wall.querySelectorAll('.pin').forEach(card => {
    card.style.left = `${card.dataset.x}px`;
    card.style.top = `${card.dataset.y}px`;
  });
  let drag = null;
  wall.addEventListener('pointerdown', event => {
    const card = event.target.closest('.pin-movable');
    if (!card || event.target.closest('button, a, input, textarea, select')) return;
    const rect = card.getBoundingClientRect();
    drag = { card, id: card.dataset.note, dx: event.clientX - rect.left, dy: event.clientY - rect.top, startX: event.clientX, startY: event.clientY, moved: false };
    card.setPointerCapture(event.pointerId);
  });
  wall.addEventListener('pointermove', event => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) < 5) return;
    if (!drag.moved) drag.card.classList.add('pin-dragging');
    drag.moved = true;
    const wallRect = wall.getBoundingClientRect();
    drag.x = Math.max(0, Math.round(event.clientX - wallRect.left - drag.dx + wall.scrollLeft));
    drag.y = Math.max(0, Math.round(event.clientY - wallRect.top - drag.dy + wall.scrollTop));
    drag.card.style.left = `${drag.x}px`;
    drag.card.style.top = `${drag.y}px`;
  });
  const finish = async () => {
    if (!drag) return;
    const current = drag;
    drag = null;
    current.card.classList.remove('pin-dragging');
    if (!current.moved) return;
    try {
      await api(`/board-notes/${current.id}/position`, { method: 'PATCH', body: { x: current.x, y: current.y } });
      const note = currentNotes.find(n => n.id === current.id);
      if (note) { note.posX = current.x; note.posY = current.y; }
    } catch (error) {
      toast(error.message, 'error');
      refresh();
    }
  };
  wall.addEventListener('pointerup', finish);
  wall.addEventListener('pointercancel', finish);
}

// Bağlantının türü: video ve paylaşım platformları için okunur bir etiket (dış içerik yüklenmez)
function platformOf(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    if (host === 'youtube.com' || host === 'youtu.be' || host.endsWith('.youtube.com')) return 'YouTube videosu';
    if (host === 'vimeo.com' || host.endsWith('.vimeo.com')) return 'Vimeo videosu';
    if (host === 'drive.google.com') return 'Google Drive';
    if (host === 'docs.google.com') return 'Google Dokümanlar';
    return host;
  } catch {
    return 'Bağlantı';
  }
}

// Sıralama: komşu notla yer değiştirir ve tüm pano sırası kaydedilir
async function saveNoteOrder(ids) {
  await api(`/boards/${currentBoard.id}/order`, { method: 'PATCH', body: { ids } });
  refresh();
}

function moveNote(noteId, step) {
  const ids = currentNotes.map(n => n.id);
  const index = ids.indexOf(noteId);
  const target = index + step;
  if (index < 0 || target < 0 || target >= ids.length) return null;
  [ids[index], ids[target]] = [ids[target], ids[index]];
  return ids;
}

ACTIONS['note-up'] = async el => {
  const ids = moveNote(el.dataset.id, -1);
  if (ids) await saveNoteOrder(ids);
};

ACTIONS['note-down'] = async el => {
  const ids = moveNote(el.dataset.id, 1);
  if (ids) await saveNoteOrder(ids);
};

ACTIONS['note-pin'] = async el => {
  const pinned = el.dataset.pinned !== '1';
  await api(`/board-notes/${el.dataset.id}/pin`, { method: 'PATCH', body: { pinned } });
  toast(pinned ? 'Not sabitlendi' : 'Sabit kaldırıldı');
  refresh();
};

ACTIONS['note-expand'] = el => {
  const note = currentNotes.find(n => n.id === el.dataset.id);
  if (!note) return;
  const media = [
    note.hasFile && ['image/png', 'image/jpeg'].includes(note.fileMime)
      ? `<img class="expand-img" src="${apiUrl(`/files/board-note/${esc(note.id)}?inline=1`)}" alt="${esc(note.fileName || 'Pano resmi')}">` : '',
    note.hasFile && note.fileMime === 'application/pdf'
      ? `<iframe class="expand-pdf" src="${apiUrl(`/files/board-note/${esc(note.id)}?inline=1`)}" title="${esc(note.fileName || 'PDF')}"></iframe>` : '',
  ].join('');
  openModal(note.title || 'Not', `<div class="stack expand">
    ${media}
    ${note.body ? `<div class="note-preview md">${renderMarkdown(note.body)}</div>` : ''}
    ${note.link ? `<a class="btn ghost" href="${esc(note.link)}" target="_blank" rel="noopener noreferrer">${esc(platformOf(note.link))} · Aç</a>` : ''}
    ${note.hasFile ? `<a class="btn ghost" href="${apiUrl(`/files/board-note/${esc(note.id)}`)}" download>Dosyayı indir</a>` : ''}
  </div>`);
};

ACTIONS['note-like'] = async el => {
  const data = await api(`/board-notes/${el.dataset.id}/like`, { method: 'POST' });
  el.classList.toggle('on', data.liked);
  el.setAttribute('aria-pressed', String(data.liked));
  el.querySelector('b').textContent = data.likeCount;
};

async function openNote(id) {
  currentOpenNote = id;
  const { comments } = await api(`/board-notes/${id}/comments`);
  const note = currentNotes.find(n => n.id === id);
  const items = comments.map(c => `<li class="list-row${c.approved ? '' : ' comment-pending'}"><div class="list-main"><strong>${esc(c.authorName || 'Silinmiş kullanıcı')}</strong>
      ${c.approved ? '' : '<span class="badge warn">Onay bekliyor</span>'}
      <small class="muted">${esc(fmtDate(c.createdAt))}</small><p>${esc(c.body)}</p></div>
      <span class="note-actions">
        ${c.canApprove ? `<button class="btn ghost sm" type="button" data-action="comment-approve" data-id="${esc(c.id)}">Onayla</button>` : ''}
        ${c.canDelete ? `<button class="icon-btn sm" type="button" data-action="comment-delete" data-id="${esc(c.id)}" aria-label="Yorumu sil">${icon('trash')}</button>` : ''}
      </span></li>`).join('');
  openModal(note?.title || 'Not', `<div class="stack">
    ${note?.body ? `<p class="note-preview">${esc(note.body)}</p>` : ''}
    <ul class="list comment-list">${items || '<li class="muted">Henüz yorum yok.</li>'}</ul>
    <form class="stack" data-form="note-comment" data-id="${esc(id)}">
      <label class="field"><span>Yorum yaz</span><textarea name="body" rows="2" maxlength="500" required></textarea></label>
      <p class="form-error" data-error role="alert"></p>
      <div class="form-actions"><button class="btn primary" type="submit">Yorum yap</button></div>
    </form></div>`);
}

ACTIONS['pin-comments-open'] = el => openNote(el.dataset.id);

FORMS['note-comment'] = async form => {
  const result = await api(`/board-notes/${form.dataset.id}/comments`, { method: 'POST', body: { body: val(form, 'body').trim() } });
  toast(result.approved === false ? 'Yorumunuz öğretmen onayından sonra görünecek' : 'Yorum eklendi');
  await openNote(form.dataset.id);
  refresh();
};

ACTIONS['comment-approve'] = async el => {
  await api(`/board-note-comments/${el.dataset.id}`, { method: 'PATCH', body: { approved: true } });
  toast('Yorum onaylandı');
  await openNote(currentOpenNote);
  refresh();
};

ACTIONS['comment-delete'] = async el => {
  await api(`/board-note-comments/${el.dataset.id}`, { method: 'DELETE' });
  toast('Yorum silindi');
  await openNote(currentOpenNote);
  refresh();
};

function noteForm(boardId) {
  return `<form class="stack" data-form="note-create" data-id="${esc(boardId)}">
    <label class="field"><span>Başlık</span><input name="title" maxlength="120"></label>
    <label class="field"><span>Metin</span><textarea name="body" rows="4" maxlength="2000"></textarea></label>
    <div class="grid-2">
      <label class="field"><span>Bağlantı (isteğe bağlı)</span><input name="link" type="url" placeholder="https://..." maxlength="500"></label>
      <label class="field"><span>Renk</span>
        <select name="color">${NOTE_COLORS.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select></label>
    </div>
    <label class="field"><span>Dosya (isteğe bağlı)</span>
      <input name="file" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"><small>Resim (JPG, PNG) notta önizleme olarak görünür. PDF ve Word de eklenebilir · en fazla 5 MB</small></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button>
      <button class="btn primary" type="submit">Notu ekle</button></div>
  </form>`;
}

ACTIONS['note-new'] = () => openModal('Not ekle', noteForm(currentBoard?.id));

FORMS['note-create'] = async form => {
  const title = val(form, 'title').trim();
  const body = { title, body: val(form, 'body').trim(), link: val(form, 'link').trim(), color: val(form, 'color') };
  const file = form.querySelector('[name=file]').files[0];
  if (file) {
    if (file.size > 5 * 1024 * 1024) throw new Error('Dosya 5 MB sınırını aşıyor.');
    body.file = await readFile(file);
  }
  await api(`/boards/${form.dataset.id}/notes`, { method: 'POST', body });
  closeModal();
  toast('Not eklendi');
  refresh();
};

ACTIONS['note-delete'] = async el => {
  const yes = await confirmDialog('Notu sil', 'Bu not ve varsa eki kalıcı olarak silinecek.');
  if (!yes) return;
  await api(`/board-notes/${el.dataset.id}`, { method: 'DELETE' });
  toast('Not silindi');
  refresh();
};

// ---------- Denetim kaydı (müdür) ----------
const AUDIT_LABELS = {
  login_failed: 'Başarısız giriş', setup: 'Okul kuruldu', school_updated: 'Okul bilgisi değişti',
  ai_consent_withdrawn: 'Asistan tercihi geri çekildi',
  class_created: 'Sınıf eklendi', class_deleted: 'Sınıf silindi', subject_created: 'Ders eklendi', subject_deleted: 'Ders silindi',
  user_created: 'Hesap açıldı', user_updated: 'Hesap düzenlendi', user_deleted: 'Hesap silindi',
  password_reset: 'Şifre sıfırlandı', password_changed: 'Kendi şifresini değiştirdi', profile_updated: 'Ad değiştirildi',
  board_created: 'Pano açıldı', board_deleted: 'Pano silindi', board_note_deleted: 'Pano notu silindi', ai_logs_viewed: 'Asistan kaydı görüntülendi', users_imported: 'Toplu hesap eklendi', quiz_created: 'Sınav oluşturuldu', quiz_deleted: 'Sınav silindi',
  assignment_created: 'Ödev oluşturuldu', assignment_updated: 'Ödev düzenlendi', assignment_deleted: 'Ödev silindi',
  grades_saved: 'Not kaydedildi', attendance_saved: 'Yoklama kaydedildi',
};
const DETAIL_LABELS = {
  role: 'rol', username: 'kullanıcı', className: 'sınıf', teachingPairs: 'ders ataması', classChanged: 'sınıf değişti',
  fields: 'alan', city: 'şehir', year: 'yıl', kind: 'tür', dueAt: 'son teslim', date: 'tarih', count: 'adet', ip: 'IP',
};
const ROLE_NAMES = { teacher: 'öğretmen', student: 'öğrenci', principal: 'müdür' };
const ACTOR_NAMES = { principal: 'Müdür', teacher: 'Öğretmen', student: 'Öğrenci', anonymous: 'Giriş denemesi', sistem: 'Sistem' };

function detailText(details = {}) {
  return Object.entries(details)
    .filter(([, v]) => v !== null && v !== undefined && v !== '')
    .map(([k, v]) => {
      let value = v;
      if (k === 'dueAt') value = fmtDate(v);
      else if (k === 'role') value = ROLE_NAMES[v] || v;
      else if (typeof v === 'boolean') value = v ? 'evet' : 'hayır';
      return `${DETAIL_LABELS[k] || k}: ${value}`;
    }).join(' · ');
}

async function pageAudit(params) {
  const page = Math.max(1, Number(params.page) || 1);
  const action = params.action || '';
  const query = new URLSearchParams({ page, size: 30, ...(action ? { action } : {}) });
  const { entries, total, size } = await api(`/audit?${query}`);
  const options = Object.entries(AUDIT_LABELS)
    .map(([value, label]) => `<option value="${value}" ${value === action ? 'selected' : ''}>${esc(label)}</option>`).join('');
  const rows = entries.map(e => `<tr>
      <td>${esc(fmtDate(e.createdAt))}</td>
      <td><strong>${esc(e.actorName)}</strong><small class="cell-note">${esc(ACTOR_NAMES[e.actorRole] || e.actorRole)}</small></td>
      <td>${badge(AUDIT_LABELS[e.action] || e.action, e.action === 'login_failed' ? 'danger' : 'neutral')}</td>
      <td>${esc(e.target)}</td>
      <td><small class="muted">${esc(detailText(e.details))}</small></td>
    </tr>`).join('');
  return { html: `${head('Denetim kaydı', 'Okuldaki önemli işlemler: kim, ne zaman, neyi değiştirdi. Parolalar hiçbir zaman kaydedilmez.', '<a class="btn ghost" href="' + apiUrl('/export/audit') + '" download>' + icon('download') + '<span>CSV indir</span></a>')}
    <section class="panel">
      <div class="toolbar">
        <label class="inline-field"><span>İşlem</span>
          <select data-change="auditAction"><option value="">Tüm işlemler</option>${options}</select></label>
        <span class="muted">${total} kayıt</span>
      </div>
      ${entries.length
        ? `<div class="table-wrap"><table class="table">
            <thead><tr><th>Zaman</th><th>Kişi</th><th>İşlem</th><th>Hedef</th><th>Ayrıntı</th></tr></thead>
            <tbody>${rows}</tbody></table></div>${pager(total, page, size, 'page-audit')}`
        : empty('Kayıt yok', 'Yapılan işlemler burada görünecek.')}
    </section>` };
}

CHANGES.auditAction = el => setQuery('audit', { action: el.value, page: 1 });
ACTIONS['page-audit'] = el => setQuery('audit', { ...parseHash().params, page: el.dataset.page });

// ---------- Okulum Asistanı ----------
const AI_SUGGESTIONS = {
  student: ['Bu siteyi nasıl kullanırım?', 'Bir konuyu anlamakta zorlanıyorum, yol gösterir misin?', 'Ödevimi nasıl planlayabilirim?'],
  teacher: ['5. sınıf kesirler konusu için 5 çoktan seçmeli soru hazırla', 'Ödev yönergesi için kısa bir taslak yaz', 'Veli toplantısı için bilgilendirme mesajı taslağı yaz'],
  principal: ['Okul panosu için kayıt dönemi duyurusu yaz', 'Yeni öğretmenler için site kullanım adımlarını özetle', 'Devamsızlık uyarılarında hangi adımları izlemeliyim?'],
};
const AI_INTRO = {
  student: 'Merhaba! Ben Okulum Asistanı. Siteyi nasıl kullanacağını anlatabilir, konuları adım adım açıklayabilirim. Ödevlerin cevabını vermem; seni düşünmeye yönlendiririm.',
  teacher: 'Merhaba! Ben Okulum Asistanı. Ders planı, soru örnekleri, ödev yönergesi ve veli mesajı taslakları hazırlamanıza yardımcı olabilirim. Öğrencilerin kişisel bilgilerini yazmayın.',
  principal: 'Merhaba! Ben Okulum Asistanı. Duyuru ve okul panosu metinleri, site kullanımı ve yönetim süreçleri için yardımcı olabilirim. Kişisel bilgi yazmayın.',
};
const privacyPath = () => `${location.pathname.replace(/\/$/, '')}/gizlilik`;

const aiBubble = (role, text, time) => role === 'user'
  ? `<div class="bubble mine"><p>${esc(text)}</p>${time ? `<time>${esc(fmtDate(time))}</time>` : ''}</div>`
  : `<div class="bubble ai"><span class="who">Okulum Asistanı</span><div class="md">${renderMarkdown(text)}</div>${time ? `<time>${esc(fmtDate(time))}</time>` : ''}</div>`;

const aiConsentView = notice => `
  <section class="panel ai-gate">
    <div class="pad">
      <p class="kicker">Kullanım bildirimi</p>
      <h2 class="ai-gate-title">${esc(notice.title)}</h2>
      <p class="muted">${esc(notice.intro)}</p>
      <div class="ai-sections">${notice.sections.map(section => `
        <article class="ai-section"><h3>${esc(section.title)}</h3><p>${esc(section.text)}</p></article>`).join('')}</div>
      <form class="stack mt" data-form="ai-consent" data-version="${esc(notice.version)}">
        <label class="switch">
          <input type="checkbox" name="accept">
          <span class="switch-ui" aria-hidden="true"></span>
          <span><strong>Asistanı kullanmayı seçiyorum.</strong>
            <small>Bu tercih diğer okul hizmetlerinin hukuki dayanağı değildir. İstediğim zaman Asistan sayfasındaki düğmeyle geri çekebilirim; öğrenci tercihi veli/yasal temsilci izni yerine geçmez.</small></span>
        </label>
        <p class="form-error" data-error role="alert"></p>
        <div class="form-actions"><button class="btn primary lg" type="submit">Asistanı kullanmaya başla</button></div>
      </form>
    </div>
  </section>`;

FORMS['ai-consent'] = async form => {
  if (!form.querySelector('[name=accept]').checked) throw new Error('Devam etmek için bildirimi kabul kutusunu işaretleyin.');
  await api('/ai/consent', { method: 'POST', body: { version: form.dataset.version } });
  toast('Teşekkürler. Asistanı kullanabilirsiniz.');
  refresh();
};

ACTIONS['ai-notice'] = async () => {
  const status = await api('/ai/status');
  openModal(status.notice.title, `<div class="ai-sections">${status.notice.sections.map(section => `
    <article class="ai-section"><h3>${esc(section.title)}</h3><p>${esc(section.text)}</p></article>`).join('')}</div>`, { wide: true });
};

ACTIONS['ai-consent-withdraw'] = async () => {
  const yes = await confirmDialog('Asistan iznini geri çek', 'Gelecekteki yapay zekâ istekleri durdurulur. Önceden kaydedilmiş sohbetler otomatik silinmez; isterseniz sohbetleri ayrıca silebilirsiniz.');
  if (!yes) return;
  await api('/ai/consent', { method: 'DELETE' });
  toast('Asistan izni geri çekildi');
  refresh();
};

ACTIONS['ai-suggest'] = el => {
  const input = document.querySelector('form[data-form=ai-chat] [name=message]');
  if (!input) return;
  input.value = el.dataset.text;
  input.focus();
};

ACTIONS['ai-new'] = () => setQuery('asistan', {});

async function streamAiMessage(message, conversationId, onDelta) {
  const res = await fetch(apiUrl('/ai/chat/stream'), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, conversationId }),
  });
  if (!res.ok || !res.body) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Asistan şu an yanıt veremiyor.');
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let done = null;
  for (;;) {
    const { value, done: finished } = await reader.read();
    if (finished) break;
    buffer += decoder.decode(value, { stream: true });
    let cut = buffer.indexOf('\n\n');
    while (cut >= 0) {
      const block = buffer.slice(0, cut);
      buffer = buffer.slice(cut + 2);
      cut = buffer.indexOf('\n\n');
      const event = (block.match(/^event: (.+)$/m) || [])[1];
      const dataLine = block.match(/^data: (.+)$/m);
      const data = dataLine ? JSON.parse(dataLine[1]) : {};
      if (event === 'delta') onDelta(data.text);
      else if (event === 'error') throw new Error(data.message);
      else if (event === 'done') done = data;
    }
  }
  if (!done) throw new Error('Yanıt tamamlanamadı. Lütfen tekrar deneyin.');
  return done;
}

// Sohbet geçmişi kalıcı olarak silinir (mesajlarıyla birlikte); kullanıcı onayı alınır.
ACTIONS['ai-del-conv'] = async el => {
  const yes = await confirmDialog('Sohbeti sil', 'Bu sohbet ve içindeki tüm mesajlar kalıcı olarak silinecek. Bu işlem geri alınamaz.');
  if (!yes) return;
  await api(`/ai/conversations/${el.dataset.id}`, { method: 'DELETE' });
  toast('Sohbet silindi');
  setQuery('asistan', {});
};
ACTIONS['page-ai-logs'] = el => setQuery('asistan', { ...parseHash().params, page: el.dataset.page });

// Mesajı akış (SSE) ile gönderir: yanıt parça parça gelir ve balonda Markdown olarak biçimlenir.
FORMS['ai-chat'] = async form => {
  const input = form.querySelector('[name=message]');
  const message = input.value.trim();
  const conversationId = val(form, 'conversationId') || null;
  if (!message) return;
  input.value = '';
  const box = document.querySelector('#aiMsgs');
  let userBubble = null;
  let pending = null;
  if (box) {
    box.querySelector('.ai-intro')?.remove();
    box.insertAdjacentHTML('beforeend', aiBubble('user', message));
    userBubble = box.lastElementChild;
    box.insertAdjacentHTML('beforeend', '<div class="bubble ai is-typing"><span class="who">Okulum Asistanı</span><div class="md"><span class="typing" aria-label="Yazıyor"><i></i><i></i><i></i></span></div></div>');
    pending = box.lastElementChild;
    box.scrollTop = box.scrollHeight;
  }
  let reply = '';
  let done = null;
  try {
    const md = pending?.querySelector('.md');
    done = await streamAiMessage(message, conversationId, text => {
      reply += text;
      if (md) { md.innerHTML = renderMarkdown(reply); box.scrollTop = box.scrollHeight; }
    });
  } catch (error) {
    pending?.remove();
    userBubble?.remove();
    input.value = message;
    throw error;
  }
  if (!conversationId) { setQuery('asistan', { c: done.conversationId }); return; }
  pending?.classList.remove('is-typing');
  const status = await api('/ai/status');
  const remain = document.querySelector('#aiRemain');
  if (remain) remain.textContent = `Bugün kalan soru: ${status.remaining} / ${status.limit}`;
};

const STUDY_TOPICS = {
  Fizik: [
    ['Hareket ve kuvvet', 'Sürat, ivme ve Newton yasalarını ilişkilendir.'],
    ['İş, güç ve enerji', 'Enerji türlerini ve dönüşümlerini keşfet.'],
    ['Basınç ve kaldırma kuvveti', 'Katı, sıvı ve gaz basıncını karşılaştır.'],
    ['Elektrik devreleri', 'Akım, gerilim ve direnç arasındaki bağı kur.'],
    ['Dalgalar ve ses', 'Dalga özelliklerini ve sesin yayılmasını incele.'],
    ['Işık ve optik', 'Yansıma, kırılma ve mercekleri özetle.'],
  ],
  Kimya: [
    ['Atom ve periyodik sistem', 'Atom yapısından elementlerin sınıflandırılmasına ilerle.'],
    ['Kimyasal bağlar', 'İyonik ve kovalent bağların nasıl oluştuğunu gör.'],
    ['Maddenin hâlleri', 'Tanecik modeliyle hâl değişimlerini açıkla.'],
    ['Asitler ve bazlar', 'Özellikleri, pH değerini ve günlük örnekleri karşılaştır.'],
    ['Kimyasal tepkimeler', 'Tepkime türlerini ve denkleştirmeyi özetle.'],
    ['Karışımlar', 'Homojen ve heterojen karışımları ayırma yöntemleriyle eşleştir.'],
  ],
  Edebiyat: [
    ['Şiir bilgisi', 'Ölçü, uyak, nazım birimi ve şiir türlerini keşfet.'],
    ['Söz sanatları', 'Benzetme, kişileştirme ve diğer sanatları örnekle öğren.'],
    ['Hikâye ve roman', 'Olay, kişi, zaman, mekân ve anlatıcıyı incele.'],
    ['Edebî akımlar', 'Akımların dönemlerini ve belirgin özelliklerini karşılaştır.'],
    ['Anlatım biçimleri', 'Öyküleme, betimleme ve düşünceyi geliştirme yollarını ayır.'],
    ['Cümlede anlam', 'Anlam ilişkilerini ve cümle yorumlamayı çalış.'],
  ],
  Tarih: [
    ['Tarih ve zaman', 'Kronoloji, kaynaklar ve tarihî bilginin oluşumunu öğren.'],
    ['İlk Çağ uygarlıkları', 'Uygarlıkları bulundukları bölge ve katkılarıyla tanı.'],
    ['İlk Türk devletleri', 'Yönetim, toplum ve kültür özelliklerini bir araya getir.'],
    ['Osmanlı’nın kuruluşu', 'Kuruluş sürecini ve büyümeyi etkileyen koşulları incele.'],
    ['Kurtuluş Savaşı', 'Hazırlık döneminden askerî başarılara uzanan süreci izle.'],
    ['Cumhuriyet ve inkılaplar', 'Yenilikleri amaçları ve etkileriyle ilişkilendir.'],
  ],
};

async function pageZihinHaritasi(subject) {
  const status = await api('/ai/status');
  const header = head(`${subject} zihin haritası`, 'Konu başlığını ve zorlandığın noktaları yaz; yapay zekâdan sana uygun çalışma içeriği iste.');
  if (!status.enabled) {
    return { html: `${header}${panel('Yapay zekâ', '', empty('Asistan henüz etkin değil', 'Okul yöneticisi asistanı etkinleştirmek için yapay zekâ anahtarını tanımlamalı.'))}` };
  }
  if (!status.accepted) return { html: `${header}${aiConsentView(status.notice)}` };

  return { html: `
    ${header}
    <div class="ai-banner" role="note">
      <span>${icon('check')}<span>Bu içerikler Asistan üzerinden oluşturulur ve sohbet geçmişine kaydedilir. Kişisel bilgi yazmayın.</span></span>
      <a class="link" href="#/asistan">Asistanı aç</a>
    </div>
    <section class="panel study-panel">
      <div class="pad">
        <form class="stack" data-form="study-ai" data-subject="${esc(subject)}">
          <fieldset class="study-topics">
            <legend>Bir konu seç <small>· hazır başlıklardan birine dokun</small></legend>
            <div class="study-topic-list" role="group" aria-label="${esc(subject)} konu başlıkları">
              ${STUDY_TOPICS[subject].map(([topic, detail]) => `<button class="study-topic" type="button" data-action="study-topic" data-topic="${esc(topic)}" aria-pressed="false"><strong>${esc(topic)}</strong><small>${esc(detail)}</small></button>`).join('')}
            </div>
          </fieldset>
          <label class="field"><span>Konu başlığı</span>
            <input name="topic" data-input="study-topic" maxlength="160" placeholder="Yukarıdan seç veya kendi konunu yaz" required>
          </label>
          <fieldset class="study-formats">
            <legend>Nasıl çalışalım?</legend>
            <input type="hidden" name="format" value="map">
            <div class="study-format-list" role="group" aria-label="Çalışma içeriği türü">
              <button class="study-format" type="button" data-action="study-format" data-format="map" aria-pressed="true"><strong>Zihin haritası</strong><small>Konuyu dallara ayır</small></button>
              <button class="study-format" type="button" data-action="study-format" data-format="quiz" aria-pressed="false"><strong>Test</strong><small>5 çoktan seçmeli soru</small></button>
              <button class="study-format" type="button" data-action="study-format" data-format="open" aria-pressed="false"><strong>Açık uçlu</strong><small>Yorumlama soruları</small></button>
              <button class="study-format" type="button" data-action="study-format" data-format="all" aria-pressed="false"><strong>Hepsi</strong><small>Harita ve sorular</small></button>
            </div>
          </fieldset>
          <label class="field"><span>En çok zorlandığım nokta <small>(isteğe bağlı)</small></span>
            <textarea name="weakness" maxlength="500" placeholder="Örn. kuvvetleri ayırt etmekte zorlanıyorum"></textarea>
          </label>
          <p class="form-error" data-error role="alert"></p>
          <div class="form-actions"><button class="btn primary" type="submit">${icon('spark')}<span>Çalışma içeriği oluştur</span></button></div>
        </form>
      </div>
    </section>
    <section class="panel study-result" id="studyResult" aria-live="polite">
      <div class="pad"><p class="muted">Oluşturduğun içerik burada görünecek.</p></div>
    </section>` };
}

ACTIONS['study-topic'] = el => {
  const form = el.closest('form[data-form="study-ai"]');
  const input = form?.querySelector('[name=topic]');
  if (!input) return;
  input.value = el.dataset.topic;
  form.querySelectorAll('.study-topic').forEach(button => button.setAttribute('aria-pressed', String(button === el)));
  input.focus();
};

INPUTS['study-topic'] = el => {
  el.form?.querySelectorAll('.study-topic').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.topic === el.value.trim()));
  });
};

ACTIONS['study-format'] = el => {
  const form = el.closest('form[data-form="study-ai"]');
  const input = form?.querySelector('[name=format]');
  if (!input) return;
  input.value = el.dataset.format;
  form.querySelectorAll('.study-format').forEach(button => button.setAttribute('aria-pressed', String(button === el)));
};

FORMS['study-ai'] = async form => {
  const subjectName = form.dataset.subject;
  const topic = val(form, 'topic').trim();
  const weakness = val(form, 'weakness').trim();
  const format = val(form, 'format');
  if (!Object.prototype.hasOwnProperty.call(STUDY_TOPICS, subjectName)) throw new Error('Geçerli bir ders sayfası açın.');
  if (!topic) throw new Error('Çalışmak istediğin konuyu yaz.');

  const formatPrompts = {
    map: 'Yalnızca bu konuya odaklanan bir zihin haritası hazırla. Markdown başlıkları ve iç içe maddelerle ana kavramı, temel dalları, önemli ilişkileri ve kısa örnekleri göster.',
    quiz: 'Konuya uygun 5 çoktan seçmeli soru hazırla. Her soruda A-D seçenekleri bulunsun; en sonda cevap anahtarı ve kısa açıklamalar ver.',
    open: 'Konuya uygun 5 açık uçlu soru hazırla. Soruları kolaydan zora sırala; en sonda kısa cevap ipuçları ver.',
    all: 'Önce Markdown başlıkları ve iç içe maddelerle zihin haritası, sonra 5 çoktan seçmeli soru ve cevap anahtarı, son olarak 3 açık uçlu soru ve kısa cevap ipuçları hazırla.',
  };
  if (!formatPrompts[format]) throw new Error('Geçerli bir çalışma biçimi seçin.');
  const message = [
    `Ders: ${subjectName}`,
    `Konu: ${topic}`,
    weakness ? `Özellikle zorlandığım nokta: ${weakness}` : '',
    formatPrompts[format],
    'Türkçe, anlaşılır ve öğrencinin kendi öğrenmesini destekleyecek şekilde yanıtla. Bilmediğin bilgileri uydurma.',
  ].filter(Boolean).join('\n');

  const result = document.getElementById('studyResult');
  const conversationId = result.dataset.conversationId || null;
  result.innerHTML = '<div class="pad"><p class="muted" role="status">İçerik hazırlanıyor…</p></div>';
  let reply = '';
  try {
    const done = await streamAiMessage(message, conversationId, text => {
      reply += text;
      result.innerHTML = `<div class="pad study-answer ${format === 'map' || format === 'all' ? 'is-map' : ''}"><div class="md">${renderMarkdown(reply)}</div></div>`;
    });
    result.dataset.conversationId = done.conversationId;
    result.innerHTML = `<div class="pad study-answer ${format === 'map' || format === 'all' ? 'is-map' : ''}">
      <div class="study-result-head"><h2>${esc(subjectName)} · ${esc(topic)}</h2><a class="btn ghost sm" href="#/asistan?c=${esc(done.conversationId)}">Sohbette devam et</a></div>
      <div class="md">${renderMarkdown(reply)}</div>
    </div>`;
  } catch (error) {
    result.innerHTML = '<div class="pad"><p class="muted">Yanıt alınamadı. Formdaki hata mesajını kontrol edip tekrar deneyebilirsin.</p></div>';
    throw error;
  }
};

async function pageAsistan(params) {
  const status = await api('/ai/status');
  const principal = state.me.role === 'principal';
  const logsView = principal && params.view === 'logs';
  const actions = `${principal
    ? `<a class="btn ghost" href="#/asistan${logsView ? '' : '?view=logs'}">${logsView ? '← Sohbetlerim' : 'Sohbet kayıtları'}</a>`
    : ''}${status.accepted ? '<button class="btn ghost" type="button" data-action="ai-consent-withdraw">Asistan iznini geri çek</button>' : ''}`;
  const header = head('Okulum Asistanı', 'Site kullanımı, ders konuları ve öğretim fikirleri için yardımcı. Ödevlerin cevabını vermez, yönlendirir.', actions);

  if (logsView) return aiLogsView(header, params);
  if (!status.enabled) {
    return { html: `${header}${panel('Asistan', '', empty('Asistan henüz etkin değil', 'Okul yöneticisi asistanı etkinleştirmek için yapay zekâ anahtarını tanımlamalı.'))}` };
  }
  if (!status.accepted) return { html: `${header}${aiConsentView(status.notice)}` };

  const { conversations } = await api('/ai/conversations');
  const activeId = params.c && conversations.some(c => c.id === params.c) ? params.c : null;
  const detail = activeId ? await api(`/ai/conversations/${activeId}/messages`) : null;
  const suggestions = AI_SUGGESTIONS[state.me.role] || AI_SUGGESTIONS.student;
  const intro = `<div class="bubble ai ai-intro"><span class="who">Okulum Asistanı</span><p>${esc(AI_INTRO[state.me.role] || AI_INTRO.student)}</p></div>`;
  const messages = detail ? detail.messages.map(m => aiBubble(m.role, m.content, m.createdAt)).join('') : intro;

  return { html: `
    ${header}
    <div class="ai-banner" role="note">
      <span>${icon('check')}<span>Bu sohbet kaydedilir ve 180 gün sonra silinir. Kişisel bilgi yazmayın.</span></span>
      <button class="link" type="button" data-action="ai-notice">Bildirimi oku</button>
    </div>
    <section class="chat">
      <div>
        <div class="room-head"><div><strong>Sohbetlerim</strong><small class="muted">${conversations.length} sohbet</small></div>
          <button class="btn ghost sm" type="button" data-action="ai-new">${icon('plus')}<span>Yeni</span></button></div>
        <ul class="conv-list">${conversations.map(c => `
          <li><a class="conv ${c.id === activeId ? 'active' : ''}" href="#/asistan?c=${esc(c.id)}">
            <span class="avatar sm">AI</span>
            <span class="conv-copy"><strong>${esc(c.title)}</strong><small>${c.messageCount} mesaj · ${esc(fmtDate(c.updatedAt))}</small></span>
          </a>${c.id === activeId ? `<button class="icon-btn sm conv-del" type="button" data-action="ai-del-conv" data-id="${esc(c.id)}" aria-label="Sohbeti sil" title="Sohbeti sil">${icon('trash')}</button>` : ''}</li>`).join('') || `<li class="empty-inline">Henüz sohbet yok</li>`}</ul>
      </div>
      <div class="room">
        <div class="room-head">
          <span class="avatar sm">AI</span>
          <div><strong>Okulum Asistanı</strong><small class="muted" id="aiRemain">Bugün kalan soru: ${status.remaining} / ${status.limit}</small></div>
        </div>
        <div class="room-body" id="aiMsgs">${messages}</div>
        ${activeId ? '' : `<div class="ai-chips">${suggestions.map(text => `<button class="ai-chip" type="button" data-action="ai-suggest" data-text="${esc(text)}">${esc(text)}</button>`).join('')}</div>`}
        <form class="composer" data-form="ai-chat">
          <input type="hidden" name="conversationId" value="${esc(activeId || '')}">
          <input name="message" maxlength="2000" placeholder="Sorunuzu yazın…" autocomplete="off" required aria-label="Asistana soru">
          <button class="btn primary" type="submit">${icon('send')}<span>Gönder</span></button>
        </form>
        <p class="ai-foot muted small">Asistan hata yapabilir. Önemli konularda öğretmeninize danışın.</p>
      </div>
    </section>` };
}

async function aiLogsView(header, params) {
  const page = Math.max(1, Number(params.page) || 1);
  const { conversations, total, size } = await api(`/ai/logs?page=${page}&size=25`);
  const activeId = params.c && conversations.some(c => c.id === params.c) ? params.c : null;
  const detail = activeId ? await api(`/ai/conversations/${activeId}/messages`) : null;
  return { html: `
    ${header}
    <div class="ai-banner" role="note"><span>${icon('check')}<span>Sohbetler salt okunur gösterilir. Her görüntüleme denetim kaydına yazılır.</span></span></div>
    <section class="chat">
      <div>
        <ul class="conv-list">${conversations.map(c => `
          <li><a class="conv ${c.id === activeId ? 'active' : ''}" href="#/asistan?view=logs&c=${esc(c.id)}">
            <span class="avatar sm ${tone(c.userRole)}">${esc(initials(c.userName))}</span>
            <span class="conv-copy"><strong>${esc(c.userName)} · ${esc(ROLE[c.userRole] || '')}</strong>
              <small>${esc(c.title)} · ${c.messageCount} mesaj</small></span>
          </a></li>`).join('') || `<li class="empty-inline">Kayıt yok</li>`}</ul>
        ${pager(total, page, size, 'page-ai-logs')}
      </div>
      <div class="room">
        ${detail
          ? `<div class="room-head"><div><strong>${esc(detail.conversation.title)}</strong><small class="muted">${esc(detail.conversation.userName)} · salt okunur</small></div></div>
             <div class="room-body">${detail.messages.map(m => aiBubble(m.role, m.content, m.createdAt)).join('')}</div>`
          : empty('Bir sohbet seçin', 'Soldaki listeden bir sohbet seçerek içeriğini görebilirsiniz.')}
      </div>
    </section>` };
}

// ---------- Grafikler (CSS çubukları) ----------
const barRows = (items, { suffix = '%', emptyText = 'Veri yok' } = {}) => items.length
  ? `<div class="bar-rows">${items.map(item => `
      <div class="bar-row">
        <span class="bar-label" title="${esc(item.label)}">${esc(item.label)}</span>
        <div class="bar-track" role="img" aria-label="${esc(item.label)}: ${esc(item.value ?? 0)}${suffix}"><i data-w="${Math.max(0, Math.min(100, Number(item.value) || 0))}"></i></div>
        <b class="bar-value">${item.value === null || item.value === undefined ? '—' : `${esc(item.value)}${suffix}`}</b>
      </div>`).join('')}</div>`
  : `<p class="muted small">${esc(emptyText)}</p>`;

const distributionRows = bins => {
  const max = Math.max(1, ...bins.map(b => b.count));
  return `<div class="dist">${bins.map(b => `
    <div class="dist-col"><div class="dist-bar"><i data-h="${Math.round((b.count / max) * 100)}"></i></div>
      <b>${b.count}</b><span>${esc(b.label)}</span></div>`).join('')}</div>`;
};

// ---------- Veli ----------
async function pageParentOverview() {
  const { children } = await api('/parent/children');
  const cards = children.map(c => {
    const rate = pct(c.present, c.total);
    return `<a class="child-card" href="#/cocuklar?id=${esc(c.id)}">
      <span class="avatar green">${esc(initials(c.name))}</span>
      <div><strong>${esc(c.name)}</strong><small class="muted">${esc(c.className || 'Sınıfsız')} · ${esc(c.studentNo || '')}</small></div>
      <span class="child-rate">${rate === null ? 'Devam yok' : `%${rate} devam`}</span>
    </a>`;
  }).join('');
  return { html: `
    ${head(`Merhaba, ${firstName(state.me.name)}`, 'Çocuklarınızın ödev, not ve devam durumunu buradan izleyin.')}
    ${children.length ? `<div class="child-grid">${cards}</div>`
      : panel('Çocuklarım', '', empty('Bağlı öğrenci yok', 'Okul müdürünüz hesabınıza çocuğunuzu bağladığında burada görünür.'))}
    ${panel('Hızlı erişim', '', quick([['#/cocuklar', 'Çocuklarım', 'user'], ['#/messages', 'Mesajlar', 'chat'], ['#/dil', 'Dil Laboratuvarı', 'globe'], ['#/takvim', 'Takvim', 'calendar'], ['#/izin', 'İzin defteri', 'file'], ['#/asistan', 'Asistan', 'spark']]))}` };
}

async function pageCocuklar(params) {
  const { children } = await api('/parent/children');
  if (!children.length) return { html: `${head('Çocuklarım')}${panel('Çocuklarım', '', empty('Bağlı öğrenci yok', 'Okul müdürünüz çocuğunuzu hesabınıza bağladığında burada görünür.'))}` };
  const childId = children.some(c => c.id === params.id) ? params.id : children[0].id;
  const data = await api(`/parent/children/${childId}`);
  const behavior = await api(`/behavior/student/${childId}`);
  const sharedNotes = (await api(`/student-notes?studentId=${childId}`)).notes;
  const switcher = children.length > 1
    ? `<select data-change="childSwitch" aria-label="Çocuk seç">${children.map(c => `<option value="${esc(c.id)}" ${c.id === childId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>` : '';
  const grades = data.grades.subjects.map(sub => ({ label: sub.subjectName, value: sub.average }));
  const attendance = data.attendance.subjects.map(sub => ({ label: sub.subjectName, value: pct(sub.present, sub.total) }));
  const assignmentRows = data.assignments.map(a => `<tr>
    <td><strong>${esc(a.title)}</strong><small class="cell-note">${esc(a.subjectName)}</small></td>
    <td>${esc(fmtDate(a.dueAt))}</td>
    <td>${a.grade ? badge(`Not: ${a.grade}`, 'ok') : a.submittedAt ? badge('Teslim edildi') : isPast(a.dueAt) ? badge('Teslim yok', 'danger') : badge('Bekliyor', 'warn')}</td>
    <td><small>${esc(a.feedback || '')}</small></td></tr>`).join('');
  const quizRows = data.quizzes.map(z => `<tr>
    <td><strong>${esc(z.title)}</strong><small class="cell-note">${esc(z.subjectName)}</small></td>
    <td>${z.submittedAt ? `${z.score} / ${z.maxScore}` : '—'}</td>
    <td>${z.submittedAt ? badge('Tamamlandı', 'ok') : isPast(z.closesAt) ? badge('Girilmedi', 'danger') : badge('Açık', 'warn')}</td></tr>`).join('');
  const en = data.englishProgress || { xp: 0, streak: 0, completedLessons: 0, units: {} };
  const lab = data.labProgress || { total: 0, items: [] };
  const enUnitList = Object.entries(en.units || {});
  const enUnitsHtml = enUnitList.length
    ? `<div class="en-unit-badges">${enUnitList.map(([, u]) => {
        const best = Number(u.best) || 0;
        return badge(`${u.title || 'Ünite'} · %${best} (${u.done || 0} ders)`, best >= 80 ? 'ok' : best >= 50 ? 'warn' : 'neutral');
      }).join('')}</div>`
    : '<p class="muted small">Henüz dil ünitesi tamamlanmadı.</p>';
  return { html: `
    ${head(data.child.name, `${data.child.className || 'Sınıfsız'} · ${data.child.studentNo || ''}`,
      `${switcher}<a class="btn ghost" href="#/messages">${icon('chat')}<span>Öğretmene yaz</span></a><a class="btn ghost" href="#/karne?id=${esc(childId)}">Karne</a>`)}
    <div class="stats">
      ${stat('Devam · 30 gün', data.attendance.recent.length ? `%${pct(data.attendance.subjects.reduce((x, y) => x + y.present, 0), data.attendance.subjects.reduce((x, y) => x + y.total, 0)) ?? 0}` : '—', 'Tüm derslerde', 'check')}
      ${stat('Genel ortalama', data.grades.subjects.length ? `${Math.round(data.grades.subjects.reduce((x, y) => x + y.average, 0) / data.grades.subjects.length)}` : '—', 'Notlardan hesaplanır', 'chart')}
      ${stat('Teslim', data.assignments.filter(a => a.submittedAt).length, `${data.assignments.length} ödevden`, 'file')}
    </div>
    <div class="two-col">
      ${panel('Derslere göre not', '', `<div class="pad">${barRows(grades, { emptyText: 'Henüz not yok' })}</div>`)}
      ${panel('Derslere göre devam', '', `<div class="pad">${barRows(attendance, { emptyText: 'Henüz yoklama yok' })}</div>`)}
    </div>
    ${panel('Dil ve Laboratuvar İlerlemesi', `${en.xp || 0} XP · ${en.completedLessons || 0} dil dersi · ${lab.total || 0} laboratuvar`, `<div class="pad stack">
      <div class="en-child-summary">
        <span><strong>Düzey:</strong> ${en.gradeLevel ? `${en.gradeLevel}. Sınıf` : 'Belirtilmedi'}</span>
        <span><strong>Seri:</strong> ${en.streak || 0} gün</span>
        ${en.lastActive ? `<span><strong>Son çalışma:</strong> ${esc(fmtDate(en.lastActive, { time: false }))}</span>` : ''}
        <a class="btn ghost sm" href="#/dil">Ayrıntılı ilerleme</a>
      </div>
      ${enUnitsHtml}
    </div>`)}
    ${panel('Davranış ve gözlemler', `${behavior.total > 0 ? '+' : ''}${behavior.total} puan`, `<div class="pad stack">
      <div class="badge-row">${behavior.badges.map(b => `<span class="badge-pill">${esc(b)}</span>`).join('') || '<span class="muted small">Henüz rozet yok</span>'}</div>
      ${sharedNotes.length ? `<ul class="report-notes">${sharedNotes.map(n => `<li><small class="muted">${esc(fmtDate(n.createdAt))} · ${esc(n.teacherName || '')}</small><p>${esc(n.body)}</p></li>`).join('')}</ul>` : '<p class="muted small">Veliyle paylaşılan gözlem notu yok.</p>'}
    </div>`)}
    ${panel('Ödevler', `${data.assignments.length} ödev`, data.assignments.length
      ? `<div class="table-wrap"><table class="table"><thead><tr><th>Ödev</th><th>Son teslim</th><th>Durum</th><th>Öğretmen notu</th></tr></thead><tbody>${assignmentRows}</tbody></table></div>`
      : empty('Ödev yok', 'Çocuğunuzun sınıfına ödev verildiğinde burada görünür.'))}
    ${panel('Sınavlar', `${data.quizzes.length} sınav`, data.quizzes.length
      ? `<div class="table-wrap"><table class="table"><thead><tr><th>Sınav</th><th>Puan</th><th>Durum</th></tr></thead><tbody>${quizRows}</tbody></table></div>`
      : empty('Sınav yok', 'Yayınlanan sınavlar burada görünür.'))}` };
}
CHANGES.childSwitch = el => setQuery('cocuklar', { id: el.value });

// ---------- Sınavlar (öğretmen) ve Sınavlarım (öğrenci) ----------
const QUIZ_STATE = { 'yakında': 'Yakında', 'açık': 'Açık', 'kapandı': 'Kapandı' };

function fmtDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—';
  const s = Math.round(seconds);
  const m = Math.floor(s / 60);
  const rem = s % 60;
  if (!m) return `${rem} sn`;
  return rem ? `${m} dk ${rem} sn` : `${m} dk`;
}

async function pageSinavlar() {
  const { quizzes } = await api('/quizzes');
  const role = state.me.role;
  if (role === 'student') {
    const doneQuizzes = quizzes.filter(z => z.mine?.submittedAt);
    const openQuizzes = quizzes.filter(z => z.state === 'açık' && !z.mine?.submittedAt);
    const percents = doneQuizzes
      .filter(z => z.mine?.maxScore && z.mine.score !== null && z.mine.score !== undefined)
      .map(z => Math.round((z.mine.score / z.mine.maxScore) * 100));
    const avgPct = percents.length ? Math.round(percents.reduce((x, y) => x + y, 0) / percents.length) : null;
    const bestPct = percents.length ? Math.max(...percents) : null;

    const perfItems = doneQuizzes
      .filter(z => z.mine?.maxScore && z.mine.score !== null && z.mine.score !== undefined)
      .slice(0, 6)
      .map(z => ({
        id: z.id,
        title: z.title,
        subjectName: z.subjectName,
        myPercent: Math.round((z.mine.score / z.mine.maxScore) * 100),
        classAverage: z.averagePercent ?? null,
        isCurrent: false,
      }));

    const cards = quizzes.map(z => {
      const done = Boolean(z.mine?.submittedAt);
      const filterGroup = done ? 'done' : z.state === 'açık' ? 'open' : 'closed';
      const myPct = done && z.mine?.maxScore && z.mine.score !== null && z.mine.score !== undefined
        ? Math.round((z.mine.score / z.mine.maxScore) * 100)
        : null;
      const peerNote = done && z.averagePercent !== null && z.averagePercent !== undefined
        ? ` · Sınıf ort. %${z.averagePercent}`
        : '';
      return `<article class="card-item" data-quiz-card data-qgroup="${filterGroup}">
        <header class="card-head"><div><h3>${esc(z.title)}</h3><small class="muted">${esc(z.subjectName)} · ${z.questionCount} soru · ${z.timeLimitMinutes} dakika</small></div>
          ${badge(done ? 'Tamamlandı' : (QUIZ_STATE[z.state] || z.state), done ? 'ok' : z.state === 'açık' ? 'ok' : z.state === 'kapandı' ? 'neutral' : 'warn')}</header>
        <p class="small muted">Kapanış: ${esc(fmtDate(z.closesAt))}</p>
        ${done ? `<div class="feedback"><strong>Puanınız:</strong> ${z.mine.score !== null && z.mine.score !== undefined ? `${z.mine.score} / ${z.mine.maxScore}${myPct !== null ? ` (%${myPct})` : ''}${peerNote}` : 'Değerlendiriliyor'}</div>` : ''}
        <footer class="card-actions"><a class="btn ${z.state === 'açık' && !done ? 'primary' : 'ghost'} sm" href="#/sinav?id=${esc(z.id)}">${done ? 'Soru analizi ve sonuç' : z.state === 'açık' ? 'Sınava gir' : 'Ayrıntı'}</a></footer>
      </article>`;
    }).join('');

    const summaryPanel = perfItems.length
      ? panel(
          'Tamamlanan sınavlar · Karşılaştırmalı başarı',
          `${perfItems.length} tamamlanan test · Senin puanın ve sınıf ortalaması`,
          `<div class="pad stack">${quizComparativeChartSvg(perfItems, 'student', null, true)}</div>`,
        )
      : '';

    const toolbar = quizzes.length ? `<div class="toolbar quiz-list-toolbar">
      <div class="seg-tabs" role="tablist" aria-label="Sınav durumu filtresi">
        <button type="button" class="seg-tab on" data-action="sinavlar-filter" data-filter="all">Tümü (${quizzes.length})</button>
        <button type="button" class="seg-tab" data-action="sinavlar-filter" data-filter="done">Tamamlanan (${doneQuizzes.length})</button>
        <button type="button" class="seg-tab" data-action="sinavlar-filter" data-filter="open">Açık (${openQuizzes.length})</button>
      </div>
    </div>` : '';

    return { html: `${head('Sınavlarım', 'Açık sınavlara girin, tamamlanan testlerin soru analizlerini ve karşılaştırmalı başarı istatistiklerini inceleyin.')}
      <div class="stats stats-4">
        ${stat('Tamamlanan', `${doneQuizzes.length} / ${quizzes.length}`, 'Teslim edilen sınav ve test', 'check', 'ok')}
        ${stat('Başarı ortalaması', avgPct === null ? '—' : `%${avgPct}`, 'Tamamlanan sınavlarda', 'chart')}
        ${stat('En yüksek puan', bestPct === null ? '—' : `%${bestPct}`, 'Kişisel en iyi skor', 'star')}
        ${stat('Açık sınav', openQuizzes.length, 'Şu an çözülebilir', 'bolt', openQuizzes.length ? 'attention' : '')}
      </div>
      ${summaryPanel}
      ${toolbar}
      ${quizzes.length ? `<div class="cards" id="quizCardsList">${cards}</div>` : empty('Sınav yok', 'Öğretmeniniz sınav yayınladığında burada görünür.')}` };
  }

  const canCreate = role === 'teacher' && state.teaching.length > 0;
  const completedQuizzes = quizzes.filter(z => z.submittedCount > 0 || z.state === 'kapandı');
  const withAvg = quizzes.filter(z => z.submittedCount > 0 && z.averagePercent !== null && z.averagePercent !== undefined);
  const overallAvg = withAvg.length ? Math.round(withAvg.reduce((s, z) => s + z.averagePercent, 0) / withAvg.length) : null;
  const totalSubmissions = quizzes.reduce((s, z) => s + (z.submittedCount || 0), 0);
  const openCount = quizzes.filter(z => z.published && z.state === 'açık').length;

  const compareBars = withAvg.slice(0, 8).map(z => ({
    label: `${z.title} · ${z.className} (${z.submittedCount})`,
    value: z.averagePercent,
  }));

  const rows = quizzes.map(z => {
    const isCompleted = z.submittedCount > 0 || z.state === 'kapandı';
    const filterGroup = isCompleted ? 'done' : (z.published && z.state === 'açık') ? 'open' : 'other';
    return `<tr data-quiz-row data-qgroup="${filterGroup}">
      <td><strong>${esc(z.title)}</strong><small class="cell-note">${z.questionCount} soru · ${z.timeLimitMinutes} dk</small></td>
      <td>${esc(z.className)}<small class="cell-note">${esc(z.subjectName)}</small></td>
      <td>${esc(fmtDate(z.opensAt))}<small class="cell-note">kapanış ${esc(fmtDate(z.closesAt))}</small></td>
      <td>${z.published ? badge(QUIZ_STATE[z.state] || z.state, z.state === 'açık' ? 'ok' : z.state === 'kapandı' ? 'neutral' : 'warn') : badge('Taslak')}</td>
      <td><strong>${z.submittedCount}</strong>${z.averagePercent !== null && z.averagePercent !== undefined ? `<small class="cell-note">Ort. %${z.averagePercent}</small>` : ''}</td>
      <td class="row-actions">
        <a class="btn ${z.submittedCount > 0 ? 'primary' : 'ghost'} sm" href="#/sinav?id=${esc(z.id)}">${z.submittedCount > 0 ? 'Analiz ve istatistik' : 'Sonuçlar'}</a>${canCreate && z.published ? `<button class="btn ghost sm" type="button" data-action="live-create" data-id="${esc(z.id)}">Canlı başlat</button>` : ''}
        ${canCreate ? `<button class="btn ghost sm" type="button" data-action="quiz-toggle" data-id="${esc(z.id)}" data-published="${z.published}">${z.published ? 'Gizle' : 'Yayınla'}</button>
          <button class="icon-btn sm" type="button" data-action="quiz-delete" data-id="${esc(z.id)}" aria-label="Sınavı sil">${icon('trash')}</button>` : ''}
      </td></tr>`;
  }).join('');

  return { html: `${head('Sınavlar', 'Çoktan seçmeli ve açık uçlu sınavlar hazırlayın; tamamlanan testlerin soru analizlerini ve sınıf istatistiklerini inceleyin.',
      canCreate ? `<button class="btn primary" type="button" data-action="quiz-new">${icon('plus')}<span>Yeni sınav</span></button>` : '')}
    <div class="stats stats-4">
      ${stat('Tamamlanan / teslimli', completedQuizzes.length, `Toplam ${quizzes.length} sınavdan`, 'check', 'ok')}
      ${stat('Genel ortalama', overallAvg === null ? '—' : `%${overallAvg}`, 'Teslim alan sınavlarda', 'chart')}
      ${stat('Toplam katılım', totalSubmissions, 'Tüm sınavlardaki teslim', 'users')}
      ${stat('Açık sınav', openCount, 'Şu an aktif yayın', 'bolt')}
    </div>
    ${compareBars.length ? panel('Tamamlanan sınavlar · Sınıf ortalamaları', `${compareBars.length} sınav karşılaştırması`, `<div class="pad">${barRows(compareBars)}</div>`) : ''}
    <section class="panel">
      ${quizzes.length ? `<div class="toolbar">
        <div class="seg-tabs" role="tablist" aria-label="Sınav filtresi">
          <button type="button" class="seg-tab on" data-action="sinavlar-filter" data-filter="all">Tümü (${quizzes.length})</button>
          <button type="button" class="seg-tab" data-action="sinavlar-filter" data-filter="done">Tamamlanan (${completedQuizzes.length})</button>
          <button type="button" class="seg-tab" data-action="sinavlar-filter" data-filter="open">Açık (${openCount})</button>
        </div>
        <span class="muted small">Soru bazlı analiz ve şık dağılımı için <b>Analiz ve istatistik</b> bağlantısını açın.</span>
      </div>` : ''}
      ${quizzes.length
        ? `<div class="table-wrap"><table class="table"><thead><tr><th>Sınav</th><th>Sınıf · Ders</th><th>Zaman aralığı</th><th>Durum</th><th>Teslim · Ort.</th><th><span class="sr-only">İşlemler</span></th></tr></thead><tbody id="quizTableBody">${rows}</tbody></table></div>`
        : empty('Henüz sınav yok', canCreate ? 'İlk sınavınızı oluşturarak başlayın.' : 'Sınıfınız için sınav hazırlandığında burada görünür.')}
    </section>` };
}

ACTIONS['sinavlar-filter'] = el => {
  const filter = el.dataset.filter || 'all';
  el.closest('.seg-tabs')?.querySelectorAll('.seg-tab').forEach(btn => btn.classList.toggle('on', btn === el));
  document.querySelectorAll('[data-quiz-card], [data-quiz-row]').forEach(node => {
    node.hidden = filter !== 'all' && node.dataset.qgroup !== filter;
  });
};

function quizQuestionBlock() {
  const uid = Math.random().toString(36).slice(2, 8);
  return `<div class="quiz-q" data-kind="choice">
    <div class="quiz-q-head"><strong class="qno">Soru</strong>
      <button class="icon-btn sm" type="button" data-action="quiz-save-bank" title="Bankaya kaydet" aria-label="Soruyu soru bankasına kaydet">${icon('star')}</button>
      <button class="icon-btn sm" type="button" data-action="quiz-remove-q" aria-label="Soruyu kaldır">${icon('close')}</button></div>
    <label class="field"><span>Soru türü</span><select name="kind" data-change="quizKind">
      <option value="choice">Çoktan seçmeli</option><option value="text">Açık uçlu (elle puanlanır)</option></select></label>
    <label class="field"><span>Soru metni</span><textarea name="qtext" rows="2" maxlength="1000" required></textarea></label>
    <label class="field"><span>Görsel (isteğe bağlı)</span><input name="qimage" type="file" accept="image/png,image/jpeg">
      <small>JPG veya PNG, en fazla 5 MB. Canlı yarışmada görsel öğretmen ekranında gösterilir.</small></label>
    <div class="quiz-opts">${[0, 1, 2, 3].map(i => `<label class="quiz-opt">
      <input type="radio" name="correct-${uid}" value="${i}" ${i === 0 ? 'checked' : ''} aria-label="Doğru cevap ${i + 1}">
      <input name="opt" maxlength="300" placeholder="${i < 2 ? 'Seçenek' : 'İsteğe bağlı seçenek'} ${i + 1}">
    </label>`).join('')}</div>
    <div class="grid-2">
      <label class="field"><span>Puan</span><select name="points">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => `<option value="${v}">${v}</option>`).join('')}</select></label>
      <label class="field"><span>Süre (canlı yarışma)</span><select name="time">${[5, 10, 15, 20, 30, 45, 60, 90, 120].map(v => `<option value="${v}" ${v === 20 ? 'selected' : ''}>${v} sn</option>`).join('')}</select></label>
    </div>
  </div>`;
}

function renumberQuestions() {
  document.querySelectorAll('#quizQuestions .quiz-q').forEach((block, i) => { block.querySelector('.qno').textContent = `Soru ${i + 1}`; });
}

function quizForm() {
  const pairs = state.teaching.map(t => ({ value: `${t.classId}|${t.subjectId}`, label: `${t.className} · ${t.subjectName}` }));
  const now = new Date();
  const open = new Date(now.getTime() - 60000), close = new Date(now.getTime() + 7 * 86400000);
  return `<form class="stack" data-form="quiz-create">
    <div class="grid-2">
      <label class="field"><span>Sınav adı</span><input name="title" required minlength="2" maxlength="160" placeholder="Örn. Kesirler kısa sınavı"></label>
      <label class="field"><span>Sınıf ve ders</span><select name="pair" required>${pairs.map(p => `<option value="${esc(p.value)}">${esc(p.label)}</option>`).join('')}</select></label>
    </div>
    <div class="grid-2">
      <label class="field"><span>Açılış</span><input name="opensAt" type="datetime-local" required value="${esc(toLocalInput(open.toISOString()))}"></label>
      <label class="field"><span>Kapanış</span><input name="closesAt" type="datetime-local" required value="${esc(toLocalInput(close.toISOString()))}"></label>
    </div>
    <div class="grid-2">
      <label class="field"><span>Süre (dakika)</span><input name="timeLimitMinutes" type="number" min="1" max="240" value="20" required></label>
      <label class="switch switch-line"><input type="checkbox" name="published"><span class="switch-ui" aria-hidden="true"></span><span><strong>Hemen yayınla</strong><small>Kapalıysa taslak olarak kaydedilir.</small></span></label>
    </div>
    <h3 class="sub-title">Sorular</h3>
    <details class="ai-box">
      <summary><span>Yapay zekâ ile soru taslağı</span><small>Konuyu yazın, sorular taslak olarak eklensin. Kaydetmeden önce kontrol edin.</small></summary>
      <div class="ai-box-body">
        <label class="field"><span>Konu</span><input name="aiTopic" maxlength="200" placeholder="Örn. Kesirlerde toplama ve çıkarma"></label>
        <label class="field"><span>Örnek soru (isteğe bağlı)</span><textarea name="aiExample" rows="2" maxlength="800" placeholder="Tarzı göstermek için bir soru yazabilirsiniz"></textarea></label>
        <div class="grid-2">
          <label class="field"><span>Soru sayısı</span><select name="aiCount">${[3, 5, 8, 10].map(n => `<option value="${n}" ${n === 5 ? 'selected' : ''}>${n} soru</option>`).join('')}</select></label>
          <label class="switch switch-line"><input type="checkbox" name="aiImages"><span class="switch-ui" aria-hidden="true"></span><span><strong>Gerekirse şekil ekle</strong><small>Geometri ve fen soruları için basit bir şekil üretilir.</small></span></label>
        </div>
        <button class="btn ghost" type="button" data-action="quiz-ai-run">${icon('spark')}<span>Taslağı oluştur</span></button>
      </div>
    </details>
    ${bankPullBox()}
    <div id="quizQuestions">${quizQuestionBlock()}</div>
    <button class="btn ghost" type="button" data-action="quiz-bank-add">${icon('download')}<span>Seçili soruları sınava ekle</span></button>
    <button class="btn ghost" type="button" data-action="quiz-add-q">${icon('plus')}<span>Soru ekle</span></button>
    <label class="switch switch-line"><input type="checkbox" name="shuffleOptions"><span class="switch-ui" aria-hidden="true"></span><span><strong>Seçenekleri karıştır</strong><small>Her öğrenciye şıklar farklı sırada gösterilir. Puanlama değişmez.</small></span></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Sınavı kaydet</button></div>
  </form>`;
}

ACTIONS['quiz-new'] = () => { openModal('Yeni sınav', quizForm(), { wide: true }); renumberQuestions(); };
ACTIONS['quiz-add-q'] = () => {
  const box = document.querySelector('#quizQuestions');
  if (box.querySelectorAll('.quiz-q').length >= 50) throw new Error('Bir sınavda en fazla 50 soru olabilir.');
  box.insertAdjacentHTML('beforeend', quizQuestionBlock());
  renumberQuestions();
  box.lastElementChild.querySelector('textarea')?.focus();
};
ACTIONS['quiz-remove-q'] = el => {
  const blocks = document.querySelectorAll('#quizQuestions .quiz-q');
  if (blocks.length <= 1) throw new Error('Sınavda en az bir soru olmalı.');
  el.closest('.quiz-q').remove();
  renumberQuestions();
};

// Yapay zekâ taslağını form alanlarına yerleştirir; görseller PNG olarak eklenir
async function fillQuizDrafts(questions) {
  const box = document.querySelector('#quizQuestions');
  box.innerHTML = '';
  for (const draft of questions) {
    box.insertAdjacentHTML('beforeend', quizQuestionBlock());
    const block = box.lastElementChild;
    block.querySelector('[name=qtext]').value = draft.text;
    const rows = [...block.querySelectorAll('.quiz-opt')];
    rows.forEach((row, index) => {
      row.querySelector('input[name=opt]').value = draft.options[index] ?? '';
    });
    const radio = rows[draft.correctIndex]?.querySelector('input[type=radio]');
    if (radio) radio.checked = true;
    if (draft.svg) {
      const file = await svgToPngFile(draft.svg);
      if (file) {
        const transfer = new DataTransfer();
        transfer.items.add(file);
        block.querySelector('[name=qimage]').files = transfer.files;
      }
    }
  }
  renumberQuestions();
}

// SVG'yi sınav görseli için PNG'ye çevirir (veri adresi üzerinden; dış kaynak yüklenmez)
function svgToPngFile(svg) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 600;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 800, 600);
      ctx.drawImage(img, 0, 0, 800, 600);
      canvas.toBlob(blob => resolve(blob ? new File([blob], 'soru-sekli.png', { type: 'image/png' }) : null), 'image/png');
    };
    img.onerror = () => resolve(null);
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  });
}

ACTIONS['quiz-ai-run'] = async el => {
  const box = el.closest('.ai-box');
  const topic = box.querySelector('[name=aiTopic]').value.trim();
  const example = box.querySelector('[name=aiExample]').value.trim();
  const count = Number(box.querySelector('[name=aiCount]').value);
  const withImages = box.querySelector('[name=aiImages]').checked;
  if (topic.length < 3) {
    toast('Önce bir konu yazın (en az 3 karakter)', 'error');
    return;
  }
  el.disabled = true;
  try {
    const { questions } = await api('/ai/quiz-draft', { method: 'POST', body: { topic, example, count, withImages } });
    await fillQuizDrafts(questions);
    toast(`${questions.length} soru taslağı eklendi. Kontrol edip kaydedin.`);
  } finally {
    el.disabled = false;
  }
};

FORMS['quiz-create'] = async form => {
  const [classId, subjectId] = val(form, 'pair').split('|');
  const questions = await Promise.all([...form.querySelectorAll('.quiz-q')].map(async (block, index) => {
    const text = block.querySelector('[name=qtext]').value.trim();
    const kind = block.querySelector('[name=kind]').value === 'text' ? 'text' : 'choice';
    if (!text) throw new Error(`${index + 1}. sorunun metni boş.`);
    const file = block.querySelector('[name=qimage]').files[0];
    if (file && file.size > 5 * 1024 * 1024) throw new Error(`${index + 1}. sorunun görseli 5 MB sınırını aşıyor.`);
    const base = {
      kind,
      text,
      points: Number(block.querySelector('[name=points]').value) || 1,
      timeLimit: Number(block.querySelector('[name=time]').value) || 20,
      image: file ? await readFile(file) : null,
    };
    if (kind === 'text') return base;
    const rows = [...block.querySelectorAll('.quiz-opt')];
    const checked = rows.findIndex(row => row.querySelector('input[type=radio]').checked);
    const options = rows.map(row => row.querySelector('input[name=opt]').value.trim());
    if (!options[checked]) throw new Error(`${index + 1}. sorunun doğru cevabı boş bırakılmış. Doğru seçeneği işaretleyin.`);
    const filtered = options.filter(Boolean);
    if (filtered.length < 2) throw new Error(`${index + 1}. soruda en az iki seçenek yazın.`);
    return { ...base, options: filtered, correctIndex: filtered.indexOf(options[checked]) };
  }));
  const published = form.querySelector('[name=published]').checked;
  await api('/quizzes', { method: 'POST', body: {
    title: val(form, 'title').trim(), classId, subjectId, questions, published, shuffleOptions: form.querySelector('[name=shuffleOptions]').checked,
    opensAt: new Date(val(form, 'opensAt')).toISOString(), closesAt: new Date(val(form, 'closesAt')).toISOString(),
    timeLimitMinutes: Number(val(form, 'timeLimitMinutes')),
  } });
  closeModal();
  toast(published ? 'Sınav yayınlandı' : 'Sınav taslak olarak kaydedildi');
  refresh();
};

ACTIONS['quiz-toggle'] = async el => {
  await api(`/quizzes/${el.dataset.id}`, { method: 'PATCH', body: { published: el.dataset.published !== 'true' } });
  toast('Sınav durumu güncellendi');
  refresh();
};
ACTIONS['quiz-delete'] = async el => {
  const yes = await confirmDialog('Sınavı sil', 'Sınav, sorular ve tüm öğrenci cevapları silinecek. Bu işlem geri alınamaz.');
  if (!yes) return;
  await api(`/quizzes/${el.dataset.id}`, { method: 'DELETE' });
  toast('Sınav silindi');
  refresh();
};

// ---------- Soru bankası (v83) ----------
const DIFF_LABEL = ['', 'Çok kolay', 'Kolay', 'Orta', 'Zor', 'Çok zor'];

function bankQuestionForm(q = {}) {
  const options = q.options && q.options.length ? q.options : ['', '', '', ''];
  const correct = q.correctIndex ?? 0;
  const kind = q.kind === 'text' ? 'text' : 'choice';
  const uid = Math.random().toString(36).slice(2, 8);
  return `<form class="stack" data-form="qbank-save" ${q.id ? `data-id="${esc(q.id)}"` : ''}>
    <div class="grid-2">
      <label class="field"><span>Konu</span><input name="topic" required maxlength="160" value="${esc(q.topic || '')}" placeholder="Örn. Kesirler"></label>
      <label class="field"><span>Soru türü</span><select name="kind" data-change="bankModalKind">
        <option value="choice" ${kind === 'choice' ? 'selected' : ''}>Çoktan seçmeli</option><option value="text" ${kind === 'text' ? 'selected' : ''}>Açık uçlu</option></select></label>
    </div>
    <label class="field"><span>Soru metni</span><textarea name="text" rows="3" maxlength="1000" required>${esc(q.text || '')}</textarea></label>
    <div data-bank-opts ${kind === 'text' ? 'hidden' : ''}>${[0, 1, 2, 3].map(i => `<label class="quiz-opt">
      <input type="radio" name="bankcorrect-${uid}" value="${i}" ${i === correct ? 'checked' : ''} aria-label="Doğru cevap ${i + 1}">
      <input name="opt" maxlength="300" placeholder="Seçenek ${i + 1}" value="${esc(options[i] ?? '')}">
    </label>`).join('')}</div>
    <label class="field"><span>Açıklama (isteğe bağlı)</span><input name="explanation" maxlength="1000" value="${esc(q.explanation || '')}"></label>
    <div class="grid-2">
      <label class="field"><span>Puan</span><select name="points">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(v => `<option value="${v}" ${v === (q.points ?? 1) ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
      <label class="field"><span>Zorluk</span><select name="difficulty">${[1, 2, 3, 4, 5].map(v => `<option value="${v}" ${v === (q.difficulty ?? 3) ? 'selected' : ''}>${DIFF_LABEL[v]}</option>`).join('')}</select></label>
    </div>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kaydet</button></div>
  </form>`;
}

CHANGES.bankModalKind = el => {
  const box = el.closest('form').querySelector('[data-bank-opts]');
  if (box) box.hidden = el.value === 'text';
};

async function pageQbank(params) {
  const search = params.q || '';
  const kind = params.kind || '';
  const query = new URLSearchParams({ ...(search ? { q: search } : {}), ...(kind ? { kind } : {}) });
  const { questions, total } = await api(`/qbank?${query}`);
  bankIndex = new Map(questions.map(item => [item.id, item]));
  const rows = questions.map(item => `<tr>
    <td><strong>${esc(item.topic)}</strong></td>
    <td><small class="cell-note">${esc(item.text.slice(0, 90))}${item.text.length > 90 ? '…' : ''}</small></td>
    <td>${badge(item.kind === 'text' ? 'Açık uçlu' : 'Çoktan seçmeli', item.kind === 'text' ? 'neutral' : 'ok')}</td>
    <td>${esc(DIFF_LABEL[item.difficulty])}</td>
    <td>${item.points}</td>
    <td class="row-actions">
      <button class="icon-btn sm" type="button" data-action="bank-edit" data-id="${esc(item.id)}" aria-label="Soruyu düzenle">✎</button>
      <button class="icon-btn sm" type="button" data-action="bank-delete" data-id="${esc(item.id)}" aria-label="Soruyu sil">${icon('trash')}</button>
    </td></tr>`).join('');
  return { html: `${head('Soru Bankası', 'Kayrettiğin soruları sakla; yeni sınav hazırlarken bankadan seçip kullan.',
      `<button class="btn primary" type="button" data-action="bank-new">${icon('plus')}<span>Yeni soru</span></button>`)}
    <section class="panel">
      <div class="toolbar">
        <form class="search-form" data-form="bank-search" role="search">
          <input type="search" name="q" value="${esc(search)}" placeholder="Soru veya konu ara…" maxlength="80" aria-label="Bankada ara">
          <button class="btn ghost sm" type="submit">Ara</button>
        </form>
        <label class="inline-field"><span>Tür</span>
          <select data-change="filterBank"><option value="">Tümü</option>
            <option value="choice" ${kind === 'choice' ? 'selected' : ''}>Çoktan seçmeli</option>
            <option value="text" ${kind === 'text' ? 'selected' : ''}>Açık uçlu</option></select></label>
        <span class="muted">${total} soru</span>
      </div>
      ${questions.length
        ? `<div class="table-wrap"><table class="table"><thead><tr><th>Konu</th><th>Soru</th><th>Tür</th><th>Zorluk</th><th>Puan</th><th><span class="sr-only">İşlemler</span></th></tr></thead><tbody>${rows}</tbody></table></div>`
        : empty(search || kind ? 'Bu filtrede soru yok' : 'Banka boş',
          search || kind ? 'Filtreyi temizleyip yeniden dene ya da yeni bir soru ekle.' : 'Bir sınav sorusunu "Bankaya kaydet" düğmesiyle buraya ekleyebilir ya da yeni soru oluşturabilirsin.')}
    </section>` };
}

let bankIndex = new Map();

FORMS['bank-search'] = async form => setQuery('qbank', { q: val(form, 'q').trim(), kind: parseHash().params.kind || '' });
CHANGES.filterBank = el => setQuery('qbank', { ...parseHash().params, kind: el.value });

ACTIONS['bank-new'] = () => openModal('Bankaya yeni soru', bankQuestionForm());
ACTIONS['bank-edit'] = el => {
  const item = bankIndex.get(el.dataset.id);
  if (item) openModal('Soruyu düzenle', bankQuestionForm(item));
};
ACTIONS['bank-delete'] = async el => {
  const yes = await confirmDialog('Soruyu sil', 'Kayıt kalıcı olarak silinir. Sınavlara eklenmiş sorular etkilenmez.');
  if (!yes) return;
  await api(`/qbank/${el.dataset.id}`, { method: 'DELETE' });
  toast('Soru bankadan silindi');
  refresh();
};

FORMS['qbank-save'] = async form => {
  const kind = val(form, 'kind');
  const body = {
    topic: val(form, 'topic').trim(),
    kind,
    text: val(form, 'text').trim(),
    explanation: val(form, 'explanation').trim() || undefined,
    points: Number(val(form, 'points')),
    difficulty: Number(val(form, 'difficulty')),
  };
  if (kind === 'choice') {
    const inputs = [...form.querySelectorAll('[data-bank-opts] input[name=opt]')];
    const values = inputs.map(i => i.value.trim());
    const checked = form.querySelector('[data-bank-opts] input[type=radio]:checked');
    const options = values.filter(Boolean);
    if (options.length < 2) throw new Error('En az iki seçenek yaz.');
    if (!checked || !values[Number(checked.value)]) throw new Error('Doğru cevabı işaretleyin (işaretli seçenek boş olamaz).');
    body.options = options;
    body.correctIndex = options.indexOf(values[Number(checked.value)]);
  }
  if (form.dataset.id) await api(`/qbank/${form.dataset.id}`, { method: 'PATCH', body });
  else await api('/qbank', { method: 'POST', body });
  closeModal();
  toast(form.dataset.id ? 'Soru güncellendi' : 'Soru bankaya eklendi');
  if (parseHash().page === 'qbank') refresh();
};

// Sınav formundaki soru bloğundan banka kaydına gövde üretir
function bankBodyFromBlock(block, topic) {
  const text = block.querySelector('[name=qtext]').value.trim();
  if (!text) throw new Error('Boş soru bankaya kaydedilemez.');
  const kind = block.querySelector('[name=kind]').value === 'text' ? 'text' : 'choice';
  const body = { topic, kind, text, points: Number(block.querySelector('[name=points]').value) || 1 };
  if (kind === 'text') return body;
  const rows = [...block.querySelectorAll('.quiz-opt')];
  const values = rows.map(row => row.querySelector('input[name=opt]').value.trim());
  const checked = rows.findIndex(row => row.querySelector('input[type=radio]').checked);
  const options = values.filter(Boolean);
  if (options.length < 2) throw new Error('Bankaya kaydetmeden önce bu soruya en az iki seçenek yaz.');
  if (checked < 0 || !values[checked]) throw new Error('Doğru cevabı işaretleyin.');
  body.options = options;
  body.correctIndex = options.indexOf(values[checked]);
  return body;
}

ACTIONS['quiz-save-bank'] = async el => {
  const block = el.closest('.quiz-q');
  if (block.dataset.bankId) { toast('Bu soru zaten bankada'); return; }
  const topic = (document.querySelector('#modalBody [name=title]')?.value || '').trim();
  if (topic.length < 2) { toast('Sınav başlığı konu olarak kullanılacak; önce başlığı yaz.', 'error'); return; }
  const { id } = await api('/qbank', { method: 'POST', body: bankBodyFromBlock(block, topic) });
  block.dataset.bankId = id;
  el.remove();
  block.querySelector('.quiz-q-head')?.insertAdjacentHTML('afterbegin', '<span class="badge ok">bankada</span>');
  toast('Soru bankaya kaydedildi');
};

// Sınav formundaki "bankadan getir" kutusunun son arama sonuçları
const bankPullIndex = new Map();

// Bankadan getirme kutusu: konu araması ve şık özeti sınav formunun içinde açılır
function bankPullBox() {
  return `<details class="ai-box">
    <summary><span>Soru bankasından getir</span><small>Kaydettiğin soruları ara, seçip sınava ekle.</small></summary>
    <div class="ai-box-body">
      <div class="grid-2">
        <label class="field"><span>Konu veya soru ara</span><input name="bankTopic" maxlength="160" placeholder="Örn. Kesirler"></label>
        <label class="field"><span>Tür</span><select name="bankKind"><option value="">Tümü</option><option value="choice">Çoktan seçmeli</option><option value="text">Açık uçlu</option></select></label>
      </div>
      <button class="btn ghost" type="button" data-action="quiz-bank-search">${icon('help')}<span>Listele</span></button>
      <div data-bank-results class="stack"></div>
    </div>
  </details>`;
}

ACTIONS['quiz-bank-search'] = async el => {
  const box = el.closest('.ai-box-body');
  const results = box.querySelector('[data-bank-results]');
  el.disabled = true;
  try {
    const topicInput = box.querySelector('[name=bankTopic]');
    const kindSelect = box.querySelector('[name=bankKind]');
    const query = new URLSearchParams({ ...(topicInput.value.trim() ? { q: topicInput.value.trim() } : {}), ...(kindSelect.value ? { kind: kindSelect.value } : {}) });
    const { questions } = await api(`/qbank?${query}`);
    questions.forEach(item => bankPullIndex.set(item.id, item));
    results.innerHTML = questions.length
      ? questions.slice(0, 25).map(item => `<label class="quiz-opt"><input type="checkbox" value="${esc(item.id)}">
          <span><strong>${esc(item.topic)}</strong><small class="cell-note">${esc(item.text.slice(0, 80))}${item.text.length > 80 ? '…' : ''}</small>${item.kind === 'choice' ? `<small class="cell-note">${(item.options || []).map((o, i) => `${i === item.correctIndex ? '✓ ' : ''}${esc(o)}`).join(' · ')}</small>` : ''}</span></label>`).join('')
      : '<p class="muted small">Bu filtrede soru yok. Sınav sorularını "Bankaya kaydet" ile buraya ekleyebilirsin.</p>';
  } finally {
    el.disabled = false;
  }
};

ACTIONS['quiz-bank-add'] = async () => {
  const checked = [...document.querySelectorAll('[data-bank-results] input[type=checkbox]:checked')];
  if (!checked.length) { toast('Bankadan eklemek için en az bir soru seç.', 'error'); return; }
  for (const input of checked) {
    const item = bankPullIndex.get(input.value);
    if (!item) continue;
    const box = document.querySelector('#quizQuestions');
    if (box.querySelectorAll('.quiz-q').length >= 50) throw new Error('Bir sınavda en fazla 50 soru olabilir.');
    box.insertAdjacentHTML('beforeend', quizQuestionBlock());
    const block = box.lastElementChild;
    block.querySelector('[name=qtext]').value = item.text;
    block.querySelector('[name=kind]').value = item.kind;
    block.dataset.kind = item.kind;
    const pointsSelect = block.querySelector('[name=points]');
    if (pointsSelect) pointsSelect.value = String(item.points);
    if (item.kind === 'choice') {
      const rows = [...block.querySelectorAll('.quiz-opt')];
      rows.forEach((row, index) => { row.querySelector('input[name=opt]').value = item.options[index] ?? ''; });
      const radio = rows[item.correctIndex]?.querySelector('input[type=radio]');
      if (radio) radio.checked = true;
    }
    block.dataset.bankId = item.id;
    block.querySelector('.quiz-q-head')?.insertAdjacentHTML('afterbegin', '<span class="badge ok">bankada</span>');
    block.querySelector('[data-action=quiz-save-bank]')?.remove();
    input.closest('label').remove();
  }
  renumberQuestions();
  toast('Bankadan sorular eklendi');
};

// Sınav detayı: öğretmen sonuçları ve detaylı soru analizi, öğrenci çözme ve sonuç inceleme
let quizTimer = null;
function clearQuizTimer() { if (quizTimer) { clearInterval(quizTimer); quizTimer = null; } }

let lastQuizResults = null;
const QA_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function qaToneClass(rate) {
  if (rate === null || rate === undefined) return 'is-muted';
  if (rate >= 75) return 'is-easy';
  if (rate >= 45) return 'is-mid';
  return 'is-hard';
}

function qaDifficultyGroup(q) {
  if (q.kind === 'text') return 'text';
  if (q.correctRate === null || q.correctRate === undefined) return 'none';
  if (q.correctRate >= 75) return 'easy';
  if (q.correctRate >= 45) return 'mid';
  return 'hard';
}

function qaRateDifficultyGroup(rate) {
  if (rate === null || rate === undefined) return 'none';
  if (rate >= 75) return 'easy';
  if (rate >= 45) return 'mid';
  return 'hard';
}

function quizQuestionChartSvg(items, avgLine = null, mode = 'teacher') {
  if (!items.length) return '<p class="muted small">Grafik için soru verisi yok.</p>';
  const count = items.length;
  const hasAvg = avgLine !== null && avgLine !== undefined;
  const padL = 42, padR = hasAvg ? 68 : 20, padT = 22, padB = 34;
  const minStep = 46;
  const idealStep = Math.max(minStep, Math.min(72, Math.floor(580 / count)));
  const chartW = Math.max(460, padL + padR + count * idealStep);
  const plotW = chartW - padL - padR;
  const plotRight = padL + plotW;
  const colStep = plotW / count;
  const chartH = 220;
  const plotH = chartH - padT - padB;
  const yAt = v => padT + plotH * (1 - Math.max(0, Math.min(100, v)) / 100);

  const gridLines = [0, 25, 50, 75, 100].map(val => {
    const y = yAt(val).toFixed(1);
    return `<line x1="${padL}" y1="${y}" x2="${plotRight}" y2="${y}" class="qa-svg-grid${val === 50 ? ' is-half' : ''}" />
      <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" class="qa-svg-axis">%${val}</text>`;
  }).join('');

  const avgSvg = hasAvg
    ? `<line x1="${padL}" y1="${yAt(avgLine).toFixed(1)}" x2="${plotRight}" y2="${yAt(avgLine).toFixed(1)}" class="qa-svg-avg" />
       <text x="${plotRight + 7}" y="${(yAt(avgLine) + 4).toFixed(1)}" text-anchor="start" class="qa-svg-avg-lbl">Ort. %${avgLine}</text>`
    : '';

  const barW = Math.min(34, Math.max(20, Math.round(colStep * 0.54)));
  const bars = items.map((item, idx) => {
    const cx = padL + idx * colStep + colStep / 2;
    const x = cx - barW / 2;
    const pctVal = mode === 'student' ? item.myPercent : item.correctRate;
    const hasVal = pctVal !== null && pctVal !== undefined;
    const safePct = hasVal ? Math.max(0, Math.min(100, pctVal)) : 0;
    const y = yAt(safePct);
    const barH = Math.max(hasVal ? 3 : 2, padT + plotH - y);
    const barTop = padT + plotH - barH;
    const cls = mode === 'student' ? item.statusClass : qaToneClass(item.correctRate);
    const diffAttr = mode === 'student' ? (item.diffGroup || 'none') : qaDifficultyGroup(item);
    const statusAttr = mode === 'student' ? (item.statusGroup || '') : diffAttr;
    const marker = mode === 'student' && item.classRate !== null && item.classRate !== undefined
      ? `<circle cx="${cx.toFixed(1)}" cy="${yAt(item.classRate).toFixed(1)}" r="4.5" class="qa-svg-peer-dot"><title>Sınıf ortalaması: %${item.classRate}</title></circle>`
      : '';
    const titleTxt = mode === 'student'
      ? `S${item.position}: ${item.statusLabel}${hasVal ? ` (%${safePct})` : ''}${item.classRate !== null && item.classRate !== undefined ? ` · Sınıf %${item.classRate}` : ''}`
      : `S${item.position}: ${hasVal ? `%${safePct} doğru` : 'Veri yok'} · ${item.difficulty}`;
    return `<g class="qa-svg-bar ${cls}" role="button" tabindex="0" data-action="qa-focus" data-qa-bar data-pos="${item.position}" data-group="${esc(statusAttr)}" data-diff="${esc(diffAttr)}" data-rate="${hasVal ? safePct : ''}" aria-label="${esc(titleTxt)}">
      <title>${esc(titleTxt)}</title>
      <rect x="${x.toFixed(1)}" y="${padT}" width="${barW}" height="${plotH}" rx="6" class="qa-svg-track" />
      <rect x="${x.toFixed(1)}" y="${barTop.toFixed(1)}" width="${barW}" height="${barH.toFixed(1)}" rx="6" class="qa-svg-fill" />
      <text x="${cx.toFixed(1)}" y="${Math.max(12, barTop - 5).toFixed(1)}" text-anchor="middle" class="qa-svg-val">${hasVal ? `%${safePct}` : '—'}</text>
      <text x="${cx.toFixed(1)}" y="${chartH - 10}" text-anchor="middle" class="qa-svg-xlab">S${item.position}</text>
      ${marker}
    </g>`;
  }).join('');

  return `<div class="qa-chart-scroll">
    <svg class="qa-chart-svg" viewBox="0 0 ${chartW} ${chartH}" role="img" aria-label="Soru bazlı başarı oranı grafiği">
      ${gridLines}
      ${bars}
      ${avgSvg}
    </svg>
  </div>`;
}

function quizComparativeChartSvg(rows, mode = 'teacher', fallbackStats = null, wide = false) {
  const isTeacherSingle = mode === 'teacher' && (!rows || rows.length <= 1) && fallbackStats;
  if (isTeacherSingle) {
    const metrics = [
      { label: 'Sınıf ort.', valA: fallbackStats.average, valB: null },
      { label: 'Medyan', valA: fallbackStats.median, valB: null },
      { label: 'Geçme ≥%50', valA: fallbackStats.passRate, valB: null },
      { label: 'En yüksek', valA: fallbackStats.highest, valB: null },
    ].filter(m => m.valA !== null && m.valA !== undefined);
    if (!metrics.length) return '<p class="muted small">Karşılaştırma için yeterli teslim verisi yok.</p>';
    return `<div class="qa-bench-list">
      ${metrics.map(m => `<div class="qa-bench-row">
        <span class="qa-bench-lbl">${esc(m.label)}</span>
        <div class="qa-bench-track"><i data-w="${m.valA}"></i></div>
        <strong class="qa-bench-val">%${m.valA}</strong>
      </div>`).join('')}
      <p class="muted small">Diğer sınavlar tamamlandıkça sınavlar arası karşılaştırma burada otomatik görünür.</p>
    </div>`;
  }

  if (!rows || !rows.length) return '<p class="muted small">Karşılaştırma için tamamlanan sınav verisi bulunamadı.</p>';
  const items = rows.slice(0, 6);
  const count = items.length;
  const padL = 42, padR = 16, padT = 22, padB = 42;
  const minStep = wide ? 120 : 74;
  const minW = wide ? 860 : 460;
  const chartW = Math.max(minW, padL + padR + count * minStep);
  const plotW = chartW - padL - padR;
  const plotRight = padL + plotW;
  const colStep = plotW / count;
  const chartH = 224;
  const plotH = chartH - padT - padB;
  const yAt = v => padT + plotH * (1 - Math.max(0, Math.min(100, v)) / 100);

  const gridLines = [0, 25, 50, 75, 100].map(val => {
    const y = yAt(val).toFixed(1);
    return `<line x1="${padL}" y1="${y}" x2="${plotRight}" y2="${y}" class="qa-svg-grid${val === 50 ? ' is-half' : ''}" />
      <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" class="qa-svg-axis">%${val}</text>`;
  }).join('');

  const barW = Math.min(wide ? 28 : 20, Math.max(13, Math.round(colStep * 0.24)));
  const gap = 5;
  const titleMax = wide ? 22 : 11;
  const groups = items.map((item, idx) => {
    const cx = padL + idx * colStep + colStep / 2;
    const xA = cx - barW - gap / 2;
    const xB = cx + gap / 2;
    const vA = mode === 'student' ? item.myPercent : item.averagePercent;
    const vB = mode === 'student' ? item.classAverage : item.passRate;
    const hasA = vA !== null && vA !== undefined;
    const hasB = vB !== null && vB !== undefined;
    const safeA = hasA ? Math.max(0, Math.min(100, vA)) : 0;
    const safeB = hasB ? Math.max(0, Math.min(100, vB)) : 0;
    const hA = Math.max(hasA ? 3 : 2, padT + plotH - yAt(safeA));
    const hB = Math.max(hasB ? 3 : 2, padT + plotH - yAt(safeB));
    const topA = padT + plotH - hA;
    const topB = padT + plotH - hB;
    const labelA = mode === 'student' ? 'Sen' : 'Ort.';
    const labelB = mode === 'student' ? 'Sınıf' : 'Geçme';
    const shortTitle = item.title.length > titleMax ? `${item.title.slice(0, titleMax - 1)}…` : item.title;
    const subLabel = mode === 'teacher' ? (item.className || item.subjectName || '') : (item.subjectName || '');
    const hrefAttr = item.id ? `href="#/sinav?id=${esc(item.id)}"` : '';
    const inner = `<g class="qa-cmp-group${item.isCurrent ? ' is-current' : ''}">
      <title>${esc(`${item.title} · ${labelA}: ${hasA ? `%${safeA}` : '—'} · ${labelB}: ${hasB ? `%${safeB}` : '—'}`)}</title>
      ${item.isCurrent ? `<rect x="${(cx - colStep * 0.44).toFixed(1)}" y="${padT - 6}" width="${(colStep * 0.88).toFixed(1)}" height="${plotH + 34}" rx="8" class="qa-cmp-current-bg" />` : ''}
      <rect x="${xA.toFixed(1)}" y="${padT}" width="${barW}" height="${plotH}" rx="4" class="qa-svg-track" />
      <rect x="${xA.toFixed(1)}" y="${topA.toFixed(1)}" width="${barW}" height="${hA.toFixed(1)}" rx="4" class="qa-cmp-bar-a" />
      <text x="${(xA + barW / 2).toFixed(1)}" y="${Math.max(11, topA - 4).toFixed(1)}" text-anchor="middle" class="qa-svg-val">${hasA ? `%${safeA}` : '—'}</text>
      <rect x="${xB.toFixed(1)}" y="${padT}" width="${barW}" height="${plotH}" rx="4" class="qa-svg-track" />
      <rect x="${xB.toFixed(1)}" y="${topB.toFixed(1)}" width="${barW}" height="${hB.toFixed(1)}" rx="4" class="qa-cmp-bar-b" />
      <text x="${(xB + barW / 2).toFixed(1)}" y="${Math.max(11, topB - 4).toFixed(1)}" text-anchor="middle" class="qa-svg-val is-b">${hasB ? `%${safeB}` : '—'}</text>
      <text x="${cx.toFixed(1)}" y="${chartH - 22}" text-anchor="middle" class="qa-svg-xlab">${esc(shortTitle)}</text>
      <text x="${cx.toFixed(1)}" y="${chartH - 8}" text-anchor="middle" class="qa-cmp-sub">${esc(item.isCurrent ? 'Bu sınav' : subLabel)}</text>
    </g>`;
    return hrefAttr ? `<a ${hrefAttr} class="qa-cmp-link">${inner}</a>` : inner;
  }).join('');

  const legend = mode === 'student'
    ? `<div class="qa-legend">
        <span class="qa-comp-item"><i class="qa-swatch is-cmp-a" aria-hidden="true"></i>Senin başarın (%)</span>
        <span class="qa-comp-item"><i class="qa-swatch is-cmp-b" aria-hidden="true"></i>Sınıf ortalaması (%)</span>
      </div>`
    : `<div class="qa-legend">
        <span class="qa-comp-item"><i class="qa-swatch is-cmp-a" aria-hidden="true"></i>Sınıf ortalaması (%)</span>
        <span class="qa-comp-item"><i class="qa-swatch is-cmp-b" aria-hidden="true"></i>Geçme oranı ≥ %50 (%)</span>
      </div>`;

  return `<div class="qa-chart-scroll">
    <svg class="qa-chart-svg qa-cmp-svg" viewBox="0 0 ${chartW} ${chartH}" role="img" aria-label="Karşılaştırmalı başarı grafiği">
      ${gridLines}
      ${groups}
    </svg>
  </div>${legend}`;
}

function quizDifficultyComparisonHtml(tiers, mode = 'teacher', overallAvg = null) {
  const list = tiers || [];
  if (!list.length || list.every(t => !t.count)) {
    return '<p class="muted small">Zorluk derecesi karşılaştırması için yeterli soru verisi yok.</p>';
  }
  const actionName = mode === 'student' ? 'qa-stu-diff' : 'qa-filter';
  const rows = list.map(t => {
    const toneCls = t.key === 'easy' ? 'is-easy' : t.key === 'mid' ? 'is-mid' : 'is-hard';
    if (mode === 'student') {
      const myVal = t.myRate ?? 0;
      const clsVal = t.classRate ?? 0;
      const diffDelta = t.myRate !== null && t.classRate !== null ? t.myRate - t.classRate : null;
      const deltaTxt = diffDelta === null ? '' : diffDelta > 0 ? `+${diffDelta} puan önde` : diffDelta < 0 ? `${diffDelta} puan fark` : 'Sınıfla eşit';
      return `<button type="button" class="qa-tier-btn ${toneCls}" data-action="${actionName}" data-diff="${t.key}" data-filter="${t.key}" data-qa-diff-card="${t.key}" ${!t.count ? 'disabled' : ''}>
        <div class="qa-tier-top">
          <span class="qa-tier-title"><b>${esc(t.label)}</b><small class="muted">${t.count} soru${deltaTxt ? ` · ${esc(deltaTxt)}` : ''}</small></span>
          <span class="qa-tier-vals"><b>${t.myRate !== null ? `%${t.myRate}` : '—'}</b><small class="muted">Sınıf ${t.classRate !== null ? `%${t.classRate}` : '—'}</small></span>
        </div>
        <div class="qa-dual-bars" aria-hidden="true">
          <div class="qa-dual-track is-a"><i data-w="${myVal}"></i></div>
          <div class="qa-dual-track is-b"><i data-w="${clsVal}"></i></div>
        </div>
      </button>`;
    }

    const avgVal = t.avgRate ?? 0;
    const vsAvg = t.avgRate !== null && overallAvg !== null ? t.avgRate - overallAvg : null;
    const vsNote = vsAvg === null ? '' : vsAvg > 0 ? ` · Genel ort. +${vsAvg}` : vsAvg < 0 ? ` · Genel ort. ${vsAvg}` : ' · Genel ort. eşit';
    return `<button type="button" class="qa-tier-btn ${toneCls}" data-action="${actionName}" data-filter="${t.key}" data-qa-diff-card="${t.key}" ${!t.count ? 'disabled' : ''}>
      <div class="qa-tier-top">
        <span class="qa-tier-title"><b>${esc(t.label)}</b><small class="muted">${t.count} soru${t.avgBlankRate ? ` · Boş %${t.avgBlankRate}` : ''}${vsNote}</small></span>
        <span class="qa-tier-vals"><b>${t.avgRate !== null ? `%${t.avgRate}` : '—'}</b></span>
      </div>
      <div class="qa-tier-track" aria-hidden="true"><i data-w="${avgVal}"></i></div>
    </button>`;
  }).join('');

  const foot = mode === 'student'
    ? `<div class="qa-legend">
        <span class="qa-comp-item"><i class="qa-swatch is-cmp-a" aria-hidden="true"></i>Senin başarın</span>
        <span class="qa-comp-item"><i class="qa-swatch is-cmp-b" aria-hidden="true"></i>Sınıf ortalaması</span>
        <span class="muted small">Filtrelemek için satıra tıklayın</span>
      </div>`
    : `<p class="muted small">Herhangi bir zorluk satırına tıklayarak soruları ve başarı grafiğini anında filtreleyebilirsiniz.</p>`;

  return `<div class="qa-tier-list">${rows}</div>${foot}`;
}

function compositionBarHtml(segments) {
  const total = segments.reduce((s, x) => s + (x.count || 0), 0);
  const track = total
    ? segments.filter(s => s.count > 0).map(s =>
        `<span class="qa-comp-seg ${s.cls}" data-w="${((s.count / total) * 100).toFixed(2)}" title="${esc(`${s.label}: ${s.count}`)}"></span>`
      ).join('')
    : '<span class="qa-comp-seg is-empty" data-w="100"></span>';
  const legend = segments.map(s => {
    const p = total ? Math.round((s.count / total) * 100) : 0;
    return `<span class="qa-comp-item"><i class="qa-swatch ${s.cls}" aria-hidden="true"></i>${esc(s.label)}: <b>${s.count}</b> <small class="muted">(%${p})</small></span>`;
  }).join('');
  return `<div class="qa-comp">
    <div class="qa-comp-track" aria-hidden="true">${track}</div>
    <div class="qa-comp-legend">${legend}</div>
  </div>`;
}

function renderQuestionBreakdownCards(questionStats) {
  if (!questionStats.length) return empty('Soru bulunamadı', 'Bu sınavda henüz analiz edilecek soru yok.');
  return `<div class="qa-list" id="qaList">${questionStats.map(q => {
    const grp = qaDifficultyGroup(q);
    const rateTxt = q.correctRate !== null && q.correctRate !== undefined ? `%${q.correctRate}` : '—';
    const rateClass = qaToneClass(q.correctRate);
    const summaryRight = q.kind === 'choice'
      ? `<strong>${rateTxt}</strong><small class="muted">${q.correctCount}/${q.submittedCount} doğru</small>`
      : `<strong>${rateTxt}</strong><small class="muted">${q.avgPoints !== null ? `${q.avgPoints}/${q.points} puan ort.` : `${q.gradedCount}/${q.answeredCount} puanlandı`}</small>`;

    let bodyHtml = '';
    if (q.kind === 'choice') {
      const compHtml = compositionBarHtml([
        { label: 'Doğru', count: q.correctCount, cls: 'is-ok' },
        { label: 'Yanlış', count: q.wrongCount, cls: 'is-bad' },
        { label: 'Boş', count: q.blankCount, cls: 'is-blank' },
      ]);
      const optRows = (q.optionDistribution || []).map(opt => {
        const letter = QA_LETTERS[opt.index] || String(opt.index + 1);
        const isStrongDistractor = !opt.isCorrect && opt.percent >= 25 && opt.count >= 2;
        return `<div class="qa-opt-row ${opt.isCorrect ? 'is-correct' : isStrongDistractor ? 'is-distractor' : ''}">
          <span class="qa-opt-key">${esc(letter)}</span>
          <div class="qa-opt-main">
            <div class="qa-opt-head">
              <span class="qa-opt-text">${esc(opt.text)}</span>
              <span class="qa-opt-flags">
                ${opt.isCorrect ? '<span class="qa-flag is-ok">✓ Doğru cevap</span>' : ''}
                ${isStrongDistractor ? '<span class="qa-flag is-warn">Güçlü çeldirici</span>' : ''}
              </span>
            </div>
            <div class="qa-opt-bar"><i data-w="${opt.percent}"></i></div>
          </div>
          <span class="qa-opt-stat"><b>${opt.count}</b> <small class="muted">%${opt.percent}</small></span>
        </div>`;
      }).join('');
      bodyHtml = `${compHtml}<div class="qa-opts">${optRows}</div>`;
    } else {
      const ungraded = Math.max(0, q.answeredCount - q.gradedCount);
      bodyHtml = `${compositionBarHtml([
        { label: 'Tam puan', count: q.fullMarksCount, cls: 'is-ok' },
        { label: 'Kısmi', count: q.partialMarksCount, cls: 'is-warn' },
        { label: 'Sıfır', count: q.zeroMarksCount, cls: 'is-bad' },
        { label: ungraded ? 'Bekleyen / Boş' : 'Boş', count: ungraded + q.blankCount, cls: 'is-blank' },
      ])}`;
    }

    return `<article class="qa-item" id="qa-item-${q.position}" data-qa-item data-pos="${q.position}" data-rate="${q.correctRate ?? -1}" data-blank="${q.blankCount ?? 0}" data-group="${grp}">
      <header class="qa-item-head">
        <div class="qa-item-title">
          <span class="qa-num">S${q.position}</span>
          <div>
            <h3>${esc(q.text)}</h3>
            <p class="qa-item-meta">${q.kind === 'text' ? 'Açık uçlu' : 'Çoktan seçmeli'} · ${q.points} puan · <span class="qa-diff ${rateClass}">${esc(q.difficulty)}</span>${q.topDistractor ? ` · En sık yanlış: <b>${esc(QA_LETTERS[q.topDistractor.index] || '')}</b> (%${q.topDistractor.percent})` : ''}</p>
          </div>
        </div>
        <div class="qa-item-score ${rateClass}">${summaryRight}</div>
      </header>
      ${bodyHtml}
    </article>`;
  }).join('')}</div>`;
}

async function pageSinav(params) {
  if (!params.id) return { html: `${head('Sınav')}${panel('Sınav', '', empty('Sınav seçilmedi', 'Sınavlar sayfasından bir sınav seçin.'))}` };
  if (state.me.role === 'student') return pageSinavOgrenci(params.id);
  const data = await api(`/quizzes/${params.id}/results`);
  lastQuizResults = data;
  const st = data.stats;
  const qStats = data.questionStats || [];
  const participationPct = pct(st.submitted, st.classSize);

  const ratedQuestions = qStats.filter(q => q.correctRate !== null && q.correctRate !== undefined);
  const easiest = ratedQuestions.length ? [...ratedQuestions].sort((a, b) => b.correctRate - a.correctRate)[0] : null;
  const hardest = ratedQuestions.length ? [...ratedQuestions].sort((a, b) => a.correctRate - b.correctRate)[0] : null;
  const hardCount = qStats.filter(q => qaDifficultyGroup(q) === 'hard').length;
  const midCount = qStats.filter(q => qaDifficultyGroup(q) === 'mid').length;
  const easyCount = qStats.filter(q => qaDifficultyGroup(q) === 'easy').length;

  const metaParts = [data.quiz.className, data.quiz.subjectName, data.quiz.timeLimitMinutes ? `${data.quiz.timeLimitMinutes} dk` : '', `${st.questionCount ?? qStats.length} soru`, st.maxPoints ? `${st.maxPoints} puan` : ''].filter(Boolean);
  const actionsHtml = `<a class="btn ghost" href="#/sinavlar">← Sınavlar</a>
    <button class="btn ghost" type="button" data-action="quiz-export-csv">${icon('download')}<span>CSV indir</span></button>
    <button class="btn ${st.textQuestionCount ? 'primary' : 'ghost'}" type="button" data-action="grade-open" data-id="${esc(params.id)}">Açık uçlu soruları puanla</button>`;

  const participationComp = compositionBarHtml([
    { label: 'Tamamladı', count: st.submitted, cls: 'is-ok' },
    { label: 'Devam ediyor', count: st.inProgress || 0, cls: 'is-warn' },
    { label: 'Girmedi', count: st.notStarted || 0, cls: 'is-blank' },
  ]);

  const chartLegend = `<div class="qa-legend">
    <span class="qa-comp-item"><i class="qa-swatch is-ok" aria-hidden="true"></i>Kolay (≥ %75)</span>
    <span class="qa-comp-item"><i class="qa-swatch is-mid" aria-hidden="true"></i>Orta (%45–74)</span>
    <span class="qa-comp-item"><i class="qa-swatch is-bad" aria-hidden="true"></i>Zor (&lt; %45)</span>
    ${st.average !== null ? `<span class="qa-comp-item"><i class="qa-swatch is-avg" aria-hidden="true"></i>Sınıf ort. (%${st.average})</span>` : ''}
  </div>`;

  const highlights = easiest && hardest && ratedQuestions.length > 1 ? `<div class="qa-highlights">
    <div><small class="muted">En yüksek başarı</small><strong>S${easiest.position} · %${easiest.correctRate}</strong><span>${esc(easiest.text.slice(0, 72))}${easiest.text.length > 72 ? '…' : ''}</span></div>
    <div><small class="muted">En çok zorlanılan</small><strong>S${hardest.position} · %${hardest.correctRate}</strong><span>${esc(hardest.text.slice(0, 72))}${hardest.text.length > 72 ? '…' : ''}</span></div>
  </div>` : '';

  const derivedDiffSummary = data.difficultySummary || [
    { key: 'easy', label: 'Kolay (≥ %75)' },
    { key: 'mid', label: 'Orta (%45–74)' },
    { key: 'hard', label: 'Zor (< %45)' },
  ].map(t => {
    const items = qStats.filter(q => qaDifficultyGroup(q) === t.key && q.correctRate !== null);
    const avgRate = items.length ? Math.round(items.reduce((s, q) => s + q.correctRate, 0) / items.length) : null;
    const avgBlankRate = items.length && st.submitted ? Math.round((items.reduce((s, q) => s + (q.blankCount || 0), 0) / (items.length * st.submitted)) * 100) : null;
    return { ...t, count: items.length, avgRate, avgBlankRate };
  });

  const qaToolbar = qStats.length ? `<div class="toolbar">
    <div class="seg-tabs" role="tablist" aria-label="Soru zorluk filtresi">
      <button type="button" class="seg-tab on" data-action="qa-filter" data-filter="all">Tümü (${qStats.length})</button>
      <button type="button" class="seg-tab" data-action="qa-filter" data-filter="hard">Zor (${hardCount})</button>
      <button type="button" class="seg-tab" data-action="qa-filter" data-filter="mid">Orta (${midCount})</button>
      <button type="button" class="seg-tab" data-action="qa-filter" data-filter="easy">Kolay (${easyCount})</button>
      ${st.textQuestionCount ? `<button type="button" class="seg-tab" data-action="qa-filter" data-filter="text">Açık uçlu (${st.textQuestionCount})</button>` : ''}
    </div>
    <div class="toolbar-group">
      <span class="muted small" id="qaFilterStatus" aria-live="polite"></span>
      <label class="inline-field"><span>Sırala</span>
        <select data-change="qaSort" aria-label="Soruları sırala">
          <option value="pos">Soru sırası</option>
          <option value="asc">Başarı: Düşük → Yüksek</option>
          <option value="desc">Başarı: Yüksek → Düşük</option>
          <option value="blank">En çok boş bırakılan</option>
        </select>
      </label>
    </div>
  </div>` : '';

  const rows = data.attempts.map(a => `<tr data-attempt-row data-name="${esc(`${a.studentName} ${a.studentNo || ''}`.toLocaleLowerCase('tr-TR'))}" data-done="${a.submittedAt ? '1' : '0'}">
    <td><strong>${esc(a.studentName)}</strong><small class="cell-note">${esc(a.studentNo || '')}</small></td>
    <td>${a.submittedAt ? `${a.score} / ${a.maxScore}` : '—'}</td>
    <td>${a.percent === null ? badge('Teslim yok') : meterInline(a.percent)}</td>
    <td>${fmtDuration(a.durationSeconds)}</td>
    <td>${a.submittedAt ? esc(fmtDate(a.submittedAt)) : badge('Devam ediyor', 'warn')}</td></tr>`).join('');

  return { html: `${head(data.quiz.title, metaParts.join(' · ') || 'Sınav sonuçları ve soru analizi', actionsHtml)}
    <div class="stats stats-4">
      ${stat('Katılım', `${st.submitted} / ${st.classSize}`, `${participationPct !== null ? `%${participationPct} tamamladı · ` : ''}${st.inProgress || 0} devam · ${st.notStarted || 0} girmedi`, 'users', 'ok')}
      ${stat('Ortalama ve medyan', st.average === null ? '—' : `%${st.average}`, `${st.avgScore !== null ? `${st.avgScore} / ${st.maxPoints} puan · ` : ''}Medyan ${st.median !== null ? `%${st.median}` : '—'}`, 'chart')}
      ${stat('Başarı oranı (≥ %50)', st.passRate === null ? '—' : `%${st.passRate}`, `${st.passedCount || 0} / ${st.submitted} öğrenci geçti`, 'check', st.passRate !== null && st.passRate < 50 ? 'attention' : '')}
      ${stat('En yüksek · En düşük', st.highest !== null ? `%${st.highest} / %${st.lowest}` : '—', `Ort. süre: ${fmtDuration(st.avgDurationSeconds)}`, 'clock')}
    </div>
    <div class="quiz-charts-grid">
      ${panel('Soru bazlı başarı oranı', st.source === 'live' ? `Canlı yarışma verisi · ${qStats.length} soru` : `${qStats.length} soru · Zorluk filtresi ve grafik senkronize`, `<div class="pad stack">${quizQuestionChartSvg(qStats, st.average, 'teacher')}${chartLegend}${highlights}</div>`)}
      ${panel('Puan dağılımı ve katılım', `${st.submitted} teslim edilen deneme`, `<div class="pad stack">${distributionRows(st.distribution)}${participationComp}</div>`)}
    </div>
    <div class="quiz-charts-grid">
      ${panel('Zorluk derecesine göre karşılaştırmalı başarı', 'Kolay, orta ve zor soruların sınıf ortalaması', `<div class="pad stack">${quizDifficultyComparisonHtml(derivedDiffSummary, 'teacher', st.average)}</div>`)}
      ${panel('Sınavlar arası karşılaştırmalı başarı', (data.comparativeQuizzes?.length || 0) > 1 ? 'Diğer tamamlanan sınavlarla sınıf ortalaması ve geçme oranı' : 'Bu sınavın temel başarı göstergeleri', `<div class="pad stack">${quizComparativeChartSvg(data.comparativeQuizzes, 'teacher', st)}</div>`)}
    </div>
    <section class="panel" id="qaPanel">
      <div class="panel-head"><div><h2>Detaylı soru ve şık analizi</h2><small>Zorluk derecesine göre filtreleyin; çeldirici dağılımını ve boş bırakma oranlarını inceleyin</small></div></div>
      ${qaToolbar}
      ${renderQuestionBreakdownCards(qStats)}
      <div class="qa-empty-filter" id="qaEmpty" hidden>
        <p>Seçilen zorluk derecesinde soru bulunamadı.</p>
        <button type="button" class="btn ghost sm" data-action="qa-filter" data-filter="all">Tüm soruları göster</button>
      </div>
    </section>
    <section class="panel">
      <div class="panel-head"><div><h2>Öğrenci sonuçları</h2><small>${data.attempts.length} deneme</small></div></div>
      ${data.attempts.length ? `<div class="toolbar">
        <input class="qa-search" type="search" placeholder="Öğrenci adı veya no ara…" data-input="attemptSearch" aria-label="Öğrenci ara">
        <label class="inline-field"><span>Durum</span>
          <select data-change="attemptFilter" aria-label="Duruma göre süz">
            <option value="all">Tümü (${data.attempts.length})</option>
            <option value="done">Teslim edenler (${st.submitted})</option>
            <option value="pending">Devam edenler (${st.inProgress || 0})</option>
          </select>
        </label>
      </div>` : ''}
      ${data.attempts.length
        ? `<div class="table-wrap"><table class="table"><thead><tr><th>Öğrenci</th><th>Puan</th><th>Yüzde</th><th>Süre</th><th>Teslim</th></tr></thead><tbody id="attemptTableBody">${rows}</tbody></table></div>`
        : empty('Henüz deneme yok', 'Öğrenciler sınava girdiğinde sonuçlar burada görünür.')}
    </section>` };
}

ACTIONS['qa-focus'] = el => {
  const target = document.getElementById(`qa-item-${el.dataset.pos}`);
  if (!target) return;
  if (target.hidden) {
    document.querySelector('[data-action="qa-filter"][data-filter="all"]')?.click();
    document.querySelector('[data-action="qa-stu-reset"]')?.click();
  }
  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  target.classList.remove('is-highlight');
  void target.offsetWidth;
  target.classList.add('is-highlight');
};

function syncQuestionFilterUi(filter, filterType = 'group') {
  let shown = 0;
  const rates = [];
  document.querySelectorAll('[data-qa-item]').forEach(node => {
    const val = filterType === 'diff' ? node.dataset.diff : node.dataset.group;
    const match = filter === 'all' || val === filter;
    node.hidden = !match;
    if (match) {
      shown += 1;
      const r = Number(node.dataset.rate);
      if (Number.isFinite(r) && r >= 0) rates.push(r);
    }
  });

  document.querySelectorAll('[data-qa-bar]').forEach(bar => {
    const val = filterType === 'diff' ? bar.dataset.diff : bar.dataset.group;
    const match = filter === 'all' || val === filter;
    bar.classList.toggle('is-dimmed', !match);
  });

  const emptyBox = document.getElementById('qaEmpty');
  if (emptyBox) emptyBox.hidden = shown > 0;

  const statusEl = document.getElementById('qaFilterStatus');
  if (statusEl) {
    if (filter === 'all') statusEl.textContent = '';
    else {
      const avgTxt = rates.length ? ` · Ort. %${Math.round(rates.reduce((a, b) => a + b, 0) / rates.length)}` : '';
      statusEl.textContent = `${shown} soru gösteriliyor${avgTxt}`;
    }
  }
}

ACTIONS['qa-filter'] = el => {
  const raw = el.dataset.filter || 'all';
  const filter = el.classList.contains('qa-tier-btn') && el.classList.contains('on') ? 'all' : raw;
  document.querySelectorAll('[data-action="qa-filter"].seg-tab').forEach(b => b.classList.toggle('on', b.dataset.filter === filter));
  document.querySelectorAll('[data-qa-diff-card]').forEach(c => c.classList.toggle('on', c.dataset.qaDiffCard === filter));
  syncQuestionFilterUi(filter, 'group');
};

function applyStudentQaFilters() {
  const status = document.querySelector('[data-stu-status-tabs] .seg-tab.on')?.dataset.status || 'all';
  const diff = document.querySelector('[data-stu-diff-tabs] .seg-tab.on')?.dataset.diff || 'all';
  let shown = 0;
  document.querySelectorAll('[data-qa-item]').forEach(node => {
    const okS = status === 'all' || node.dataset.group === status;
    const okD = diff === 'all' || node.dataset.diff === diff;
    node.hidden = !(okS && okD);
    if (okS && okD) shown += 1;
  });
  document.querySelectorAll('[data-qa-bar]').forEach(bar => {
    const okS = status === 'all' || bar.dataset.group === status;
    const okD = diff === 'all' || bar.dataset.diff === diff;
    bar.classList.toggle('is-dimmed', !(okS && okD));
  });
  document.querySelectorAll('[data-qa-diff-card]').forEach(c => c.classList.toggle('on', c.dataset.qaDiffCard === diff));
  const emptyBox = document.getElementById('qaEmpty');
  if (emptyBox) emptyBox.hidden = shown > 0;
  const statusEl = document.getElementById('qaFilterStatus');
  if (statusEl) {
    statusEl.textContent = (status === 'all' && diff === 'all') ? '' : `${shown} soru gösteriliyor`;
  }
}

ACTIONS['qa-stu-status'] = el => {
  const st = el.dataset.status || 'all';
  document.querySelectorAll('[data-action="qa-stu-status"]').forEach(b => b.classList.toggle('on', b.dataset.status === st));
  applyStudentQaFilters();
};

ACTIONS['qa-stu-diff'] = el => {
  const raw = el.dataset.diff || 'all';
  const diff = el.classList.contains('qa-tier-btn') && el.classList.contains('on') ? 'all' : raw;
  document.querySelectorAll('[data-action="qa-stu-diff"].seg-tab').forEach(b => b.classList.toggle('on', b.dataset.diff === diff));
  applyStudentQaFilters();
};

ACTIONS['qa-stu-reset'] = () => {
  document.querySelectorAll('[data-action="qa-stu-status"]').forEach(b => b.classList.toggle('on', b.dataset.status === 'all'));
  document.querySelectorAll('[data-action="qa-stu-diff"].seg-tab').forEach(b => b.classList.toggle('on', b.dataset.diff === 'all'));
  applyStudentQaFilters();
};

CHANGES.qaSort = el => {
  const list = document.getElementById('qaList');
  if (!list) return;
  const items = [...list.querySelectorAll('[data-qa-item]')];
  const mode = el.value;
  items.sort((a, b) => {
    if (mode === 'asc') return Number(a.dataset.rate) - Number(b.dataset.rate);
    if (mode === 'desc') return Number(b.dataset.rate) - Number(a.dataset.rate);
    if (mode === 'blank') return Number(b.dataset.blank) - Number(a.dataset.blank);
    return Number(a.dataset.pos) - Number(b.dataset.pos);
  });
  items.forEach(item => list.appendChild(item));
};

function applyAttemptFilters() {
  const q = (document.querySelector('[data-input="attemptSearch"]')?.value || '').trim().toLocaleLowerCase('tr-TR');
  const status = document.querySelector('[data-change="attemptFilter"]')?.value || 'all';
  document.querySelectorAll('[data-attempt-row]').forEach(tr => {
    const okQ = !q || (tr.dataset.name || '').includes(q);
    const okS = status === 'all' || (status === 'done' ? tr.dataset.done === '1' : tr.dataset.done === '0');
    tr.hidden = !(okQ && okS);
  });
}
INPUTS.attemptSearch = applyAttemptFilters;
CHANGES.attemptFilter = applyAttemptFilters;

ACTIONS['quiz-export-csv'] = () => {
  const d = lastQuizResults;
  if (!d) return;
  const csvSafe = v => {
    const s = String(v ?? '');
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const lines = [
    ['Sınav', d.quiz.title, 'Sınıf', d.quiz.className || '', 'Ders', d.quiz.subjectName || ''].map(csvSafe).join(','),
    [],
    ['Öğrenci', 'Numara', 'Puan', 'Maksimum', 'Yüzde', 'Süre (sn)', 'Teslim'].map(csvSafe).join(','),
    ...d.attempts.map(a => [a.studentName, a.studentNo || '', a.score ?? '', a.maxScore ?? '', a.percent ?? '', a.durationSeconds ?? '', a.submittedAt ? fmtDate(a.submittedAt) : 'Devam ediyor'].map(csvSafe).join(',')),
    [],
    ['Soru No', 'Soru', 'Tür', 'Puan', 'Doğru Sayısı', 'Yanlış Sayısı', 'Boş', 'Başarı (%)', 'Zorluk'].map(csvSafe).join(','),
    ...(d.questionStats || []).map(q => [
      `S${q.position}`, q.text, q.kind === 'text' ? 'Açık uçlu' : 'Çoktan seçmeli', q.points,
      q.kind === 'text' ? q.fullMarksCount : q.correctCount,
      q.kind === 'text' ? q.zeroMarksCount : q.wrongCount,
      q.blankCount, q.correctRate ?? '', q.difficulty,
    ].map(csvSafe).join(',')),
  ].join('\r\n');
  const blob = new Blob([`\uFEFF${lines}`], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${(d.quiz.title || 'sinav-analiz').toLowerCase().replace(/[^a-z0-9çğıöşü]+/gi, '-').replace(/^-|-$/g, '') || 'sinav'}-analiz.csv`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1500);
};

function meterInline(percent) {
  return `<span class="meter"><span class="bar"><i data-w="${percent}"></i></span><b>%${percent}</b></span>`;
}

async function pageSinavOgrenci(id) {
  const data = await api(`/quizzes/${id}`);
  const quiz = data.quiz;
  const attempt = data.attempt;
  const finished = Boolean(attempt?.submittedAt);
  const now = Date.now();
  const opensAt = new Date(quiz.opensAt).getTime(), closesAt = new Date(quiz.closesAt).getTime();
  const header = head(quiz.title, `${quiz.timeLimitMinutes} dakika · kapanış ${fmtDate(quiz.closesAt)}`, '<a class="btn ghost" href="#/sinavlar">← Sınavlarım</a>');
  if (finished) {
    const rateMap = new Map((data.analytics?.questionRates || []).map(r => [r.questionId, r.classRate]));
    let correctCount = 0;
    let wrongCount = 0;
    let blankCount = 0;
    let pendingCount = 0;

    const chartItems = data.questions.map((qq, idx) => {
      const pos = qq.position || (idx + 1);
      const classRate = rateMap.get(qq.id) ?? null;
      const diffGroup = qaRateDifficultyGroup(classRate);
      if (qq.kind === 'text') {
        const pending = qq.awarded === null || qq.awarded === undefined;
        const answered = Boolean(qq.textAnswer && qq.textAnswer.trim());
        if (!answered) {
          blankCount += 1;
          return { position: pos, myPercent: 0, statusClass: 'is-muted', statusGroup: 'blank', diffGroup, statusLabel: 'Boş', classRate };
        }
        if (!attempt.graded || pending) {
          pendingCount += 1;
          return { position: pos, myPercent: null, statusClass: 'is-muted', statusGroup: 'pending', diffGroup, statusLabel: 'Değerlendiriliyor', classRate };
        }
        const p = qq.points ? Math.round((qq.awarded / qq.points) * 100) : 0;
        if (qq.awarded >= qq.points) correctCount += 1;
        else if (qq.awarded === 0) wrongCount += 1;
        const stGrp = qq.awarded >= qq.points ? 'ok' : 'bad';
        return { position: pos, myPercent: p, statusClass: qq.awarded >= qq.points ? 'is-easy' : qq.awarded > 0 ? 'is-mid' : 'is-hard', statusGroup: stGrp, diffGroup, statusLabel: `${qq.awarded}/${qq.points} puan`, classRate };
      }
      if (qq.selected === null || qq.selected === undefined) {
        blankCount += 1;
        return { position: pos, myPercent: 0, statusClass: 'is-muted', statusGroup: 'blank', diffGroup, statusLabel: 'Boş', classRate };
      }
      if (qq.selected === qq.correctIndex) {
        correctCount += 1;
        return { position: pos, myPercent: 100, statusClass: 'is-easy', statusGroup: 'ok', diffGroup, statusLabel: 'Doğru', classRate };
      }
      wrongCount += 1;
      return { position: pos, myPercent: 0, statusClass: 'is-hard', statusGroup: 'bad', diffGroup, statusLabel: 'Yanlış', classRate };
    });

    const diffLabelMap = { easy: 'Kolay', mid: 'Orta', hard: 'Zor', none: '' };
    const items = data.questions.map((qq, idx) => {
      const pos = qq.position || (idx + 1);
      const classRate = rateMap.get(qq.id);
      const diffGroup = qaRateDifficultyGroup(classRate);
      const diffTag = diffLabelMap[diffGroup] ? ` · Zorluk: ${diffLabelMap[diffGroup]}` : '';
      const rateMeta = classRate !== null && classRate !== undefined ? ` · Sınıf başarısı: %${classRate}${diffTag}` : '';
      if (qq.kind === 'text') {
        const pending = qq.awarded === null || qq.awarded === undefined;
        const answered = Boolean(qq.textAnswer && qq.textAnswer.trim());
        const grp = !answered ? 'blank' : (!attempt.graded || pending) ? 'pending' : qq.awarded >= qq.points ? 'ok' : 'bad';
        const stateTag = !answered ? 'Boş' : (!attempt.graded || pending) ? 'Değerlendiriliyor' : `${qq.awarded} / ${qq.points} puan`;
        return `<li class="result-q ${grp === 'ok' ? 'ok' : grp === 'bad' ? 'bad' : ''}" id="qa-item-${pos}" data-qa-item data-group="${grp}" data-diff="${diffGroup}">
          <div class="result-q-head"><strong>S${pos}. ${esc(qq.text)}</strong><span class="result-q-status ${grp}">${esc(stateTag)}</span></div>
          <small>Sizin cevabınız: ${qq.textAnswer ? esc(qq.textAnswer) : 'boş'}${rateMeta}</small></li>`;
      }
      const isBlank = qq.selected === null || qq.selected === undefined;
      const ok = !isBlank && qq.selected === qq.correctIndex;
      const grp = isBlank ? 'blank' : ok ? 'ok' : 'bad';
      const statusText = isBlank ? 'Boş bırakıldı' : ok ? `✓ Doğru (+${qq.points} puan)` : '✕ Yanlış';
      return `<li class="result-q ${ok ? 'ok' : isBlank ? '' : 'bad'}" id="qa-item-${pos}" data-qa-item data-group="${grp}" data-diff="${diffGroup}">
        <div class="result-q-head"><strong>S${pos}. ${esc(qq.text)}</strong><span class="result-q-status ${grp}">${esc(statusText)}</span></div>
        <small>Sizin cevabınız: ${isBlank ? 'boş' : esc(qq.options[qq.selected])}${ok ? '' : ` · Doğru cevap: ${esc(qq.options[qq.correctIndex])}`}${rateMeta}</small></li>`;
    }).join('');

    const easyQCount = chartItems.filter(c => c.diffGroup === 'easy').length;
    const midQCount = chartItems.filter(c => c.diffGroup === 'mid').length;
    const hardQCount = chartItems.filter(c => c.diffGroup === 'hard').length;
    const hasDiffData = (easyQCount + midQCount + hardQCount) > 0;
    const derivedStuDiffSummary = data.analytics?.difficultySummary || [
      { key: 'easy', label: 'Kolay (≥ %75)' },
      { key: 'mid', label: 'Orta (%45–74)' },
      { key: 'hard', label: 'Zor (< %45)' },
    ].map(t => {
      const sub = chartItems.filter(c => c.diffGroup === t.key);
      const myVals = sub.map(c => c.myPercent).filter(v => v !== null && v !== undefined);
      const clsVals = sub.map(c => c.classRate).filter(v => v !== null && v !== undefined);
      return {
        ...t,
        count: sub.length,
        myRate: myVals.length ? Math.round(myVals.reduce((x, y) => x + y, 0) / myVals.length) : null,
        classRate: clsVals.length ? Math.round(clsVals.reduce((x, y) => x + y, 0) / clsVals.length) : null,
      };
    });

    const myPercent = attempt.graded && attempt.maxScore ? Math.round((attempt.score / attempt.maxScore) * 100) : null;
    const classAvg = data.analytics?.classAverage;
    const compSegments = [
      { label: 'Doğru', count: correctCount, cls: 'is-ok' },
      { label: 'Yanlış', count: wrongCount, cls: 'is-bad' },
      { label: pendingCount ? 'Boş / Bekleyen' : 'Boş', count: blankCount + pendingCount, cls: 'is-blank' },
    ];
    const studentLegend = `<div class="qa-legend">
      <span class="qa-comp-item"><i class="qa-swatch is-ok" aria-hidden="true"></i>Doğru</span>
      <span class="qa-comp-item"><i class="qa-swatch is-bad" aria-hidden="true"></i>Yanlış</span>
      <span class="qa-comp-item"><i class="qa-swatch is-blank" aria-hidden="true"></i>Boş</span>
      ${rateMap.size ? '<span class="qa-comp-item"><i class="qa-swatch is-dot" aria-hidden="true"></i>Sınıf başarısı (%)</span>' : ''}
    </div>`;

    const recentComp = data.analytics?.recentComparison || [];

    return { html: `${header}
      <div class="stats stats-4">
        ${stat('Puanınız', attempt.graded ? `${attempt.score} / ${attempt.maxScore}` : 'Bekliyor', myPercent !== null ? `%${myPercent} başarı oranı` : 'Açık uçlu sorular bekleniyor', 'quiz', myPercent !== null && myPercent < 50 ? 'attention' : 'ok')}
        ${stat('Doğru · Yanlış', `${correctCount} / ${data.questions.length}`, `${wrongCount} yanlış · ${blankCount} boş`, 'check')}
        ${stat('Sınıf karşılaştırması', classAvg !== null && classAvg !== undefined ? `%${classAvg}` : '—', data.analytics?.rank ? `Sıralaman: ${data.analytics.rank}. / ${data.analytics.submittedCount} kişi` : `${data.analytics?.submittedCount || 1} teslim`, 'chart')}
        ${stat('Tamamlama süresi', fmtDuration(attempt.durationSeconds), `Teslim: ${fmtDate(attempt.submittedAt)}`, 'clock')}
      </div>
      <div class="quiz-charts-grid">
        ${panel('Soru bazlı performans grafiği', `${data.questions.length} soru · Çubuğa tıklayarak soruya inin`, `<div class="pad stack">${quizQuestionChartSvg(chartItems, classAvg ?? null, 'student')}${studentLegend}</div>`)}
        ${panel('Yanıt dağılımı özeti', `Toplam ${data.questions.length} soru`, `<div class="pad stack">${compositionBarHtml(compSegments)}
          <div class="qa-stu-metrics">
            <div><span>Doğru</span><strong>${correctCount}</strong></div>
            <div><span>Yanlış</span><strong>${wrongCount}</strong></div>
            <div><span>Boş</span><strong>${blankCount}</strong></div>
          </div>
        </div>`)}
      </div>
      ${(hasDiffData || recentComp.length) ? `<div class="quiz-charts-grid">
        ${panel('Zorluk derecesine göre karşılaştırma', 'Kolay, orta ve zor sorularda senin ve sınıfın başarısı', `<div class="pad stack">${quizDifficultyComparisonHtml(derivedStuDiffSummary, 'student', classAvg ?? null)}</div>`)}
        ${panel('Sınavlar arası karşılaştırmalı başarı', recentComp.length ? 'Tamamlanan sınavlarda senin puanın ve sınıf ortalaması' : 'Sınav karşılaştırma verisi', `<div class="pad stack">${quizComparativeChartSvg(recentComp, 'student')}</div>`)}
      </div>` : ''}
      <section class="panel" id="qaPanel">
        <div class="panel-head"><div><h2>Soru bazlı yanıt incelemesi</h2><small>Cevaplarınızı yanıt durumuna ve soru zorluğuna göre filtreleyerek inceleyin</small></div></div>
        <div class="toolbar">
          <div class="toolbar-group">
            <div class="seg-tabs" role="tablist" aria-label="Yanıt filtresi" data-stu-status-tabs>
              <button type="button" class="seg-tab on" data-action="qa-stu-status" data-status="all">Tümü (${data.questions.length})</button>
              <button type="button" class="seg-tab" data-action="qa-stu-status" data-status="ok">Doğru (${correctCount})</button>
              <button type="button" class="seg-tab" data-action="qa-stu-status" data-status="bad">Yanlış (${wrongCount})</button>
              <button type="button" class="seg-tab" data-action="qa-stu-status" data-status="blank">Boş (${blankCount})</button>
            </div>
            ${hasDiffData ? `<div class="seg-tabs" role="tablist" aria-label="Zorluk filtresi" data-stu-diff-tabs>
              <button type="button" class="seg-tab on" data-action="qa-stu-diff" data-diff="all">Tüm zorluklar</button>
              <button type="button" class="seg-tab" data-action="qa-stu-diff" data-diff="hard">Zor (${hardQCount})</button>
              <button type="button" class="seg-tab" data-action="qa-stu-diff" data-diff="mid">Orta (${midQCount})</button>
              <button type="button" class="seg-tab" data-action="qa-stu-diff" data-diff="easy">Kolay (${easyQCount})</button>
            </div>` : ''}
          </div>
          <span class="muted small" id="qaFilterStatus" aria-live="polite"></span>
        </div>
        <ul class="result-list">${items}</ul>
        <div class="qa-empty-filter" id="qaEmpty" hidden>
          <p>Seçilen yanıt durumu ve zorluk filtresine uyan soru yok.</p>
          <button type="button" class="btn ghost sm" data-action="qa-stu-reset">Filtreleri sıfırla</button>
        </div>
      </section>` };
  }
  if (!attempt && now < opensAt) return { html: `${header}${panel('Sınav', '', empty('Sınav henüz açılmadı', `Açılış: ${fmtDate(quiz.opensAt)}`))}` };
  if (!attempt && now > closesAt) return { html: `${header}${panel('Sınav', '', empty('Sınav kapandı', 'Bu sınava artık giremezsiniz.'))}` };
  if (!attempt) {
    return { html: `${header}<section class="panel"><div class="pad stack">
      <p>Bu sınav <strong>${data.questions.length} soru</strong> içerir ve <strong>${quiz.timeLimitMinutes} dakika</strong> sürer. Süre başladıktan sonra durdurulamaz; süre dolunca cevaplarınız otomatik gönderilir.</p>
      <div class="form-actions"><button class="btn primary lg" type="button" data-action="quiz-start" data-id="${esc(id)}">Sınavı başlat</button></div>
    </div></section>` };
  }
  return { html: `${header}${takeHtml(data, attempt)}`, after: () => startTimer(attempt.deadline) };
}

function takeHtml(data, attempt) {
  const questions = data.questions.map((qq, i) => {
    const legend = `<legend><span class="qnum">${i + 1}</span> ${esc(qq.text)} <small class="muted">(${qq.points} puan)</small></legend>`;
    const image = qq.hasImage ? `<img class="quiz-image" src="${apiUrl(`/files/quiz-question/${esc(qq.id)}`)}" alt="">` : '';
    if (qq.kind === 'text') {
      return `<fieldset class="quiz-question">${legend}${image}
        <textarea class="quiz-text" data-text-question="${esc(qq.id)}" rows="4" maxlength="2000" placeholder="Cevabınızı yazın">${esc(qq.textAnswer || '')}</textarea>
      </fieldset>`;
    }
    const selected = qq.selected;
    return `<fieldset class="quiz-question">${legend}${image}
      <div class="quiz-options">${qq.options.map((option, j) => `<label class="quiz-option ${selected === j ? 'on' : ''}">
        <input type="radio" name="q-${esc(qq.id)}" value="${j}" data-question="${esc(qq.id)}" ${selected === j ? 'checked' : ''}>
        <span>${esc(option)}</span></label>`).join('')}</div>
    </fieldset>`;
  }).join('');
  return `<div class="quiz-bar" role="timer" aria-live="off"><span>Kalan süre</span><strong id="quizTimer">--:--</strong><span class="muted small" id="quizSaved">Cevaplar kaydedildi</span></div>
    <form class="quiz-form" id="quizForm" data-form="quiz-submit" data-id="${esc(attempt.id)}">
      ${questions}
      <p class="form-error" data-error role="alert"></p>
      <div class="form-actions"><button class="btn primary lg" type="submit">Sınavı bitir ve gönder</button></div>
    </form>`;
}

let saveTimer = null;
function collectAnswers() {
  const answers = [];
  document.querySelectorAll('#quizForm input[type=radio]:checked').forEach(input => {
    answers.push({ questionId: input.dataset.question, selected: Number(input.value) });
  });
  document.querySelectorAll('#quizForm textarea[data-text-question]').forEach(area => {
    const text = area.value.trim();
    if (text) answers.push({ questionId: area.dataset.textQuestion, text });
  });
  return answers;
}

function startTimer(deadline) {
  clearQuizTimer();
  const end = new Date(deadline).getTime();
  const attemptId = document.querySelector('#quizForm')?.dataset.id;
  const tick = async () => {
    const left = Math.max(0, Math.floor((end - Date.now()) / 1000));
    const el = document.querySelector('#quizTimer');
    if (!el) { clearQuizTimer(); return; }
    el.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
    el.classList.toggle('late', left < 60);
    if (left <= 0) {
      clearQuizTimer();
      toast('Süre doldu, cevaplarınız gönderiliyor.');
      await api(`/quiz-attempts/${attemptId}/submit`, { method: 'POST', body: {} }).catch(() => {});
      refresh();
    }
  };
  tick();
  quizTimer = setInterval(tick, 1000);
  const scheduleSave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      const saved = document.querySelector('#quizSaved');
      try {
        await api(`/quiz-attempts/${attemptId}/answers`, { method: 'PUT', body: { answers: collectAnswers() } });
        if (saved) saved.textContent = 'Cevaplar kaydedildi';
      } catch (error) {
        if (saved) saved.textContent = error.message;
      }
    }, 600);
  };
  document.querySelectorAll('#quizForm input[type=radio]').forEach(input => {
    input.addEventListener('change', () => {
      input.closest('.quiz-options')?.querySelectorAll('.quiz-option').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
      scheduleSave();
    });
  });
  document.querySelectorAll('#quizForm textarea[data-text-question]').forEach(area => {
    area.addEventListener('input', scheduleSave);
  });
}

ACTIONS['quiz-start'] = async el => {
  await api(`/quizzes/${el.dataset.id}/attempts`, { method: 'POST', body: {} });
  refresh();
};

FORMS['quiz-submit'] = async form => {
  clearQuizTimer();
  clearTimeout(saveTimer);
  await api(`/quiz-attempts/${form.dataset.id}/answers`, { method: 'PUT', body: { answers: collectAnswers() } }).catch(() => {});
  const result = await api(`/quiz-attempts/${form.dataset.id}/submit`, { method: 'POST', body: {} });
  toast(result.graded
    ? `Sınavınız gönderildi: ${result.score} / ${result.maxScore}`
    : 'Sınavınız gönderildi. Açık uçlu sorular öğretmeniniz puanlayınca sonucunuz görünür.');
  refresh();
};

// ---------- Notlar (öğrenci: kendi; öğretmen/müdür: sınıf) ----------
async function pageNotlar(params) {
  if (state.me.role === 'student') {
    const data = await api('/grades/me');
    const subjectBars = barRows(data.subjects.map(sub => ({ label: `${sub.subjectName} (${sub.count} not)`, value: sub.average })), { emptyText: 'Henüz not yok' });
    const assignmentRows = data.assignments.map(a => `<tr><td><strong>${esc(a.title)}</strong></td><td>${esc(a.subjectName)}</td><td>${badge(a.grade, 'ok')}</td><td><small>${esc(a.feedback || '')}</small></td></tr>`).join('');
    const quizRows = data.quizzes.map(z => `<tr><td><strong>${esc(z.title)}</strong></td><td>${esc(z.subjectName)}</td><td>${z.score} / ${z.maxScore}</td><td>${meterInline(z.percent)}</td></tr>`).join('');
    return { html: `${head('Notlarım', 'Derslere göre ortalamanız, ödev notlarınız ve sınav sonuçlarınız.')}
      ${panel('Derslere göre ortalama', '', `<div class="pad">${subjectBars}</div>`)}
      ${panel('Ödev notları', '', data.assignments.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Ödev</th><th>Ders</th><th>Not</th><th>Geri bildirim</th></tr></thead><tbody>${assignmentRows}</tbody></table></div>` : empty('Henüz not yok', 'Öğretmeniniz notlandırdığında burada görünür.'))}
      ${panel('Sınav sonuçları', '', data.quizzes.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Sınav</th><th>Ders</th><th>Puan</th><th>Yüzde</th></tr></thead><tbody>${quizRows}</tbody></table></div>` : empty('Sınav sonucu yok', 'Tamamladığınız sınavların sonuçları burada görünür.'))}` };
  }
  const classes = state.me.role === 'teacher'
    ? uniqueBy(state.teaching.map(t => ({ id: t.classId, name: t.className })), 'id')
    : state.classes;
  if (!classes.length) return { html: `${head('Notlar')}${panel('Notlar', '', empty('Sınıf yok', 'Sınıf atandığında not grafikleri burada görünür.'))}` };
  const classId = classes.some(c => c.id === params.classId) ? params.classId : classes[0].id;
  const data = await api(`/grades/class?classId=${classId}`);
  const select = `<select data-change="gradeClass" aria-label="Sınıf seç">${classes.map(c => `<option value="${esc(c.id)}" ${c.id === classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
  return { html: `${head('Notlar', 'Sınıf bazında ödev ve sınav ortalamaları ile not dağılımı.', select)}
    <div class="two-col">
      ${panel('Ödev ortalamaları', '', `<div class="pad">${barRows(data.assignments.map(a => ({ label: `${a.title} · ${a.subjectName}`, value: a.average })), { emptyText: 'Notlandırılmış ödev yok' })}</div>`)}
      ${panel('Sınav ortalamaları', '', `<div class="pad">${barRows(data.quizzes.map(z => ({ label: `${z.title} · ${z.subjectName}`, value: z.average })), { emptyText: 'Teslim edilmiş sınav yok' })}</div>`)}
    </div>
    ${panel('Not dağılımı', 'ödev notları', `<div class="pad">${distributionRows(data.distribution)}</div>`)}` };
}
CHANGES.gradeClass = el => setQuery('notlar', { classId: el.value });

// ---------- Davranış, Puanlarım, Ders programı, Takvim, Karne (v16) ----------
const POSITIVE_REASONS = ['Derse katılım', 'Yardımseverlik', 'Üstün çaba', 'Ödev hazırlığı', 'Takım çalışması'];
const NEGATIVE_REASONS = ['Dikkat dağınıklığı', 'Ödev eksik', 'Derse geç kalma', 'Kurallara uymama'];
const KIND_LABEL = { sinav: 'Sınav', tatil: 'Tatil', etkinlik: 'Etkinlik', toplanti: 'Toplantı', odev: 'Ödev' };
const DAY_NAMES = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'];
const isoDay = d => d.toISOString().slice(0, 10);
function calendarCells(year, month) {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  return Array.from({ length: 42 }, (_, i) => new Date(Date.UTC(year, month, 1 - offset + i)));
}
const teacherClasses = () => uniqueBy(state.teaching.map(t => ({ id: t.classId, name: t.className })), 'id');

CHANGES.classPick = el => setQuery(el.dataset.page, { classId: el.value });

async function pageDavranis(params) {
  const classes = state.me.role === 'teacher' ? teacherClasses() : state.classes;
  if (!classes.length) return { html: `${head('Davranış', 'Öğrencilere puan verin ve gözlem notu ekleyin.')}${panel('Davranış', '', empty('Sınıf yok', 'Sınıf atandığında burada görünür.'))}` };
  const classId = classes.some(c => c.id === params.classId) ? params.classId : classes[0].id;
  const { students, recent } = await api(`/behavior/class?classId=${classId}`);
  const select = `<select data-change="classPick" data-page="davranis" aria-label="Sınıf seç">${classes.map(c => `<option value="${esc(c.id)}" ${c.id === classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
  const cards = students.map(st => `
    <article class="behave-card">
      <div class="behave-top">
        <span class="avatar sm ${tone('student')}">${esc(initials(st.name))}</span>
        <div class="behave-name"><strong>${esc(st.name)}</strong><small class="muted">${esc(st.studentNo || '')}</small></div>
        <span class="behave-total ${st.total < 0 ? 'neg' : ''}">${st.total > 0 ? '+' : ''}${st.total}</span>
      </div>
      <div class="badge-row">${st.badges.map(b => `<span class="badge-pill">${esc(b)}</span>`).join('') || '<span class="muted small">Henüz rozet yok</span>'}</div>
      <div class="behave-actions">
        <button class="btn ghost sm" type="button" data-action="behavior-open" data-student="${esc(st.id)}" data-name="${esc(st.name)}" data-class="${esc(classId)}" data-sign="1">+ Puan</button>
        <button class="btn ghost sm" type="button" data-action="behavior-open" data-student="${esc(st.id)}" data-name="${esc(st.name)}" data-class="${esc(classId)}" data-sign="-1">− Puan</button>
        <button class="btn ghost sm" type="button" data-action="note-open" data-student="${esc(st.id)}" data-name="${esc(st.name)}">Gözlem</button>
        <a class="btn ghost sm" href="#/karne?id=${esc(st.id)}">Karne</a>
      </div>
    </article>`).join('');
  const feed = recent.map(r => `<li class="feed-row">
      <span class="feed-points ${r.points < 0 ? 'neg' : ''}">${r.points > 0 ? '+' : ''}${r.points}</span>
      <div><strong>${esc(r.studentName)}</strong><small class="muted">${esc(r.reason || 'Gerekçe yok')} · ${esc(r.teacherName || '')} · ${esc(fmtDate(r.createdAt))}</small></div>
      ${r.canDelete ? `<button class="icon-btn sm" type="button" data-action="behavior-del" data-id="${esc(r.id)}" aria-label="Kaydı sil">${icon('trash')}</button>` : ''}
    </li>`).join('');
  return { html: `${head('Davranış', 'Puan verin, rozetleri takip edin, gözlem notlarını gerekirse veliyle paylaşın.', select)}
    <div class="behave-grid">${cards || empty('Öğrenci yok', 'Bu sınıfa öğrenci atandığında burada görünür.')}</div>
    ${panel('Son hareketler', `${recent.length} kayıt`, recent.length ? `<ul class="feed-list">${feed}</ul>` : empty('Henüz kayıt yok', 'Puan verdiğinizde burada görünür.'))}` };
}

ACTIONS['behavior-open'] = el => {
  const sign = Number(el.dataset.sign);
  const reasons = sign > 0 ? POSITIVE_REASONS : NEGATIVE_REASONS;
  openModal(`${el.dataset.name} · ${sign > 0 ? 'Puan ver' : 'Puan düş'}`, `<form class="stack" data-form="behavior-give" data-student="${esc(el.dataset.student)}" data-class="${esc(el.dataset.class)}">
    <label class="field"><span>Puan</span><select name="points">${[1, 2, 3, 4, 5].map(v => `<option value="${sign * v}">${sign > 0 ? '+' : ''}${sign * v}</option>`).join('')}</select></label>
    <div class="reason-chips">${reasons.map(r => `<button type="button" class="ai-chip" data-action="reason-pick" data-text="${esc(r)}">${esc(r)}</button>`).join('')}</div>
    <label class="field"><span>Gerekçe</span><input name="reason" maxlength="120" placeholder="Örn. Derse aktif katılım"></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kaydet</button></div>
  </form>`);
};
ACTIONS['reason-pick'] = el => { const input = document.querySelector('form[data-form=behavior-give] [name=reason]'); if (input) input.value = el.dataset.text; };
FORMS['behavior-give'] = async form => {
  await api('/behavior', { method: 'POST', body: { studentId: form.dataset.student, classId: form.dataset.class, points: Number(val(form, 'points')), reason: val(form, 'reason').trim() } });
  closeModal();
  toast('Puan kaydedildi');
  refresh();
};
ACTIONS['behavior-del'] = async el => {
  const yes = await confirmDialog('Puan kaydını sil', 'Bu puan kaydı silinecek ve öğrencinin toplamı yeniden hesaplanacak.');
  if (!yes) return;
  await api(`/behavior/${el.dataset.id}`, { method: 'DELETE' });
  toast('Kayıt silindi');
  refresh();
};

ACTIONS['note-open'] = el => openModal(`${el.dataset.name} · Gözlem notu`, `<form class="stack" data-form="student-note" data-student="${esc(el.dataset.student)}">
    <label class="field"><span>Not</span><textarea name="body" rows="4" maxlength="1000" required placeholder="Gözleminizi kısa ve nesnel yazın."></textarea></label>
    <label class="switch switch-line"><input type="checkbox" name="shared"><span class="switch-ui" aria-hidden="true"></span>
      <span><strong>Veliyle paylaş</strong><small>İşaretlerseniz çocuğun velisi bu notu görür.</small></span></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Notu kaydet</button></div>
  </form>`);
FORMS['student-note'] = async form => {
  await api('/student-notes', { method: 'POST', body: { studentId: form.dataset.student, body: val(form, 'body').trim(), sharedWithParent: form.querySelector('[name=shared]').checked } });
  closeModal();
  toast('Gözlem notu kaydedildi');
  refresh();
};

async function pagePuanlarim() {
  const data = await api(`/behavior/student/${state.me.id}`);
  const events = data.events.map(e => `<li class="feed-row">
      <span class="feed-points ${e.points < 0 ? 'neg' : ''}">${e.points > 0 ? '+' : ''}${e.points}</span>
      <div><strong>${esc(e.reason || 'Gerekçe yok')}</strong><small class="muted">${esc(e.className)} · ${esc(e.teacherName || '')} · ${esc(fmtDate(e.createdAt))}</small></div>
    </li>`).join('');
  return { html: `${head('Puanlarım', 'Davranış puanlarınız ve kazandığınız rozetler.', `<a class="btn ghost" href="#/karne?id=${esc(state.me.id)}">Karnemi görüntüle</a>`)}
    <div class="stats">
      ${stat('Toplam puan', `${data.total > 0 ? '+' : ''}${data.total}`, 'Tüm derslerde', 'star')}
      ${stat('Olumlu', data.positive, 'Aldığınız artı puan sayısı', 'check')}
      ${stat('Rozet', data.badges.length, 'Kazandığınız rozet', 'spark')}
    </div>
    ${panel('Rozetlerim', '', `<div class="pad badge-row">${data.badges.map(b => `<span class="badge-pill big">${esc(b)}</span>`).join('') || '<span class="muted">Henüz rozet yok. Derste aktif olarak ilk rozetini kazan!</span>'}</div>`)}
    ${panel('Son puanlar', `${data.events.length} kayıt`, data.events.length ? `<ul class="feed-list">${events}</ul>` : empty('Henüz puan yok', 'Öğretmeniniz puan verdiğinde burada görünür.'))}` };
}

async function pageProgram(params) {
  const role = state.me.role;
  const classes = role === 'teacher' ? teacherClasses() : role === 'principal' ? state.classes : [];
  const classId = params.classId || '';
  const { slots } = await api(`/timetable${classId ? `?classId=${encodeURIComponent(classId)}` : ''}`);
  const columns = DAY_NAMES.map((day, i) => {
    const list = slots.filter(s => s.weekday === i + 1);
    return `<section class="day-col"><p class="day-title">${day}</p>${list.length ? list.map(s => `
      <article class="slot-card">
        <header><span class="slot-time">${esc(s.startsAt)} – ${esc(s.endsAt)}</span>
          ${s.canDelete ? `<button class="icon-btn sm" type="button" data-action="slot-del" data-id="${esc(s.id)}" aria-label="Dersi sil">${icon('trash')}</button>` : ''}</header>
        <strong>${esc(s.subjectName)}</strong>
        <small class="muted">${esc(s.className)}${s.room ? ` · ${esc(s.room)}` : ''}</small>
        <small class="muted">${esc(s.teacherName)}</small>
      </article>`).join('') : '<p class="muted small day-empty">Ders yok</p>'}</section>`;
  }).join('');
  const select = classes.length
    ? `<select data-change="classPick" data-page="program" aria-label="Sınıf seç"><option value="">Tümü</option>${classes.map(c => `<option value="${esc(c.id)}" ${c.id === classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>` : '';
  const addButton = role === 'teacher' || role === 'principal'
    ? `<button class="btn primary" type="button" data-action="slot-new">${icon('plus')}<span>Ders ekle</span></button>` : '';
  return { html: `${head('Ders programı', 'Haftalık program. Öğretmen ve sınıf çakışmaları otomatik engellenir.', addButton + select)}
    <div class="week-grid">${columns}</div>` };
}

ACTIONS['slot-new'] = () => {
  const teacher = state.me.role === 'teacher';
  openModal('Ders ekle', `<form class="stack" data-form="slot-create">
    ${teacher
      ? `<label class="field"><span>Sınıf ve ders</span><select name="pair">${state.teaching.map(t => `<option value="${esc(t.classId)}|${esc(t.subjectId)}">${esc(t.className)} · ${esc(t.subjectName)}</option>`).join('')}</select></label>`
      : `<div class="grid-2"><label class="field"><span>Sınıf</span><select name="classId">${state.classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
         <label class="field"><span>Ders</span><select name="subjectId">${state.subjects.map(sj => `<option value="${esc(sj.id)}">${esc(sj.name)}</option>`).join('')}</select></label></div>`}
    <div class="grid-2">
      <label class="field"><span>Gün</span><select name="weekday">${DAY_NAMES.map((d, i) => `<option value="${i + 1}">${d}</option>`).join('')}</select></label>
      <label class="field"><span>Derslik</span><input name="room" maxlength="40" placeholder="Örn. Lab 2"></label>
    </div>
    <div class="grid-2">
      <label class="field"><span>Başlangıç</span><input name="startsAt" type="time" required value="08:30"></label>
      <label class="field"><span>Bitiş</span><input name="endsAt" type="time" required value="09:10"></label>
    </div>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Dersi ekle</button></div>
  </form>`);
};
FORMS['slot-create'] = async form => {
  const body = { weekday: Number(val(form, 'weekday')), room: val(form, 'room').trim(), startsAt: val(form, 'startsAt'), endsAt: val(form, 'endsAt') };
  if (form.querySelector('[name=pair]')) {
    const [classId, subjectId] = val(form, 'pair').split('|');
    body.classId = classId;
    body.subjectId = subjectId;
  } else {
    body.classId = val(form, 'classId');
    body.subjectId = val(form, 'subjectId');
  }
  await api('/timetable', { method: 'POST', body });
  closeModal();
  toast('Ders programa eklendi');
  refresh();
};
ACTIONS['slot-del'] = async el => {
  const yes = await confirmDialog('Dersi sil', 'Bu ders programdan kaldırılacak.');
  if (!yes) return;
  await api(`/timetable/${el.dataset.id}`, { method: 'DELETE' });
  toast('Ders silindi');
  refresh();
};

async function pageTakvim(params) {
  const now = new Date();
  const year = Number(params.y) || now.getUTCFullYear();
  const month = (Number(params.m) || now.getUTCMonth() + 1) - 1;
  const cells = calendarCells(year, month);
  const { items } = await api(`/calendar?from=${isoDay(cells[0])}&to=${isoDay(cells[41])}`);
  const byDate = {};
  items.forEach(item => { (byDate[item.date] = byDate[item.date] || []).push(item); });
  const selected = params.d || isoDay(now);
  const monthLabel = new Date(Date.UTC(year, month, 1)).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const prev = month === 0 ? [year - 1, 12] : [year, month];
  const next = month === 11 ? [year + 1, 1] : [year, month + 2];
  const grid = cells.map(d => {
    const key = isoDay(d);
    const list = byDate[key] || [];
    return `<button class="cal-cell ${d.getUTCMonth() === month ? '' : 'out'} ${key === isoDay(now) ? 'today' : ''} ${key === selected ? 'sel' : ''}" type="button" data-action="cal-day" data-day="${key}" data-y="${year}" data-m="${month + 1}">
      <span class="cal-num">${d.getUTCDate()}</span>
      <span class="cal-dots">${list.slice(0, 3).map(i => `<i class="dot k-${esc(i.kind)}"></i>`).join('')}${list.length > 3 ? `<small>+${list.length - 3}</small>` : ''}</span>
    </button>`;
  }).join('');
  const dayItems = byDate[selected] || [];
  const agenda = dayItems.map(i => `<li class="cal-item k-${esc(i.kind)}">
      <span class="cal-kind">${esc(KIND_LABEL[i.kind] || i.kind)}</span>
      <div><strong>${esc(i.title)}</strong><small class="muted">${esc(i.className || 'Okul geneli')}${i.description ? ` · ${esc(i.description)}` : ''}</small></div>
      ${i.origin === 'etkinlik' && i.canDelete ? `<button class="icon-btn sm" type="button" data-action="event-del" data-id="${esc(i.id)}" aria-label="Etkinliği sil">${icon('trash')}</button>` : ''}
    </li>`).join('');
  const canAdd = state.me.role === 'teacher' || state.me.role === 'principal';
  const dayTitle = new Date(`${selected}T00:00:00Z`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long', timeZone: 'UTC' });
  return { html: `${head('Takvim', 'Sınavlar, tatiller, toplantılar, etkinlikler ve ödev teslimleri tek takvimde.',
      canAdd ? `<button class="btn primary" type="button" data-action="event-new" data-day="${esc(selected)}">${icon('plus')}<span>Etkinlik ekle</span></button>` : '')}
    <div class="cal-layout">
      <section class="panel">
        <div class="cal-head">
          <button class="icon-btn" type="button" data-action="cal-nav" data-y="${prev[0]}" data-m="${prev[1]}" aria-label="Önceki ay">‹</button>
          <strong class="cal-title">${esc(monthLabel)}</strong>
          <button class="icon-btn" type="button" data-action="cal-nav" data-y="${next[0]}" data-m="${next[1]}" aria-label="Sonraki ay">›</button>
        </div>
        <div class="cal-weekdays">${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cts', 'Paz'].map(d => `<span>${d}</span>`).join('')}</div>
        <div class="cal-grid">${grid}</div>
      </section>
      <section class="panel">
        <div class="panel-head"><div><h2>${esc(dayTitle)}</h2><small class="muted">${dayItems.length} kayıt</small></div></div>
        ${dayItems.length ? `<ul class="cal-list">${agenda}</ul>` : empty('Bu gün boş', 'Bu güne etkinlik eklemek için "Etkinlik ekle" düğmesini kullanın.')}
      </section>
    </div>` };
}

ACTIONS['cal-nav'] = el => setQuery('takvim', { y: el.dataset.y, m: el.dataset.m });
ACTIONS['cal-day'] = el => setQuery('takvim', { y: el.dataset.y, m: el.dataset.m, d: el.dataset.day });
ACTIONS['event-new'] = el => {
  const day = el.dataset.day || isoDay(new Date());
  const classes = state.me.role === 'teacher' ? teacherClasses() : state.classes;
  openModal('Etkinlik ekle', `<form class="stack" data-form="event-create">
    <label class="field"><span>Başlık</span><input name="title" required minlength="2" maxlength="140" placeholder="Örn. 6/A kısa sınav"></label>
    <div class="grid-2">
      <label class="field"><span>Tür</span><select name="kind">${Object.entries(KIND_LABEL).filter(([k]) => k !== 'odev').map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label>
      <label class="field"><span>Tarih</span><input name="date" type="date" required value="${esc(day)}"></label>
    </div>
    <label class="field"><span>Sınıf</span><select name="classId">${state.me.role === 'principal' ? '<option value="">Okul geneli</option>' : ''}${classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
    <label class="field"><span>Açıklama</span><input name="description" maxlength="500" placeholder="İsteğe bağlı"></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kaydet</button></div>
  </form>`);
};
FORMS['event-create'] = async form => {
  const classId = val(form, 'classId');
  await api('/calendar', { method: 'POST', body: { title: val(form, 'title').trim(), kind: val(form, 'kind'), date: val(form, 'date'), classId: classId || null, description: val(form, 'description').trim() } });
  closeModal();
  toast('Etkinlik eklendi');
  refresh();
};
ACTIONS['event-del'] = async el => {
  const yes = await confirmDialog('Etkinliği sil', 'Bu etkinlik takvimden kaldırılacak.');
  if (!yes) return;
  await api(`/calendar/${el.dataset.id}`, { method: 'DELETE' });
  toast('Etkinlik silindi');
  refresh();
};

async function pageKarne(params) {
  const id = params.id || state.me.id;
  const data = await api(`/reports/student/${encodeURIComponent(id)}`);
  const grades = data.grades.subjects.map(s => `<tr><td>${esc(s.subjectName)}</td><td>${s.count}</td><td><strong>${s.average}</strong></td></tr>`).join('');
  const attendance = data.attendance.subjects.map(s => `<tr><td>${esc(s.subjectName)}</td><td>${s.total}</td><td>${s.present}</td><td>${pct(s.present, s.total) === null ? '—' : `%${pct(s.present, s.total)}`}</td></tr>`).join('');
  const notes = data.notes.map(n => `<li><small class="muted">${esc(fmtDate(n.createdAt))} · ${esc(n.teacherName || '')}</small><p>${esc(n.body)}</p></li>`).join('');
  return { html: `<div class="no-print print-bar"><a class="btn ghost" href="javascript:history.back()">← Geri</a><a class="btn ghost" href="${apiUrl(`/reports/student/${esc(data.student.id)}/pdf`)}" download>PDF indir</a><button class="btn primary" type="button" data-action="print">${icon('file')}<span>Yazdır / PDF olarak kaydet</span></button></div>
    <article class="report-sheet">
      <header class="report-head">
        <div><p class="eyebrow">Öğrenci karnesi</p><h1>${esc(data.student.name)}</h1><p class="muted">${esc(data.student.className || 'Sınıfsız')} · Okul no: ${esc(data.student.studentNo || '—')}</p></div>
        <div class="report-date">Oluşturulma: ${esc(fmtDate(data.generatedAt))}</div>
      </header>
      <section><h2>Derslere göre başarı</h2>${grades ? `<table class="table report-table"><thead><tr><th>Ders</th><th>Not sayısı</th><th>Ortalama</th></tr></thead><tbody>${grades}</tbody></table>` : '<p class="muted">Henüz not yok.</p>'}</section>
      <section><h2>Devam</h2>${attendance ? `<table class="table report-table"><thead><tr><th>Ders</th><th>Toplam ders</th><th>Geldi</th><th>Devam</th></tr></thead><tbody>${attendance}</tbody></table>` : '<p class="muted">Henüz yoklama yok.</p>'}</section>
      <section><h2>Davranış</h2><p>Toplam puan: <strong>${data.behavior.total}</strong> · Olumlu: ${data.behavior.positive} · Olumsuz: ${data.behavior.negative}</p>
        <p>Rozetler: ${data.behavior.badges.length ? data.behavior.badges.map(b => esc(b)).join(', ') : 'Henüz rozet yok'}</p></section>
      <section><h2>Öğretmen notları</h2>${notes ? `<ul class="report-notes">${notes}</ul>` : '<p class="muted">Veliyle paylaşılmış not yok.</p>'}</section>
    </article>` };
}
ACTIONS['print'] = () => window.print();

// ---------- Canlı yarışma (Kahoot tarzı) (v17) ----------
const LIVE_SHAPES = [['▲', 'live-red'], ['◆', 'live-blue'], ['●', 'live-yellow'], ['■', 'live-green']];
let liveCtx = null;
let liveOffset = 0; // sunucu saati - istemci saati (sayaçların doğru akması için)

function tickLiveTimers() {
  document.querySelectorAll('[data-ends]').forEach(el => {
    const left = Math.max(0, Math.ceil((new Date(el.dataset.ends).getTime() - (Date.now() + liveOffset)) / 1000));
    const label = el.querySelector('span');
    if (label) label.textContent = String(left);
    el.classList.toggle('late', left <= 5);
  });
}

// Durumu düzenli çeker; yalnızca değişince yeniden çizer (telefonda titremeyi önler).
function startLive(id, render) {
  const ctx = { id, render, last: null, tick: null };
  liveCtx = ctx;
  ctx.tick = async () => {
    try {
      const s = await api(`/live/${id}/state`);
      if (liveCtx !== ctx) return;
      liveOffset = new Date(s.serverNow).getTime() - Date.now();
      const key = JSON.stringify(s);
      if (key !== ctx.last) {
        ctx.last = key;
        const root = document.querySelector('#liveRoot');
        if (root) root.innerHTML = render(s);
      }
      tickLiveTimers();
    } catch (error) {
      if (liveCtx !== ctx) return;
      const root = document.querySelector('#liveRoot');
      if (root) root.innerHTML = `<div class="empty"><h3>Yarışmaya bağlanılamadı</h3><p>${esc(error.message)}</p></div>`;
    }
  };
  ctx.tick();
  every(ctx.tick, 2000);
  every(tickLiveTimers, 250);
}

async function pageCanli(params) {
  if (state.me.role === 'student') return params.id ? livePlayerPage(params.id) : liveJoinPage();
  if (!params.id) {
    return { html: `${head('Canlı yarışma', 'Bir sınavın yanında "Canlı başlat" düğmesine basarak yarışmayı açın.', '<a class="btn ghost" href="#/sinavlar">Sınavlara git</a>')}${panel('Canlı yarışma', '', empty('Yarışma seçilmedi', 'Yarışmayı sınavlar sayfasından başlatabilirsiniz.'))}` };
  }
  return {
    html: `${head('Canlı yarışma', 'Bu ekranı projeksiyonda gösterin. Öğrenciler telefonlarından şıklara dokunur.', '<a class="btn ghost" href="#/sinavlar">← Sınavlar</a>')}<div id="liveRoot" class="live-root"><div class="loading">Yükleniyor…</div></div>`,
    after: () => startLive(params.id, hostHtml),
  };
}

function hostHtml(s) {
  const boardPanel = `<aside class="live-board"><h3>Liderlik</h3>${s.leaderboard.length
    ? `<ol>${s.leaderboard.map((p, i) => `<li><span class="lb-rank">${i + 1}</span><strong>${esc(p.name)}</strong><span>${p.score}</span></li>`).join('')}</ol>`
    : '<p class="muted small">Henüz puan yok</p>'}</aside>`;
  if (s.status === 'lobby') {
    return `<section class="live-stage">
      <p class="eyebrow">${esc(s.className)} · ${esc(s.subjectName)}</p>
      <h2 class="live-title">${esc(s.quizTitle)}</h2>
      <div class="live-pin"><span>YARIŞMA PIN</span><strong>${esc(s.pin)}</strong></div>
      <p class="muted">Öğrenciler telefonlarından <b>Canlı yarışma</b> sayfasına gidip bu PIN'i girer.</p>
      <div class="live-players">${(s.players || []).map(p => `<span class="live-chip">${esc(p.name)}</span>`).join('') || '<span class="muted">Henüz kimse katılmadı</span>'}</div>
      <div class="live-foot">
        <button class="btn primary lg" type="button" data-action="live-start" data-id="${esc(s.id)}">Yarışmayı başlat (${s.playersCount} katılımcı)</button>
        <button class="btn ghost" type="button" data-action="live-end" data-id="${esc(s.id)}">İptal et</button>
      </div>
    </section>`;
  }
  if (s.status === 'finished') {
    return `<section class="live-stage">
      <p class="eyebrow">Yarışma bitti</p>
      <h2 class="live-title">${esc(s.quizTitle)}</h2>
      <div class="podium">${s.leaderboard.slice(0, 3).map((p, i) => `<div class="podium-step p${i + 1}"><b>${i + 1}</b><strong>${esc(p.name)}</strong><span>${p.score} puan</span></div>`).join('')}</div>
      <p class="muted">Katılımcıların doğru cevap puanları sınav sonucu olarak kaydedildi.</p>
      <div class="live-foot">${s.quizId ? `<a class="btn primary" href="#/sinav?id=${esc(s.quizId)}">Soru analizi ve istatistikler</a>` : ''}<a class="btn ${s.quizId ? 'ghost' : 'primary'}" href="#/sinavlar">Sınavlara dön</a></div>
    </section>${boardPanel}`;
  }
  const question = s.question;
  const reveal = s.status === 'reveal';
  const options = question.options.map((text, i) => {
    const [shape, cls] = LIVE_SHAPES[i];
    const correct = reveal && question.correctIndex === i;
    return `<div class="live-option ${cls} ${correct ? 'correct' : ''} ${reveal && !correct ? 'dim' : ''}">
      <span class="live-shape">${shape}</span><span class="live-text">${esc(text)}</span>${reveal ? `<b class="live-count">${s.breakdown[i]}</b>` : ''}</div>`;
  }).join('');
  const timer = s.status === 'question'
    ? `<div class="live-timer" data-ends="${esc(s.endsAt)}"><span>--</span></div>`
    : '<div class="live-timer"><span>✓</span></div>';
  const action = reveal
    ? `<button class="btn primary lg" type="button" data-action="live-next" data-id="${esc(s.id)}">${s.index + 1 < s.total ? 'Sonraki soru' : 'Yarışmayı bitir'}</button>`
    : `<button class="btn primary lg" type="button" data-action="live-reveal" data-id="${esc(s.id)}">Cevabı göster</button>`;
  return `<section class="live-stage">
      <header class="live-head"><span class="live-counter">Soru ${s.index + 1} / ${s.total} · ${question.points} puan</span>${timer}<span class="live-answers">${s.answered} / ${s.playersCount} yanıt</span></header>
      <h2 class="live-question">${esc(question.text)}</h2>
      ${question.imageUrl ? `<img class="live-image" src="${esc(question.imageUrl)}" alt="Soru görseli">` : ''}
      <div class="live-options">${options}</div>
      <footer class="live-foot">${action}<button class="btn ghost" type="button" data-action="live-end" data-id="${esc(s.id)}">Yarışmayı sonlandır</button></footer>
    </section>${boardPanel}`;
}

function liveJoinPage() {
  return { html: `${head('Canlı yarışma', 'Öğretmeninizin ekranındaki 6 haneli PIN kodunu girin.')}
    <section class="panel join-panel"><div class="pad join-box">
      <span class="kicker">PIN ile katıl</span>
      <form class="join-form" data-form="live-join">
        <input name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="000000" required autocomplete="off" aria-label="Yarışma PIN kodu">
        <button class="btn primary lg" type="submit">Katıl</button>
      </form>
      <p class="form-error" data-error role="alert"></p>
    </div></section>` };
}

function livePlayerPage(id) {
  return { html: '<div id="liveRoot" class="live-root play-root"><div class="loading">Bağlanılıyor…</div></div>', after: () => startLive(id, playerHtml) };
}

// Telefon ekranı: yalnızca şıklar. Soru metni ve görsel öğretmenin ekranındadır.
function playerHtml(s) {
  if (s.status === 'lobby') {
    return `<section class="play-screen"><p class="play-hi">Merhaba ${esc(firstName(state.me.name))}!</p>
      <h2>Öğretmen yarışmayı başlatınca soru gelecek</h2><div class="play-wait"><i></i><i></i><i></i></div>
      <p class="muted">${esc(s.quizTitle)}</p></section>`;
  }
  if (s.status === 'question') {
    if (s.answered) return '<section class="play-screen"><div class="play-check">✓</div><h2>Cevabın gönderildi</h2><p class="muted">Sonucu öğretmen gösterdiğinde öğreneceksin.</p></section>';
    return `<section class="play-screen play-options">
      <div class="play-timer" data-ends="${esc(s.endsAt)}"><span>--</span></div>
      <div class="play-grid">${s.options.map((text, i) => {
        const [shape, cls] = LIVE_SHAPES[i];
        return `<button class="play-tile ${cls}" type="button" data-action="live-answer" data-id="${esc(s.id)}" data-index="${i}"><span class="live-shape">${shape}</span><span>${esc(text)}</span></button>`;
      }).join('')}</div></section>`;
  }
  if (s.status === 'reveal') {
    const headline = !s.answered ? 'Süre doldu' : s.myCorrect ? 'Doğru!' : 'Yanlış';
    const mark = !s.answered ? '–' : s.myCorrect ? '✓' : '✕';
    return `<section class="play-screen"><div class="play-result ${s.myCorrect ? 'ok' : 'bad'}">${mark}</div><h2>${headline}</h2>
      ${s.myCorrect ? `<p class="play-points">+${s.myPoints} puan</p>` : ''}
      <p class="muted">Doğru cevap: <b>${esc(s.options[s.correctIndex])}</b></p>
      <p>Toplam <b>${s.score}</b> puan · ${s.rank}. sırada</p></section>`;
  }
  return `<section class="play-screen"><p class="play-hi">Yarışma bitti!</p><h2>${s.rank}. oldun</h2><p>Toplam <b>${s.score}</b> puan</p></section>`;
}

const liveAct = name => async el => {
  await api(`/live/${el.dataset.id}/${name}`, { method: 'POST', body: {} });
  if (liveCtx) liveCtx.last = null;
  await liveCtx?.tick();
};
ACTIONS['live-create'] = async el => {
  const { id, pin } = await api('/live', { method: 'POST', body: { quizId: el.dataset.id } });
  toast(`Yarışma açıldı · PIN ${pin}`);
  setQuery('canli', { id });
};
ACTIONS['live-start'] = liveAct('start');
ACTIONS['live-reveal'] = liveAct('reveal');
ACTIONS['live-next'] = liveAct('next');
ACTIONS['live-end'] = async el => {
  const yes = await confirmDialog('Yarışmayı sonlandır', 'Yarışma şimdi bitirilecek ve katılımcıların sonuçları sınav notlarına yazılacak.');
  if (yes) await liveAct('end')(el);
};
ACTIONS['live-answer'] = async el => {
  el.disabled = true;
  await api(`/live/${el.dataset.id}/answer`, { method: 'POST', body: { selected: Number(el.dataset.index) } });
  if (liveCtx) liveCtx.last = null;
  await liveCtx?.tick();
};
FORMS['live-join'] = async form => {
  const { id } = await api('/live/join', { method: 'POST', body: { pin: val(form, 'pin').trim() } });
  toast('Yarışmaya katıldın');
  setQuery('canli', { id });
};

// ---------- Bildirim ayarları (v17) ----------
ACTIONS['notify-settings'] = async () => {
  const subscribed = await isSubscribed();
  const permission = typeof Notification === 'undefined' ? 'unsupported' : Notification.permission;
  const label = { granted: 'verildi', denied: 'engellendi', default: 'henüz sorulmadı', unsupported: 'desteklenmiyor' }[permission];
  openModal('Bildirim ayarları', `<div class="stack">
    <p class="muted small">Tarayıcı izni: <strong>${esc(label)}</strong></p>
    <label class="switch switch-line"><input type="checkbox" data-change="notifyToggle" ${subscribed ? 'checked' : ''}><span class="switch-ui" aria-hidden="true"></span>
      <span><strong>Bildirimleri aç</strong><small>Canlı yarışma, yeni sınav ve puan bildirimleri.</small></span></label>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="notify-test">Test bildirimi gönder</button><button class="btn primary" type="button" data-action="close-modal">Tamam</button></div>
  </div>`);
};
CHANGES.notifyToggle = async el => {
  try {
    if (el.checked) await enablePush();
    else await disablePush();
    toast(el.checked ? 'Bildirimler açıldı' : 'Bildirimler kapatıldı');
  } catch (error) {
    el.checked = !el.checked;
    toast(error.message, 'error');
  }
};
ACTIONS['notify-test'] = async () => {
  await api('/push/test', { method: 'POST', body: {} });
  toast('Test bildirimi gönderildi');
};

// ---------- Güvenlik ve veri hakları (v20) ----------
ACTIONS['forgot-open'] = () => openModal('Şifremi unuttum', `<form class="stack" data-form="forgot">
    <p class="muted small">Hesabınıza kayıtlı e-posta adresini girin. Size 6 haneli bir sıfırlama kodu göndereceğiz.</p>
    <label class="field"><span>E-posta</span><input name="email" type="email" required maxlength="120" autocomplete="email"></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kod gönder</button></div>
  </form>`);

FORMS.forgot = async form => {
  const email = val(form, 'email').trim();
  await api('/password/forgot', { method: 'POST', body: { email } });
  closeModal();
  openResetModal(email);
  toast('Kayıtlıysa e-postanıza kod gönderildi');
};

function openResetModal(email) {
  openModal('Yeni şifre belirle', `<form class="stack" data-form="reset">
    <label class="field"><span>E-posta</span><input name="email" type="email" required maxlength="120" value="${esc(email)}"></label>
    <label class="field"><span>Doğrulama kodu</span><input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></label>
    <label class="field"><span>Yeni şifre</span><input name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label>
    <p class="muted small">En az 8 karakter, harf ve rakam içermeli.</p>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Şifreyi değiştir</button></div>
  </form>`);
}

FORMS.reset = async form => {
  await api('/password/reset', { method: 'POST', body: { email: val(form, 'email').trim(), code: val(form, 'code').trim(), password: val(form, 'password') } });
  closeModal();
  toast('Şifreniz değiştirildi. Yeni şifrenizle giriş yapabilirsiniz.');
};

ACTIONS['email-open'] = () => openModal('E-posta adresi', `<form class="stack" data-form="email-save">
    <p class="muted small">Şifre sıfırlama kodu bu adrese gönderilir. Boş bırakırsanız adres silinir.</p>
    <label class="field"><span>E-posta</span><input name="email" type="email" maxlength="120" autocomplete="email"></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kaydet</button></div>
  </form>`);

FORMS['email-save'] = async form => {
  await api('/me/email', { method: 'POST', body: { email: val(form, 'email').trim() } });
  closeModal();
  toast('E-posta adresi kaydedildi');
};

ACTIONS['mfa-open'] = async () => {
  if (!state.me.totpEnabled) {
    try {
      const { secret, uri } = await api('/me/2fa/setup', { method: 'POST', body: {} });
      openModal('İki adımlı doğrulamayı aç', `<form class="stack" data-form="mfa-enable">
        <p class="muted small">Google Authenticator, Microsoft Authenticator veya benzeri bir uygulamaya bu anahtarı ekleyin:</p>
        <p><code>${esc(secret)}</code></p>
        <p class="muted small">Uygulama kurulumunda adres olarak şunu da kullanabilirsiniz: <code>${esc(uri)}</code></p>
        <label class="field"><span>Uygulamadaki 6 haneli kod</span><input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></label>
        <p class="form-error" data-error role="alert"></p>
        <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Etkinleştir</button></div>
      </form>`);
    } catch (error) {
      toast(error.message, 'error');
    }
    return;
  }
  openModal('İki adımlı doğrulamayı kapat', `<form class="stack" data-form="mfa-disable">
    <label class="field"><span>Şifreniz</span><input name="password" type="password" required autocomplete="current-password"></label>
    <label class="field"><span>Uygulamadaki 6 haneli kod</span><input name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code"></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kapat</button></div>
  </form>`);
};

FORMS['mfa-enable'] = async form => {
  await api('/me/2fa/enable', { method: 'POST', body: { code: val(form, 'code').trim() } });
  closeModal();
  toast('İki adımlı doğrulama açıldı');
};

FORMS['mfa-disable'] = async form => {
  await api('/me/2fa/disable', { method: 'POST', body: { password: val(form, 'password'), code: val(form, 'code').trim() } });
  closeModal();
  toast('İki adımlı doğrulama kapatıldı');
};

ACTIONS['calendar-link'] = async () => {
  const { url } = await api('/me/calendar-link', { method: 'POST', body: {} });
  openModal('Takvim bağlantısı', `<div class="stack">
    <p class="muted small">Bu adresi Google Takvim, Apple Takvim veya Outlook'ta "URL ile takvim ekle" ya da "internetten takvim" seçeneğine yapıştırın. Bağlantıyı kimseyle paylaşmayın.</p>
    <p><code>${esc(url)}</code></p>
    <div class="form-actions"><button class="btn primary" type="button" data-action="close-modal">Tamam</button></div>
  </div>`);
};

ACTIONS['delete-request'] = async () => {
  const yes = await confirmDialog('Hesap silme talebi', 'Onaylanırsa profil bilgileriniz kaldırılır ve hesabınız kapatılır. Okulun saklama yükümlülüğü bulunan akademik kayıtlar, denetim kayıtları ve yedekler kalabilir; bu işlem anında tüm verilerin silinmesi değildir.');
  if (!yes) return;
  await api('/me/delete-request', { method: 'POST', body: {} });
  toast('Talebiniz müdüre iletildi');
};

ACTIONS['deletion-open'] = async () => {
  const { requests } = await api('/deletion-requests');
  openModal('Silme talepleri', `<div class="stack">${requests.length ? requests.map(r => `<div class="list-row">
      <div class="list-main"><strong>${esc(r.userName)}</strong><small class="muted">${esc(fmtDate(r.createdAt))} · ${esc(r.status)}</small></div>
      ${r.status === 'bekliyor' ? `<div class="row-actions">
        <button class="btn ghost sm" type="button" data-action="deletion-decide" data-id="${esc(r.id)}" data-approve="0">Reddet</button>
        <button class="btn primary sm" type="button" data-action="deletion-decide" data-id="${esc(r.id)}" data-approve="1">Onayla ve profili kapat</button>
      </div>` : ''}
    </div>`).join('') : '<p class="muted">Bekleyen talep yok.</p>'}</div>`);
};

ACTIONS['deletion-decide'] = async el => {
  const approve = el.dataset.approve === '1';
  const yes = await confirmDialog(approve ? 'Profili kapat' : 'Talebi reddet', approve
    ? 'Ad, kullanıcı adı, e-posta, son giriş bilgileri ve bildirim aboneliği kaldırılacak; hesap kapatılacak. Akademik kayıtlar ve denetim izleri okulun saklama yükümlülükleri nedeniyle kalabilir. Bu işlem tam anonimleştirme veya yedeklerden anında silme değildir.'
    : 'Talep reddedilecek ve hesap olduğu gibi kalacak.');
  if (!yes) return;
  await api(`/deletion-requests/${el.dataset.id}/decide`, { method: 'POST', body: { approve } });
  toast('Karar kaydedildi');
  ACTIONS['deletion-open']();
};

// KVKK aydınlatması görüntülenir; kutu yalnızca metnin görüldüğünü kaydeder, açık rıza değildir.
export async function ensureKvkk() {
  const { notice, accepted } = await api('/kvkk');
  if (accepted) return;
  openModal(notice.title, `<form class="stack" data-form="kvkk" data-version="${esc(notice.version)}">
    <p class="muted small">${esc(notice.intro)}</p>
    <div class="kvkk-text">${notice.sections.map(s => `<h4>${esc(s.title)}</h4><p>${esc(s.text)}</p>`).join('')}</div>
    <label class="switch switch-line"><input type="checkbox" name="accept"><span class="switch-ui" aria-hidden="true"></span>
      <span><strong>Aydınlatma metnini gördüm.</strong><small>Bu kayıt açık rıza değildir ve okulun veri işleme dayanağını değiştirmez. <a href="${privacyPath()}" target="_blank" rel="noopener">Gizlilik metnini aç</a></small></span></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn primary" type="submit">Devam et</button></div>
  </form>`);
}

FORMS.kvkk = async form => {
  if (!form.querySelector('[name=accept]').checked) throw new Error('Devam etmek için metni okuduğunuzu onaylayın.');
  await api('/kvkk/accept', { method: 'POST', body: { version: form.dataset.version } });
  closeModal();
  toast('Aydınlatma metnini gördüğünüz kaydedildi.');
};


// ---------- Müdür analizi (v21) ----------
async function pageAnaliz() {
  const data = await api('/analytics/school');
  const attendanceRows = data.classes.map(c => ({ label: c.name, value: c.attendanceRate ?? 0 }));
  const quizRows = data.classes.filter(c => c.quizAverage != null).map(c => ({ label: c.name, value: c.quizAverage }));
  const absentRows = data.topAbsent.map(a => `<li class="list-row">
      <div class="list-main"><strong>${esc(a.studentName)}</strong><small class="muted">${esc(a.className)} · son 30 gün</small></div>
      ${badge(`${a.absences} / ${a.total} ders`, 'danger')}
    </li>`).join('');
  return { html: `${head('Okul analizi', 'Son 30 günün devam ve sınav özeti. Tüm sınıflar.')}
    <div class="stats">
      ${stat('Okul devamı', data.schoolAttendanceRate == null ? '—' : `%${data.schoolAttendanceRate}`, 'Son 30 gün', 'check')}
      ${stat('Sınıf', data.classes.length, 'Kayıtlı sınıf', 'school')}
      ${stat('Öğrenci', data.classes.reduce((n, c) => n + c.students, 0), 'Tüm sınıflarda', 'users')}
      ${stat('Devamsız öğrenci', data.topAbsent.length, 'En çok devamsızlık (ilk 10)', 'chart')}
    </div>
    <div class="two-col">
      ${panel('Sınıflara göre devam', '%', `<div class="pad">${barRows(attendanceRows, { emptyText: 'Henüz yoklama yok' })}</div>`)}
      ${panel('Sınıflara göre sınav ortalaması', '%', `<div class="pad">${barRows(quizRows, { emptyText: 'Henüz sınav sonucu yok' })}</div>`)}
    </div>
    ${panel('En çok devamsızlığı olan öğrenciler', '', absentRows ? `<ul class="list">${absentRows}</ul>` : empty('Devamsızlık yok', 'Son 30 günde kayıtlı devamsızlık bulunmuyor.'))}` };
}

ACTIONS['mail-test'] = async () => {
  try {
    const result = await api('/mail/test', { method: 'POST', body: {} });
    toast(`Test e-postası gönderildi: ${result.to}`);
  } catch (error) {
    toast(error.message, 'error');
  }
};

// ---------- Pansiyon: evci ve çarşı izni defteri (v25) ----------
const LEAVE_KINDS = { evci: 'Evci izni', carsi: 'Çarşı izni' };
const LEAVE_STATUS = { bekliyor: 'Bekliyor', onaylandi: 'Onaylı', reddedildi: 'Reddedildi', iptal: 'İptal', disarida: 'Dışarıda', tamamlandi: 'Döndü' };
const LEAVE_TONE = { onaylandi: 'ok', reddedildi: 'danger', disarida: 'warn', tamamlandi: 'ok' };
const SIGNER_LABEL = { ogrenci: 'Öğrenci', veli: 'Veli', diger: 'Diğer' };
const localInput = date => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

// E-imza alanı: dokunmatik ve fare ile çizim (pointer olayları)
function initSignature() {
  const canvas = document.querySelector('canvas[data-signature]');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#11231d';
  let drawing = false;
  let last = null;
  const point = event => {
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
  };
  canvas.addEventListener('pointerdown', event => {
    drawing = true;
    last = point(event);
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', event => {
    if (!drawing) return;
    const next = point(event);
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(next.x, next.y);
    ctx.stroke();
    last = next;
    canvas.dataset.dirty = '1';
  });
  const stop = () => { drawing = false; };
  canvas.addEventListener('pointerup', stop);
  canvas.addEventListener('pointercancel', stop);
}

async function pageIzin() {
  const { enabled } = await api('/boarding');
  const role = state.me.role;
  const staff = role === 'principal' || role === 'teacher';
  const admin = role === 'principal';
  const canRequest = (role === 'student' || role === 'parent') && enabled;
  const actions = [
    canRequest ? `<button class="btn primary" type="button" data-action="leave-new">${icon('plus')}<span>Yeni izin talebi</span></button>` : '',
    staff && enabled ? '<button class="btn ghost" type="button" data-action="gece-open">Gece yoklaması</button>' : '',
    staff && enabled ? `<a class="btn ghost" href="${apiUrl('/leaves/export')}" download>CSV indir</a>` : '',
    admin ? `<button class="btn ghost" type="button" data-action="boarding-toggle" data-on="${enabled ? '0' : '1'}">${enabled ? 'Pansiyon modunu kapat' : 'Pansiyon modunu aç'}</button>` : '',
  ].join('');
  const header = head('İzin defteri', enabled ? 'Evci ve çarşı izinleri: talep, onay, çıkış ve dönüş e-imzası.' : 'Bu özellik pansiyonlu okullar içindir.', actions);
  if (!enabled) {
    return { html: `${header}${panel('Pansiyon modu kapalı', '', empty('Pansiyon modu kapalı', admin ? 'Okulunuz pansiyonluysa yukarıdaki düğmeyle açın.' : 'Okul yönetimi pansiyon modunu açtığında izin talepleri burada görünür.'))}` };
  }
  const { leaves } = await api('/leaves');
  const groups = staff ? [
    ['Onay bekleyen talepler', leaves.filter(l => l.canDecide)],
    ['Çıkış imzası bekleyen (onaylı)', leaves.filter(l => l.canExit)],
    ['Dışarıdaki öğrenciler (dönüş imzası bekliyor)', leaves.filter(l => l.canReturn)],
  ] : [];
  const sections = groups.filter(([, items]) => items.length)
    .map(([title, items]) => panel(title, `${items.length} kayıt`, `<ul class="list">${items.map(leaveRowHtml).join('')}</ul>`)).join('');
  const all = panel('Tüm kayıtlar', `${leaves.length} kayıt`, leaves.length
    ? `<ul class="list">${leaves.map(leaveRowHtml).join('')}</ul>`
    : empty('Kayıt yok', 'Talep oluşturulduğunda burada görünür.'));
  return { html: `${header}${sections}${all}` };
}

function leaveRowHtml(l) {
  const span = `${fmtDate(l.startsAt)} → ${fmtDate(l.endsAt)}`;
  const signed = [
    l.exitAt ? `Çıkış: ${fmtDate(l.exitAt)} · ${esc(l.exitName || '')} ${esc(l.exitSurname || '')} (${esc(SIGNER_LABEL[l.exitSigner] || '')})` : '',
    l.returnAt ? `Dönüş: ${fmtDate(l.returnAt)} · ${esc(l.returnName || '')} ${esc(l.returnSurname || '')}` : '',
  ].filter(Boolean).join(' · ');
  const staffView = state.me.role === 'principal' || state.me.role === 'teacher';
  const actions = [
    l.canDecide ? `<button class="btn ghost sm" type="button" data-action="leave-decide" data-id="${esc(l.id)}" data-approve="0">Reddet</button><button class="btn primary sm" type="button" data-action="leave-decide" data-id="${esc(l.id)}" data-approve="1">Onayla</button>` : '',
    l.canExit ? `<button class="btn primary sm" type="button" data-action="leave-sign" data-mode="exit" data-id="${esc(l.id)}">Çıkış imzası</button>` : '',
    l.canReturn ? `<button class="btn primary sm" type="button" data-action="leave-sign" data-mode="return" data-id="${esc(l.id)}">Dönüş imzası</button>` : '',
    l.canCancel ? `<button class="btn ghost sm" type="button" data-action="leave-cancel" data-id="${esc(l.id)}">İptal et</button>` : '',
    staffView && (l.exitAt || l.returnAt) ? `<button class="btn ghost sm" type="button" data-action="leave-signatures" data-id="${esc(l.id)}">İmzalar</button>` : '',
  ].join('');
  return `<li class="list-row">
    <div class="list-main"><strong>${esc(l.studentName)}${l.className ? ` · ${esc(l.className)}` : ''}</strong>
      <small class="muted">${esc(LEAVE_KINDS[l.kind] || l.kind)} · ${esc(span)}${l.reason ? ` · ${esc(l.reason)}` : ''}</small>
      ${signed ? `<small class="muted">${signed}</small>` : ''}</div>
    <div class="row-actions">${badge(LEAVE_STATUS[l.status] || l.status, LEAVE_TONE[l.status] || '')}${actions}</div>
  </li>`;
}

ACTIONS['boarding-toggle'] = async el => {
  await api('/boarding', { method: 'PUT', body: { enabled: el.dataset.on === '1' } });
  toast(el.dataset.on === '1' ? 'Pansiyon modu açıldı' : 'Pansiyon modu kapatıldı');
  refresh();
};

ACTIONS['leave-decide'] = async el => {
  await api(`/leaves/${el.dataset.id}/decide`, { method: 'POST', body: { approve: el.dataset.approve === '1' } });
  toast('Karar kaydedildi');
  refresh();
};

ACTIONS['leave-cancel'] = async el => {
  const yes = await confirmDialog('İzin talebini iptal et', 'Talep iptal edilecek.');
  if (!yes) return;
  await api(`/leaves/${el.dataset.id}/cancel`, { method: 'POST', body: {} });
  toast('Talep iptal edildi');
  refresh();
};

ACTIONS['leave-new'] = async () => {
  let students = '';
  if (state.me.role === 'parent') {
    const data = await api('/parent/children');
    const children = Array.isArray(data) ? data : (data.children || []);
    students = `<label class="field"><span>Öğrenci</span><select name="studentId">${children.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>`;
  }
  const now = new Date();
  openModal('Yeni izin talebi', `<form class="stack" data-form="leave-new">
    ${students}
    <label class="field"><span>İzin türü</span><select name="kind"><option value="evci">Evci izni</option><option value="carsi">Çarşı izni</option></select></label>
    <div class="grid-2">
      <label class="field"><span>Çıkış</span><input name="startsAt" type="datetime-local" required value="${localInput(new Date(now.getTime() + 3600e3))}"></label>
      <label class="field"><span>Dönüş</span><input name="endsAt" type="datetime-local" required value="${localInput(new Date(now.getTime() + 2 * 864e5))}"></label>
    </div>
    <label class="field"><span>Açıklama (isteğe bağlı)</span><input name="reason" maxlength="300"></label>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Talep gönder</button></div>
  </form>`);
};

FORMS['leave-new'] = async form => {
  const body = {
    kind: val(form, 'kind'),
    startsAt: new Date(val(form, 'startsAt')).toISOString(),
    endsAt: new Date(val(form, 'endsAt')).toISOString(),
    reason: val(form, 'reason').trim(),
  };
  if (form.querySelector('[name=studentId]')) body.studentId = val(form, 'studentId');
  await api('/leaves', { method: 'POST', body });
  closeModal();
  toast('İzin talebi gönderildi');
  refresh();
};

ACTIONS['leave-sign'] = el => {
  const mode = el.dataset.mode;
  openModal(mode === 'exit' ? 'Çıkış imzası' : 'Dönüş imzası', `<form class="stack" data-form="leave-sign" data-id="${esc(el.dataset.id)}" data-mode="${mode}">
    <p class="muted small">Çıkacak veya dönecek kişi bilgilerini yazıp ekrandaki alana imzasını atar.</p>
    <label class="field"><span>İmzalayan</span><select name="signerRole"><option value="ogrenci">Öğrenci</option><option value="veli">Veli</option><option value="diger">Diğer</option></select></label>
    <div class="grid-2">
      <label class="field"><span>Ad</span><input name="name" required maxlength="60" autocomplete="off"></label>
      <label class="field"><span>Soyad</span><input name="surname" required maxlength="60" autocomplete="off"></label>
    </div>
    <label class="field"><span>Öğrenci numarası (öğrenci imzalıyorsa zorunlu)</span><input name="studentNo" maxlength="20" autocomplete="off"></label>
    <div class="sig-wrap">
      <canvas class="sig-pad" data-signature width="640" height="220" aria-label="E-imza alanı"></canvas>
      <button class="btn ghost sm" type="button" data-action="sig-clear">Temizle</button>
    </div>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kaydet ve imzala</button></div>
  </form>`);
  initSignature();
};

ACTIONS['sig-clear'] = () => {
  const canvas = document.querySelector('canvas[data-signature]');
  if (!canvas) return;
  canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
  delete canvas.dataset.dirty;
};

FORMS['leave-sign'] = async form => {
  const canvas = form.querySelector('canvas[data-signature]');
  if (!canvas.dataset.dirty) throw new Error('Lütfen ekrana imzanızı atın.');
  const mode = form.dataset.mode;
  await api(`/leaves/${form.dataset.id}/${mode}`, { method: 'POST', body: {
    signerRole: val(form, 'signerRole'),
    name: val(form, 'name').trim(),
    surname: val(form, 'surname').trim(),
    studentNo: val(form, 'studentNo').trim(),
    signature: canvas.toDataURL('image/png'),
  } });
  closeModal();
  toast(mode === 'exit' ? 'Çıkış kaydedildi' : 'Dönüş kaydedildi');
  refresh();
};

ACTIONS['leave-signatures'] = async el => {
  const s = await api(`/leaves/${el.dataset.id}/signatures`);
  const block = (label, signer, name, surname, no, at, img) => img
    ? `<div class="stack"><strong>${esc(label)}</strong><small class="muted">${esc(fmtDate(at))} · ${esc(name || '')} ${esc(surname || '')} · ${esc(SIGNER_LABEL[signer] || '')}${no ? ` · No: ${esc(no)}` : ''}</small><img class="sig-img" alt="E-imza" src="${esc(img)}"></div>`
    : '';
  openModal('E-imzalar', `<div class="stack">${block('Çıkış', s.exitSigner, s.exitName, s.exitSurname, s.exitStudentNo, s.exitAt, s.exitSignature)}${block('Dönüş', s.returnSigner, s.returnName, s.returnSurname, s.returnStudentNo, s.returnAt, s.returnSignature)}</div>`);
};

// ---------- Pansiyon: gece yoklaması (v26) ----------
const NIGHT_LABEL = { var: 'Yatıyor', yok: 'Yok', izinli: 'İzinli' };
const istanbulToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());

async function pageGece(params) {
  const staffClasses = state.me.role === 'teacher' ? teacherClasses() : state.classes;
  if (!staffClasses.length) return { html: `${head('Gece yoklaması', 'Sınıf atandığında burada görünür.')}${panel('Sınıf yok', '', empty('Sınıf yok', 'Gece yoklaması için bir sınıfa atanmanız gerekir.'))}` };
  const classId = staffClasses.some(c => c.id === params.classId) ? params.classId : staffClasses[0].id;
  const date = params.date || istanbulToday();
  const { students, date: shownDate } = await api(`/night-roll?classId=${encodeURIComponent(classId)}&date=${encodeURIComponent(date)}`);
  const select = `<select data-change="classPick" data-page="gece" aria-label="Sınıf seç">${staffClasses.map(c => `<option value="${esc(c.id)}" ${c.id === classId ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
  const dateInput = `<input type="date" value="${esc(shownDate)}" data-change="geceDate" aria-label="Gece tarihi">`;
  const actions = `${dateInput}${select}<button class="btn primary" type="button" data-action="gece-save" data-class="${esc(classId)}" data-date="${esc(shownDate)}">Kaydet</button>`;
  const rows = students.map(s => `<li class="list-row" data-student="${esc(s.id)}" data-status="${esc(s.status || '')}">
      <div class="list-main"><strong>${esc(s.name)}</strong><small class="muted">${esc(s.studentNo || '')}${s.suggested ? ' · onaylı izin: izinli önerildi' : ''}</small></div>
      <div class="row-actions">${Object.entries(NIGHT_LABEL).map(([value, label]) => `<button type="button" class="seg-btn ${value} ${s.status === value ? 'on' : ''}" data-action="gece-set" data-value="${value}" aria-pressed="${s.status === value}">${label}</button>`).join('')}</div>
    </li>`).join('');
  return { html: `${head('Gece yoklaması', 'Yatılı öğrencileri gece yoklayın. "Yok" işaretlenenlerin velisine bildirim gider.', actions)}
    ${panel('Öğrenciler', `${students.length} öğrenci`, students.length ? `<ul class="list">${rows}</ul>` : empty('Öğrenci yok', 'Bu sınıfta kayıtlı öğrenci bulunmuyor.'))}` };
}

CHANGES.geceDate = el => setQuery('gece', { classId: document.querySelector('select[data-page=gece]')?.value || '', date: el.value });

ACTIONS['gece-set'] = el => {
  const row = el.closest('[data-student]');
  row.dataset.status = el.dataset.value;
  row.querySelectorAll('.seg-btn').forEach(button => {
    const on = button === el;
    button.classList.toggle('on', on);
    button.setAttribute('aria-pressed', String(on));
  });
};

ACTIONS['gece-save'] = async el => {
  const records = {};
  document.querySelectorAll('[data-student]').forEach(row => {
    if (row.dataset.status) records[row.dataset.student] = row.dataset.status;
  });
  await api('/night-roll', { method: 'PUT', body: { classId: el.dataset.class, date: el.dataset.date, records } });
  toast('Gece yoklaması kaydedildi');
  refresh();
};

ACTIONS['gece-open'] = () => setQuery('gece', {});

// ---------- Açık uçlu sorular: öğretmen puanlaması (v27) ----------
CHANGES.quizKind = el => { el.closest('.quiz-q').dataset.kind = el.value; };

ACTIONS['grade-open'] = async el => {
  const data = await api(`/quizzes/${el.dataset.id}/grading`);
  if (!data.questions.length) {
    toast('Bu sınavda açık uçlu soru yok');
    return;
  }
  const students = data.attempts.map(at => `<div class="grade-student">
      <strong>${esc(at.studentName)}</strong><small class="muted">Teslim: ${esc(fmtDate(at.submittedAt))}</small>
      ${data.questions.map(qq => {
        const answer = at.answers.find(x => x.questionId === qq.id);
        return `<div class="grade-answer">
          <small class="muted">${esc(qq.text)} · en çok ${qq.points} puan</small>
          <p class="grade-text">${answer?.textAnswer ? esc(answer.textAnswer) : '<span class="muted">Cevap yok</span>'}</p>
          <label class="field grade-input"><span>Puan</span>
            <input type="number" min="0" max="${qq.points}" step="1" data-attempt="${esc(at.attemptId)}" data-question="${esc(qq.id)}" value="${answer?.awarded ?? ''}"></label>
        </div>`;
      }).join('')}
    </div>`).join('');
  openModal('Açık uçlu soruların puanlanması', `<form class="stack" data-form="grade-save" data-id="${esc(el.dataset.id)}">
    ${students || '<p class="muted">Teslim edilmiş deneme yok.</p>'}
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Puanları kaydet</button></div>
  </form>`);
};

FORMS['grade-save'] = async form => {
  const grades = [];
  form.querySelectorAll('input[data-attempt]').forEach(input => {
    if (input.value === '') return;
    grades.push({ attemptId: input.dataset.attempt, questionId: input.dataset.question, points: Number(input.value) });
  });
  if (!grades.length) throw new Error('Kaydedilecek puan yok.');
  await api(`/quizzes/${form.dataset.id}/grade`, { method: 'POST', body: { grades } });
  closeModal();
  toast('Puanlar kaydedildi');
  refresh();
};

// ---------- Deneyler (v50): fizik ve kimya ----------
const LAB_CONCENTRATIONS = [0.05, 0.1, 0.2];

function labPhysicsHtml() {
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="fizik">
      <label class="field"><span>Başlangıç hızı: <b data-out="v">20</b> m/s</span><input type="range" min="1" max="100" value="20" data-in="v"></label>
      <label class="field"><span>Atış açısı: <b data-out="theta">45</b>°</span><input type="range" min="1" max="89" value="45" data-in="theta"></label>
      <label class="field"><span>Ortam</span><select data-in="g">
        <option value="9.81">Dünya (9,81 m/s²)</option><option value="1.62">Ay (1,62 m/s²)</option><option value="3.71">Mars (3,71 m/s²)</option>
      </select></label>
      <button class="btn ghost" type="button" data-play>▶ Hareketi göster</button>
      <ul class="lab-results">
        <li>Menzil: <b data-res="range">–</b> m</li>
        <li>En yüksek nokta: <b data-res="height">–</b> m</li>
        <li>Uçuş süresi: <b data-res="time">–</b> s</li>
      </ul>
    </div>
    <canvas class="lab-canvas" data-canvas="fizik" aria-label="Eğik atış yörüngesi"></canvas>
  </div>`;
}

function labSpringHtml() {
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="yay">
      <label class="field"><span>Kütle: <b data-out="m">1</b> kg</span><input type="range" min="0.1" max="5" step="0.1" value="1" data-in="m"></label>
      <label class="field"><span>Yay sabiti: <b data-out="k">4</b> N/m</span><input type="range" min="1" max="100" step="1" value="4" data-in="k"></label>
      <label class="field"><span>Genlik: <b data-out="a">0.2</b> m</span><input type="range" min="0.05" max="0.5" step="0.01" value="0.2" data-in="a"></label>
      <button class="btn ghost" type="button" data-play>▶ Salınımı göster</button>
      <ul class="lab-results">
        <li>Periyot: <b data-res="period">–</b> s</li>
        <li>Frekans: <b data-res="freq">–</b> Hz</li>
        <li>En yüksek hız: <b data-res="vmax">–</b> m/s</li>
        <li>Toplam enerji: <b data-res="energy">–</b> J</li>
      </ul>
    </div>
    <canvas class="lab-canvas" data-canvas="yay" aria-label="Yay-kütle konum-zaman grafiği"></canvas>
  </div>`;
}

function labChemHtml() {
  const options = LAB_CONCENTRATIONS.map(c => `<option value="${c}" ${c === 0.1 ? 'selected' : ''}>${String(c).replace('.', ',')} mol/L</option>`).join('');
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="kimya">
      <label class="field"><span>Asit (HCl) derişimi</span><select data-in="ca">${options}</select></label>
      <label class="field"><span>Asit hacmi: <b data-out="va">25</b> mL</span><input type="range" min="5" max="50" step="1" value="25" data-in="va"></label>
      <label class="field"><span>Baz (NaOH) derişimi</span><select data-in="cb">${options}</select></label>
      <label class="field"><span>Eklenen baz: <b data-out="vb">0</b> mL</span><input type="range" min="0" max="60" step="0.5" value="0" data-in="vb"></label>
      <div class="titration-steps" role="group" aria-label="Hızlı büret kontrolü">
        <button class="btn ghost sm" type="button" data-vb-step="0.5">+0,5 mL</button>
        <button class="btn ghost sm" type="button" data-vb-step="1">+1 mL</button>
        <button class="btn ghost sm" type="button" data-vb-eq>Eşdeğerlik</button>
        <button class="btn ghost sm" type="button" data-vb-reset>Sıfırla</button>
      </div>
      <label class="field"><span>İndikatör</span><select data-in="ind">
        <option value="fenolftalein" selected>Fenolftalein (8,2 – 10,0)</option>
        <option value="metil_oranj">Metil oranj (3,1 – 4,4)</option>
        <option value="bromtimol">Bromtimol mavisi (6,0 – 7,6)</option>
        <option value="evrensel">Evrensel indikatör (1 – 14)</option>
      </select></label>
      <div class="titration-preview">
        <span class="titration-flask" data-res="swatch" aria-hidden="true">
          <svg viewBox="0 0 36 40" fill="none"><path d="M13 3h10M15 3v9l-9 18a4 4 0 0 0 3.6 5.8h16.8A4 4 0 0 0 30 30L21 12V3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path class="titration-liquid" d="M8.5 26h19l2.4 4.6a2.6 2.6 0 0 1-2.3 3.8H8.4a2.6 2.6 0 0 1-2.3-3.8L8.5 26z"/></svg>
        </span>
        <div class="titration-meta"><strong data-res="indlabel">Renksiz (asidik / nötr)</strong><small data-res="indrange">Geçiş: pH &lt; 8,2</small></div>
      </div>
      <ul class="lab-results">
        <li>pH: <b data-res="ph">–</b></li>
        <li>Eşdeğerlik hacmi: <b data-res="veq">–</b> mL</li>
        <li>Durum: <b data-res="state">–</b></li>
      </ul>
    </div>
    <canvas class="lab-canvas" data-canvas="kimya" aria-label="Titrasyon pH eğrisi"></canvas>
  </div>`;
}

// ---------- Deney hesap panelleri: ortak kurulum ----------
// Sayılar .toFixed ile yuvarlanır; nokta virgüle çevrilerek Türkçe gösterilir.
const turkishNum = n => String(Number(n).toFixed(4)).replace('.', ',').replace(/,?0+$/, '') || '0';
const numVal = el => (String(el.value).trim() === '' ? NaN : Number(String(el.value).trim().replace(',', '.')));

//spec: {key,title,fields:[{name,label,unit,type,value,options}],compute(values)=>[[etiket,deger],…]}
function calcHtml(spec) {
  const fields = spec.fields.map(f => {
    const id = `calc-${spec.key}-${f.name}`;
    const label = f.label + (f.unit ? ` (${f.unit})` : '');
    if (f.type === 'select') {
      return `<label class="field" for="${id}"><span>${esc(label)}</span><select id="${id}" data-cin="${esc(f.name)}">
        ${f.options.map(o => `<option value="${esc(String(o[0]))}" ${o[0] === f.value ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>`;
    }
    return `<label class="field" for="${id}"><span>${esc(label)}</span>
      <input id="${id}" type="${f.type === 'number' ? 'number' : 'text'}" step="${f.step || 'any'}"${f.type === 'number' ? ` min="${f.min ?? 0}"` : ''} value="${esc(f.value ?? '')}" data-cin="${esc(f.name)}"></label>`;
  }).join('');
  return `<div class="calc-card" data-calc="${esc(spec.key)}">
    <strong>${esc(spec.title)}</strong>${fields}
    <p class="calc-res" data-cres>–</p><p class="calc-error" data-cerr role="alert"></p>
  </div>`;
}

function runCalc(spec, card) {
  const values = {};
  card.querySelectorAll('[data-cin]').forEach(el => { values[el.dataset.cin] = el.type === 'number' ? numVal(el) : el.value; });
  const res = card.querySelector('[data-cres]');
  const err = card.querySelector('[data-cerr]');
  try {
    res.innerHTML = spec.compute(values).map(([label, value]) => `${esc(label)}: <b>${esc(String(value))}</b>`).join('<br>');
    err.textContent = '';
  } catch (error) {
    res.textContent = '–';
    err.textContent = error.message;
  }
}

function mountCalcs(root, specs) {
  if (!root) return;
  specs.forEach(spec => {
    const card = root.querySelector(`[data-calc="${spec.key}"]`);
    if (!card) return;
    const update = () => runCalc(spec, card);
    card.addEventListener('input', update);
    card.addEventListener('change', update);
    update();
  });
}

// ---------- Fizik deneyleri: Ohm, direnç, sarkaç, mercek, kinematik, enerji, dalga ----------
const PHYSICS_CALCS = [
  { key: 'ohm', title: 'Ohm kanunu · V = I·R', fields: [
    { name: 'v', label: 'Gerilim', unit: 'V', type: 'number', value: 12 },
    { name: 'r', label: 'Direnç', unit: 'Ω', type: 'number', value: 4, min: 0.001 },
  ], compute: v => {
    const r = ohm({ voltage: v.v, resistance: v.r, current: null });
    return [['Akım', `${turkishNum(r.current)} A`], ['Gerilim', `${turkishNum(r.voltage)} V`], ['Direnç', `${turkishNum(r.resistance)} Ω`]];
  } },
  { key: 'direncler', title: 'Eşdeğer direnç', fields: [
    { name: 'r', label: 'Dirençler', unit: 'Ω', type: 'text', value: '10,20,30' },
    { name: 'mode', label: 'Bağlantı', type: 'select', value: 'series', options: [['series', 'Seri'], ['parallel', 'Paralel']] },
  ], compute: v => {
    const list = v.r.split(',').map(x => x.trim()).filter(Boolean).map(Number);
    if (!list.length) throw new Error('En az bir direnç yaz.');
    return [['Eşdeğer direnç', `${turkishNum(equivalentResistance(list, v.mode))} Ω`]];
  } },
  { key: 'sarcac', title: 'Basit sarkaç · T = 2π√(L/g)', fields: [
    { name: 'len', label: 'Sarkaç uzunluğu', unit: 'm', type: 'number', value: 1, min: 0.001 },
    { name: 'g', label: 'Yerçekimi', unit: 'm/s²', type: 'number', value: 9.81, min: 0.001 },
  ], compute: v => [['Periyot', `${turkishNum(pendulum(v.len, v.g))} s`]] },
  { key: 'mercek', title: 'İnce kenarlı mercek', fields: [
    { name: 'f', label: 'Odak uzaklığı', unit: 'cm', type: 'number', value: 10, min: 0.001 },
    { name: 'do', label: 'Nesne uzaklığı', unit: 'cm', type: 'number', value: 30, min: 0.001 },
  ], compute: v => {
    const l = thinLens(v.f, v.do);
    if (!Number.isFinite(l.imageDist)) return [['Görüntü', 'sonsuzda (nesne odakta)']];
    return [
      ['Görüntü uzaklığı', `${turkishNum(l.imageDist)} cm`],
      ['Büyütme', `${turkishNum(l.magnification)}×`],
      ['Yapı', l.real ? 'gerçek, ters' : 'sanal, düz'],
    ];
  } },
  { key: 'hareket', title: 'Düzelenmiş hareket', fields: [
    { name: 'v0', label: 'İlk hız', unit: 'm/s', type: 'number', value: 0 },
    { name: 'a', label: 'İvme', unit: 'm/s²', type: 'number', value: 2 },
    { name: 't', label: 'Süre', unit: 's', type: 'number', value: 5, min: 0 },
  ], compute: v => {
    const s = uniformlyAccelerated({ v0: v.v0, a: v.a, t: v.t });
    return [['Son hız', `${turkishNum(s.velocity)} m/s`], ['Alınan yol', `${turkishNum(s.distance)} m`]];
  } },
  { key: 'enerji', title: 'Kinetik ve potansiyel enerji', fields: [
    { name: 'm', label: 'Kütle', unit: 'kg', type: 'number', value: 2, min: 0.001 },
    { name: 'v', label: 'Hız', unit: 'm/s', type: 'number', value: 3 },
    { name: 'h', label: 'Yükseklik', unit: 'm', type: 'number', value: 5 },
  ], compute: v => [
    ['Kinetik enerji (½mv²)', `${turkishNum(kineticEnergy(v.m, v.v))} J`],
    ['Potansiyel enerji (mgh)', `${turkishNum(potentialEnergy(v.m, v.h))} J`],
  ] },
  { key: 'dalga', title: 'Dalga hızı · v = f·λ', fields: [
    { name: 'f', label: 'Frekans', unit: 'Hz', type: 'number', value: 50, min: 0 },
    { name: 'lam', label: 'Dalga boyu', unit: 'm', type: 'number', value: 2, min: 0 },
  ], compute: v => [['Dalga hızı', `${turkishNum(waveSpeed(v.f, v.lam))} m/s`]] },
];

function labCalcGrid(specs, key) {
  return `<div class="pad"><div class="calc-grid" data-calcgrid="${esc(key)}">${specs.map(calcHtml).join('')}</div></div>`;
}

function setupPhysicsCalcs() {
  mountCalcs(document.querySelector('[data-calcgrid=fizik]'), PHYSICS_CALCS);
}

// ---------- Kimya: çözelti hesaplayıcıları ----------
const CHEM_CALCS = [
  { key: 'molarkutle', title: 'Molar kütle', fields: [
    { name: 'f', label: 'Bileşik formülü', unit: '', type: 'text', value: 'H2SO4' },
  ], compute: v => {
    const m = molarMass(v.f.trim());
    return [['Molar kütle', `${turkishNum(m)} g/mol`]];
  } },
  { key: 'mol', title: 'Kütle ↔ mol', fields: [
    { name: 'f', label: 'Bileşik', type: 'text', value: 'H2O' },
    { name: 'm', label: 'Kütle', unit: 'g', type: 'number', value: 36, min: 0 },
  ], compute: v => {
    const mm = molarMass(v.f.trim());
    return [['Molar kütle', `${turkishNum(mm)} g/mol`], ['Madde miktarı', `${turkishNum(moles(v.m, mm))} mol`]];
  } },
  { key: 'molarite', title: 'Molarite · C = n/V', fields: [
    { name: 'n', label: 'Mol', unit: 'mol', type: 'number', value: 0.5, min: 0 },
    { name: 'v', label: 'Çözelti hacmi', unit: 'L', type: 'number', value: 2, min: 0.001 },
  ], compute: v => [['Molarite', `${turkishNum(molarity(v.n, v.v))} mol/L`]] },
  { key: 'seyreltme', title: 'Seyreltme · M1V1 = M2V2', fields: [
    { name: 'm1', label: 'Kaynak derişim', unit: 'M', type: 'number', value: 2, min: 0.001 },
    { name: 'v1', label: 'Alınan hacim', unit: 'mL', type: 'number', value: 50, min: 0.001 },
    { name: 'm2', label: 'Hedef derişim', unit: 'M', type: 'number', value: 0.1, min: 0.001 },
  ], compute: v => {
    const v2 = dilutionVolume(v.m1, v.v1, v.m2);
    return [['Son hacim', `${turkishNum(v2)} mL`], ['Eklenecek su', `${turkishNum(v2 - v.v1)} mL`]];
  } },
  { key: 'ph', title: 'Güçlü asit / baz pH', fields: [
    { name: 'c', label: 'Derişim', unit: 'mol/L', type: 'number', value: 0.01, min: 0.000001 },
  ], compute: v => [
    ['Asit pH (örn. HCl)', turkishNum(strongAcidPH(v.c))],
    ['Baz pH (örn. NaOH)', `${turkishNum(strongBasePH(v.c).pH)} (pOH ${turkishNum(strongBasePH(v.c).pOH)})`],
  ] },
  { key: 'idealgaz', title: 'İdeal gaz yasası · P·V = n·R·T', fields: [
    { name: 'solve', label: 'Hesaplanacak büyüklük', type: 'select', value: 'P', options: [['P', 'Basınç (P, atm)'], ['V', 'Hacim (V, L)'], ['n', 'Mol sayısı (n, mol)'], ['T', 'Sıcaklık (T, K)']] },
    { name: 'P', label: 'Basınç (P)', unit: 'atm', type: 'number', value: 1, min: 0.001 },
    { name: 'V', label: 'Hacim (V)', unit: 'L', type: 'number', value: 22.4, min: 0.001 },
    { name: 'n', label: 'Mol sayısı (n)', unit: 'mol', type: 'number', value: 1, min: 0.001 },
    { name: 'T', label: 'Sıcaklık (T)', unit: 'K', type: 'number', value: 273.15, min: 0.01 },
  ], compute: v => {
    const args = { P: v.P, V: v.V, n: v.n, T: v.T, [v.solve]: null };
    const r = idealGas(args);
    const units = { P: 'atm', V: 'L', n: 'mol', T: 'K' };
    const labels = { P: 'Basınç (P)', V: 'Hacim (V)', n: 'Mol sayısı (n)', T: 'Sıcaklık (T)' };
    return [[labels[r.target], `${turkishNum(r.value)} ${units[r.target]}`], ['R sabiti', '0,08206 L·atm/(mol·K)']];
  } },
  { key: 'verim', title: 'Tepkime yüzde verimi', fields: [
    { name: 'actual', label: 'Gerçek (elde edilen) verim', unit: 'g', type: 'number', value: 17.6, min: 0 },
    { name: 'theoretical', label: 'Kuramsal (teorik) verim', unit: 'g', type: 'number', value: 20, min: 0.001 },
  ], compute: v => [['Yüzde verim', `%${turkishNum(percentYield(v.actual, v.theoretical))}`]] },
];

function setupChemCalcs() {
  mountCalcs(document.querySelector('[data-calcgrid=kimya-hesap]'), CHEM_CALCS);
}

// ---------- Fizik: serbest düşme, eğik düzlem, çarpışma ----------
const physSlider = (name, label, min, max, step, value, unit) =>
  `<label class="field"><span>${label}: <b data-out="${name}">${value}</b> ${unit}</span><input type="range" data-in="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;

function labPhysics2Html() {
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="serbest">
      ${physSlider('h', 'Yükseklik', 1, 100, 1, 20, 'm')}
      <button class="btn ghost" type="button" data-play>▶ Düşüşü göster</button>
      <ul class="lab-results">
        <li>Düşme süresi: <b data-res="t">–</b> s</li>
        <li>Yere çarpma hızı: <b data-res="v">–</b> m/s</li>
        <li>Yere çarpmadaki kinetik enerji (kütle = 1 kg): <b data-res="ek">–</b> J</li>
      </ul>
    </div>
    <canvas class="lab-canvas" data-canvas="serbest" aria-label="Serbest düşme konum-zaman grafiği"></canvas>
  </div>`;
}

function labInclineHtml() {
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="egik">
      ${physSlider('theta', 'Eğim açısı θ', 5, 85, 1, 30, '°')}
      ${physSlider('mu', 'Sürtünme katsayısı μ', 0, 1, 0.05, 0.1, '')}
      ${physSlider('len', 'Düzlem uzunluğu', 1, 10, 0.5, 4, 'm')}
      <button class="btn ghost" type="button" data-play>▶ Kayışı göster</button>
      <ul class="lab-results">
        <li>İvme: <b data-res="a">–</b> m/s²</li>
        <li>Kayma süresi: <b data-res="t">–</b> s</li>
        <li>Düzlem sonundaki hız: <b data-res="v">–</b> m/s</li>
        <li data-res="note" class="muted"></li>
      </ul>
    </div>
    <canvas class="lab-canvas" data-canvas="egik" aria-label="Eğik düzlemde kayan blok"></canvas>
  </div>`;
}

function labCollisionHtml() {
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="carpisma">
      ${physSlider('m1', 'Birinci kütle m₁', 0.5, 5, 0.5, 2, 'kg')}
      ${physSlider('v1', 'Birinci hız v₁', -5, 5, 0.5, 3, 'm/s')}
      ${physSlider('m2', 'İkinci kütle m₂', 0.5, 5, 0.5, 2, 'kg')}
      ${physSlider('v2', 'İkinci hız v₂', -5, 5, 0.5, 0, 'm/s')}
      ${physSlider('e', 'Geri esneklik e', 0, 1, 0.05, 1, '')}
      <ul class="lab-results">
        <li>Sonra v₁′: <b data-res="v1">–</b> m/s</li>
        <li>Sonra v₂′: <b data-res="v2">–</b> m/s</li>
        <li>Momentum (önce / sonra): <b data-res="p">–</b></li>
        <li>Kaybolan kinetik enerji: <b data-res="lost">–</b> J</li>
        <li data-res="type" class="muted"></li>
      </ul>
    </div>
    <canvas class="lab-canvas" data-canvas="carpisma" aria-label="Çarpışma öncesi ve sonrası hızlar"></canvas>
  </div>`;
}

function setupPhysics2() {
  const readAll = box => Object.fromEntries([...box.querySelectorAll('[data-in]')].map(el => [el.dataset.in, Number(el.value)]));
  const showOuts = box => { box.querySelectorAll('[data-in]').forEach(el => { const o = box.querySelector(`[data-out="${el.dataset.in}"]`); if (o) o.textContent = el.value; }); };
  const canvasOf = name => document.querySelector(`[data-canvas=${name}]`);
  const animate = (name, duration, draw, onDone) => {
    const canvas = canvasOf(name);
    const start = performance.now();
    const frame = now => {
      if (!canvas?.isConnected) return;
      const t = Math.min(1, (now - start) / duration);
      draw(t);
      if (t < 1) requestAnimationFrame(frame); else onDone?.();
    };
    requestAnimationFrame(frame);
  };

  // Serbest düşme
  const serbest = document.querySelector('[data-lab=serbest]');
  if (serbest) {
    const update = () => {
      showOuts(serbest);
      const { h } = readAll(serbest);
      const f = freeFall({ height: h });
      serbest.querySelector('[data-res=t]').textContent = f.time.toFixed(2);
      serbest.querySelector('[data-res=v]').textContent = f.finalSpeed.toFixed(2);
      serbest.querySelector('[data-res=ek]').textContent = f.kineticAtGround.toFixed(1);
      const pts = freeFallSeries({ height: h, steps: 160 }).map(p => ({ x: p.t, y: p.y }));
      drawLine(canvasOf('serbest'), pts, '#1b6b50', 'Zaman (s)', 'Yükseklik (m)', null);
    };
    serbest.addEventListener('input', update);
    serbest.querySelector('[data-play]')?.addEventListener('click', () => {
      const { h } = readAll(serbest);
      const pts = freeFallSeries({ height: h, steps: 160 });
      animate('serbest', 2200, t => {
        const i = Math.round(t * (pts.length - 1));
        drawLine(canvasOf('serbest'), pts.map(p => ({ x: p.t, y: p.y })), '#1b6b50', 'Zaman (s)', 'Yükseklik (m)', i);
      });
    });
    update();
  }

  // Eğik düzlem
  const egik = document.querySelector('[data-lab=egik]');
  if (egik) {
    let last = null;
    const update = () => {
      showOuts(egik);
      const { theta, mu, len } = readAll(egik);
      try {
        const { points, info } = inclinedSeries({ angleDeg: theta, mu, length: len });
        last = { theta, mu, len, points, info };
        egik.querySelector('[data-res=a]').textContent = info.slides ? info.acceleration.toFixed(2) : '0.00';
        egik.querySelector('[data-res=t]').textContent = info.slides ? info.time.toFixed(2) : '—';
        egik.querySelector('[data-res=v]').textContent = info.slides ? info.finalSpeed.toFixed(2) : '0.00';
        egik.querySelector('[data-res=note]').textContent = info.staticNote;
        drawIncline(canvasOf('egik'), theta, len, info.slides ? 1 : 0, info.slides);
      } catch (error) {
        egik.querySelector('[data-res=note]').textContent = error.message;
      }
    };
    egik.addEventListener('input', update);
    egik.querySelector('[data-play]')?.addEventListener('click', () => {
      if (!last || !last.info.slides) return update();
      animate('egik', 2600, t => drawIncline(canvasOf('egik'), last.theta, last.len, t, true));
    });
    update();
  }

  // Çarpışma
  const carp = document.querySelector('[data-lab=carpisma]');
  if (carp) {
    const update = () => {
      showOuts(carp);
      const v = readAll(carp);
      try {
        const r = collision1D({ m1: v.m1, v1: v.v1, m2: v.m2, v2: v.v2, e: v.e });
        carp.querySelector('[data-res=v1]').textContent = r.v1After.toFixed(2);
        carp.querySelector('[data-res=v2]').textContent = r.v2After.toFixed(2);
        carp.querySelector('[data-res=p]').textContent = `${r.momentumBefore.toFixed(2)} / ${r.momentumAfter.toFixed(2)} kg·m/s`;
        carp.querySelector('[data-res=lost]').textContent = r.keLost.toFixed(2);
        carp.querySelector('[data-res=type]').textContent = `Çarpışma türü: ${r.type}`;
        drawCollision(canvasOf('carpisma'), [v.v1, v.v2], [r.v1After, r.v2After]);
      } catch (error) {
        carp.querySelector('[data-res=type]').textContent = error.message;
      }
    };
    carp.addEventListener('input', update);
    update();
  }
}

// Genel çizgi grafiği (fizik)
function drawLine(canvas, pts, color, xLabel, yLabel, dot) {
  const { ctx, w, h } = fitCanvas(canvas);
  const xMax = pts[pts.length - 1].x || 1;
  const yMax = Math.max(...pts.map(p => p.y), 0.01) * 1.1;
  const f = plotFrame(ctx, w, h, { xMin: 0, xMax, yMin: 0, yMax, xTicks: 5, yTicks: 4, xLabel, yLabel });
  plotCurve(ctx, pts, f.X, f.Y, h - f.B, color);
  if (dot !== null && pts[dot]) plotDot(ctx, f.X(pts[dot].x), f.Y(pts[dot].y), '#e8762b');
}

// Eğik düzlem: rampa (dik kenar sol altta) ve ramp üzerinde kayan blok (progress 0..1)
function drawIncline(canvas, thetaDeg, len, progress, slides) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.fillStyle = '#fbfdfc';
  ctx.fillRect(0, 0, w, h);
  const th = (thetaDeg * Math.PI) / 180;
  const pad = 30;
  const baseW = w - pad * 2;
  const rise = Math.min(h - pad * 2, baseW * Math.tan(th));
  const x0 = pad;
  const yBase = h - pad;
  const yTop = yBase - rise;
  const x1 = x0 + baseW;
  // Üçgen: dik kenar sol, hipotenüs (rampa) üst-soldan alt-sağa
  ctx.fillStyle = '#d9c8a8';
  ctx.beginPath();
  ctx.moveTo(x0, yBase);
  ctx.lineTo(x1, yBase);
  ctx.lineTo(x0, yTop);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8b6d3f';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Blok: rampanın üstünde, konumu ilerlemeye göre
  const f = slides ? Math.min(1, progress) * 0.85 : 0.0;
  const rx = x0 + baseW * f;
  const ry = yTop + rise * f;
  ctx.save();
  ctx.translate(rx, ry);
  ctx.rotate(th);
  ctx.fillStyle = '#1b6b50';
  ctx.fillRect(-16, -30, 32, 26);
  ctx.restore();
  ctx.fillStyle = '#4f6a60';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`θ = ${thetaDeg}°  ·  rampa ${len} m`, x0 + 8, yBase - 8);
  if (!slides) {
    ctx.fillStyle = '#b34700';
    ctx.fillText('Sürtünme blokun kaymasını engelliyor', x0 + 8, yTop + 18);
  }
}

// Çarpışma öncesi ve sonrası hızlar: çubuk grafik
function drawCollision(canvas, before, after) {
  const { ctx, w, h } = fitCanvas(canvas);
  ctx.fillStyle = '#fbfdfc';
  ctx.fillRect(0, 0, w, h);
  const all = [...before, ...after];
  const vmax = Math.max(1, ...all.map(v => Math.abs(v))) * 1.2;
  const mid = h / 2;
  const scale = (h / 2 - 30) / vmax;
  const labels = ['A önce', 'B önce', 'A sonra', 'B sonra'];
  const values = [...before, ...after];
  const colors = ['#1b6b50', '#3f7fd9', '#2e9a6b', '#6aa6e8'];
  const bw = (w - 40) / 4;
  ctx.strokeStyle = '#8fa39a';
  ctx.beginPath(); ctx.moveTo(20, mid); ctx.lineTo(w - 20, mid); ctx.stroke();
  values.forEach((v, i) => {
    const x = 20 + i * bw + bw * 0.2;
    const bh = Math.abs(v) * scale;
    ctx.fillStyle = colors[i];
    ctx.fillRect(x, v >= 0 ? mid - bh : mid, bw * 0.6, bh);
    ctx.fillStyle = '#4f6a60';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(labels[i], x + bw * 0.3, h - 8);
    ctx.fillText(`${v.toFixed(2)} m/s`, x + bw * 0.3, v >= 0 ? mid - bh - 6 : mid + bh + 14);
  });
}

// ---------- Fizik: sarkaç ve sürtünmeli itme (etkileşimli) ----------
function labPendulumHtml() {
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="sarkac">
      ${physSlider('length', 'İp uzunluğu', 0.2, 3, 0.1, 1, 'm')}
      ${physSlider('angle', 'Başlangıç açısı', 2, 60, 1, 10, '°')}
      <ul class="lab-results">
        <li>Periyot: <b data-res="period">–</b> s</li>
        <li>Frekans: <b data-res="freq">–</b> Hz</li>
        <li>En yüksek hız: <b data-res="vmax">–</b> m/s</li>
      </ul>
    </div>
    <canvas class="lab-canvas" data-canvas="sarkac" aria-label="Sarkaç açısının zamana göre değişimi"></canvas>
  </div>`;
}

function labPushedHtml() {
  const options = Object.entries(SURFACES).map(([k, v]) => `<option value="${k}"${k === 'tahta' ? ' selected' : ''}>${v.label} (μ = ${v.mu})</option>`).join('');
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="itme">
      ${physSlider('mass', 'Blok kütlesi', 0.5, 10, 0.5, 2, 'kg')}
      <div class="weights-tray" aria-label="Ağırlıklar">
        <span class="muted">Ağırlığı sürükleyip bloğun üstüne bırakın:</span>
        <div class="weight-chips">
          <button class="weight-chip" type="button" data-weight="0.5">0,5 kg</button>
          <button class="weight-chip" type="button" data-weight="1">1 kg</button>
          <button class="weight-chip" type="button" data-weight="2">2 kg</button>
        </div>
        <div class="block-drop" data-drop="blok">🧱 Blok · <b data-out="mass">2</b> kg</div>
        <button class="btn ghost sm" type="button" data-weight-reset>Kütleyi sıfırla (2 kg)</button>
      </div>
      ${physSlider('force', 'İtme kuvveti', 0, 30, 0.5, 8, 'N')}
      <label class="field"><span>Sürtünme yüzeyi</span><select data-in="surface">${options}</select></label>
      ${physSlider('dist', 'Alınacak mesafe', 0.5, 10, 0.5, 3, 'm')}
      <ul class="lab-results">
        <li>Sürtünme kuvveti: <b data-res="friction">–</b> N</li>
        <li>İvme: <b data-res="a">–</b> m/s²</li>
        <li>Mesafeye varış süresi: <b data-res="t">–</b> s</li>
        <li data-res="note" class="muted"></li>
      </ul>
    </div>
    <canvas class="lab-canvas" data-canvas="itme" aria-label="Sürtünmeli itmede konum-zaman"></canvas>
  </div>`;
}

function drawSymmetric(canvas, pts, yLabel, yMax) {
  const { ctx, w, h } = fitCanvas(canvas);
  const tMax = pts[pts.length - 1].x || 1;
  const f = plotFrame(ctx, w, h, { xMin: 0, xMax: tMax, yMin: -yMax, yMax, xTicks: 6, yTicks: 4, xLabel: 't (s)', yLabel });
  plotCurve(ctx, pts, f.X, f.Y, f.Y(0), '#1b6b50');
}

// Sürükle-bırak ağırlıklar: çipi tutup "blok" alanının üstünde bırakınca kütle artar
function setupWeightDrag(box) {
  const massInput = box.querySelector('[data-in=mass]');
  const addMass = delta => {
    const next = Math.min(Number(massInput.max), Number(massInput.value) + delta);
    massInput.value = String(next);
    massInput.dispatchEvent(new Event('input', { bubbles: true }));
  };
  box.querySelectorAll('[data-weight]').forEach(chip => {
    chip.addEventListener('pointerdown', event => {
      event.preventDefault();
      const delta = Number(chip.dataset.weight);
      const ghost = document.createElement('div');
      ghost.className = 'weight-ghost';
      ghost.textContent = chip.textContent;
      ghost.style.left = `${event.clientX}px`;
      ghost.style.top = `${event.clientY}px`;
      document.body.appendChild(ghost);
      const move = e => { ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`; };
      const up = e => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        ghost.remove();
        if (document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-drop=blok]')) addMass(delta);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
  });
  box.querySelector('[data-weight-reset]')?.addEventListener('click', () => {
    massInput.value = '2';
    massInput.dispatchEvent(new Event('input', { bubbles: true }));
  });
}

function setupPhysics3() {
  const sar = document.querySelector('[data-lab=sarkac]');
  if (sar) {
    const update = () => {
      showPhysOuts(sar);
      const length = Number(sar.querySelector('[data-in=length]').value);
      const angle = Number(sar.querySelector('[data-in=angle]').value);
      const p = pendulumPhys({ length, angleDeg: angle });
      sar.querySelector('[data-res=period]').textContent = p.period.toFixed(2);
      sar.querySelector('[data-res=freq]').textContent = p.frequency.toFixed(2);
      sar.querySelector('[data-res=vmax]').textContent = p.maxSpeed.toFixed(2);
      const series = pendulumSeries({ length, angleDeg: angle, steps: 200 });
      drawSymmetric(document.querySelector('[data-canvas=sarkac]'), series.map(s => ({ x: s.t, y: s.angleDeg })), 'θ (°)', angle * 1.15);
    };
    sar.addEventListener('input', update);
    update();
  }
  const itme = document.querySelector('[data-lab=itme]');
  if (itme) {
    const update = () => {
      showPhysOuts(itme);
      const mass = Number(itme.querySelector('[data-in=mass]').value);
      const force = Number(itme.querySelector('[data-in=force]').value);
      const surface = itme.querySelector('[data-in=surface]').value;
      const dist = Number(itme.querySelector('[data-in=dist]').value);
      const { points, info } = pushedBlockSeries({ mass, force, surface, distance: dist });
      itme.querySelector('[data-res=friction]').textContent = info.friction.toFixed(2);
      itme.querySelector('[data-res=a]').textContent = info.acceleration.toFixed(2);
      itme.querySelector('[data-res=t]').textContent = info.moves ? info.time.toFixed(2) : '—';
      itme.querySelector('[data-res=note]').textContent = info.note;
      const canvas = document.querySelector('[data-canvas=itme]');
      const { ctx, w, h } = fitCanvas(canvas);
      const xMax = dist * 1.1;
      const f = plotFrame(ctx, w, h, { xMin: 0, xMax: info.moves ? info.time * 1.05 : 1, yMin: 0, yMax: xMax, xTicks: 5, yTicks: 4, xLabel: 'Zaman (s)', yLabel: 'Konum (m)' });
      if (info.moves) plotCurve(ctx, points.map(p => ({ x: p.t, y: p.x })), f.X, f.Y, h - f.B, '#1b6b50');
      else { ctx.fillStyle = '#b34700'; ctx.font = '13px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillText('Blok kıpırdamadı', f.L + 10, f.T + 20); }
    };
    itme.addEventListener('input', update);
    itme.addEventListener('change', update);
    setupWeightDrag(itme);
    update();
  }
}
function showPhysOuts(box) {
  box.querySelectorAll('[data-in]').forEach(el => { const o = box.querySelector(`[data-out="${el.dataset.in}"]`); if (o) o.textContent = el.value; });
}

// ---------- Biyoloji: enzim ve fotosentez grafikleri ----------
function labChartsHtml() {
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="grafik">
      <label class="field"><span>Grafik</span>
        <select data-in="chart"><option value="enzim">Enzim etkinliği – sıcaklık (pH 7,4)</option><option value="foto">Fotosentez – ışık yoğunluğu (25 °C, 400 ppm CO₂)</option></select>
      </label>
      <p class="muted lab-hint-note">Eğri, diğer değişkenler sabitken hızın nasıl değiştiğini gösterir. Tepe noktası optimumdur.</p>
    </div>
    <canvas class="lab-canvas" data-canvas="grafik" aria-label="Biyoloji grafiği"></canvas>
  </div>`;
}
function setupBioCharts() {
  const box = document.querySelector('[data-lab=grafik]');
  if (!box) return;
  const update = () => {
    const canvas = document.querySelector('[data-canvas=grafik]');
    const { ctx, w, h } = fitCanvas(canvas);
    const isEnzyme = box.querySelector('[data-in=chart]').value === 'enzim';
    const pts = [];
    if (isEnzyme) {
      for (let t = 0; t <= 80; t += 1) pts.push({ x: t, y: enzymeKinetics(t, 7.4, 10).activity });
    } else {
      for (let l = 0; l <= 1000; l += 10) pts.push({ x: l, y: photosynthesis(l, 400, 25) });
    }
    const yMax = Math.max(1, ...pts.map(p => p.y)) * 1.1;
    const f = plotFrame(ctx, w, h, { xMin: 0, xMax: isEnzyme ? 80 : 1000, yMin: 0, yMax, xTicks: 8, yTicks: 4, xLabel: isEnzyme ? 'Sıcaklık (°C)' : 'Işık yoğunluğu (µmol)', yLabel: isEnzyme ? 'Enzim etkinliği' : 'Fotosentez hızı (0–100)' });
    plotCurve(ctx, pts, f.X, f.Y, h - f.B, '#1b6b50');
  };
  box.addEventListener('input', update);
  update();
}

// ---------- Matematik: ikinci derece adım adım çözüm ----------
function labStepsHtml() {
  const f = (name, label, v) => `<label class="field"><span>${label}</span><input type="number" step="any" data-quad="${name}" value="${v}"></label>`;
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="adimlar">
      ${f('a', 'a', 1)}${f('b', 'b', -3)}${f('c', 'c', 2)}
      <ol class="lab-steps" data-steps></ol>
    </div>
    <div class="pad"><p class="muted">Her adım, diskriminant ve kök formülüyle birlikte yazılır. Katsayıları değiştirerek farklı durumları (çakışık, karmaşık kök) deneyin.</p></div>
  </div>`;
}
function setupQuadraticSteps() {
  const box = document.querySelector('[data-lab=adimlar]');
  if (!box) return;
  const update = () => {
    const v = n => Number(box.querySelector(`[data-quad=${n}]`).value);
    const out = box.querySelector('[data-steps]');
    try {
      out.innerHTML = quadraticSteps(v('a'), v('b'), v('c')).map(line => `<li>${esc(line)}</li>`).join('');
    } catch (error) {
      out.innerHTML = `<li class="lab-error">${esc(error.message)}</li>`;
    }
  };
  box.addEventListener('input', update);
  update();
}

// ---------- Deney raporu kartı (öğrenci) ----------
function labReportHtml(key, label) {
  return `<div class="lab-report" data-report="${esc(key)}" data-report-label="${esc(label)}">
    <p class="muted lab-report-intro">Ölçüm sonuçlarını bir rapora kaydedin. Kayıtlı raporlarınız ve ilerlemeniz burada görünür.</p>
    <div class="lab-report-bar">
      <button class="btn primary sm" type="button" data-report-save>Raporu kaydet</button>
      <span class="muted" data-report-progress></span>
    </div>
    <p class="lab-error" data-report-err></p>
    <ul class="lab-results" data-report-list></ul>
    <div class="lab-report-detail" data-report-detail hidden></div>
  </div>`;
}

async function setupLabReport(key) {
  const root = document.querySelector(`[data-report="${key}"]`);
  if (!root || state.me?.role !== 'student') {
    if (root) root.querySelector('[data-report-save]').hidden = true;
    return;
  }
  const label = root.dataset.reportLabel || key;
  const err = root.querySelector('[data-report-err]');
  const list = root.querySelector('[data-report-list]');
  const progress = root.querySelector('[data-report-progress]');
  const linesFromPage = () => [...document.querySelectorAll('.lab-results li, #chem3d-log li')]
    .map(li => li.textContent.trim()).filter(Boolean);
  const refresh = async () => {
    try {
      const [reports, prog] = await Promise.all([api('/lab/reports'), api('/lab/progress')]);
      progress.textContent = prog.total ? `Toplam ${prog.total} tamamlanmış deney` : 'Henüz kayıtlı deney yok';
      list.innerHTML = reports.slice(0, 5).map(r => `<li><button class="report-link" type="button" data-report-open="${esc(r.id)}">${esc(r.title)}</button><b>${new Date(r.created_at).toLocaleDateString('tr-TR')}</b></li>`).join('')
        || '<li class="muted">Henüz rapor yok.</li>';
      err.textContent = '';
    } catch (error) {
      err.textContent = error.message;
    }
  };
  root.querySelector('[data-report-save]').addEventListener('click', async event => {
    const button = event.currentTarget;
    const lines = linesFromPage();
    if (!lines.length) { err.textContent = 'Kaydedilecek ölçüm yok. Önce bir deney yapın.'; return; }
    setBusy(button, true);
    try {
      await api('/lab/reports', { method: 'POST', body: {
        experiment: key,
        title: `${label} · ${new Date().toLocaleString('tr-TR')}`,
        lines,
        summary: {},
      } });
      toast('Deney raporu kaydedildi');
      await refresh();
    } catch (error) {
      err.textContent = error.message;
    } finally {
      setBusy(button, false);
    }
  });
  // Rapor açma ve silme (sahiplik sunucuda denetlenir)
  const detail = root.querySelector('[data-report-detail]');
  list.addEventListener('click', async event => {
    const btn = event.target.closest('[data-report-open]');
    if (!btn) return;
    try {
      const r = await api(`/lab/reports/${encodeURIComponent(btn.dataset.reportOpen)}`);
      detail.hidden = false;
      detail.innerHTML = `<h4 class="c3d-sub">${esc(r.title)}</h4>
        <ol class="lab-steps">${(r.lines || []).map(l => `<li>${esc(l)}</li>`).join('') || '<li class="muted">Satır yok.</li>'}</ol>
        <button class="btn ghost sm" type="button" data-report-delete="${esc(r.id)}">Raporu sil</button>`;
    } catch (error) {
      err.textContent = error.message;
    }
  });
  root.addEventListener('click', async event => {
    const del = event.target.closest('[data-report-delete]');
    if (!del) return;
    if (!(await confirmDialog('Raporu sil', 'Bu deney raporu kalıcı olarak silinir. Bu işlem geri alınamaz.'))) return;
    try {
      await api(`/lab/reports/${encodeURIComponent(del.dataset.reportDelete)}`, { method: 'DELETE' });
      detail.hidden = true;
      detail.innerHTML = '';
      toast('Rapor silindi');
      await refresh();
    } catch (error) {
      err.textContent = error.message;
    }
  });
  refresh();
}

async function pageFizik() {
  return {
    html: `${head('Fizik laboratuvarı', 'Başlangıç hızı, açı ve ortama göre eğik atışın menzilini, yüksekliğini ve süresini hesaplayın.', '')}
      ${panel('Eğik atış', 'Değerleri değiştirin; yörünge grafiği anında güncellenir.', labPhysicsHtml())}
      ${panel('Yay–kütle sistemi', 'Kütle, yay sabiti ve genliğin salınım periyodunu ve enerjisini nasıl değiştirdiğini görün.', labSpringHtml())}
      ${panel('Serbest düşme', 'Yüksekliğe göre düşme süresini ve yere çarpma hızını görün (hava direnci ihmal).', labPhysics2Html())}
      ${panel('Eğik düzlemde kayma', 'Eğim ve sürtünmeye göre blokun kayıp kaymadığını ve hızını inceleyin.', labInclineHtml())}
      ${panel('Basit sarkaç', 'İp uzunluğu ve açıyı değiştirerek periyodun nasıl değiştiğini görün.', labPendulumHtml())}
      ${panel('Sürtünmeli itme', 'Blok kütlesini (ağırlık) ve itme kuvvetini ayarlayın, sürtünme yüzeyini seçin; blok kayar mı?', labPushedHtml())}
      ${panel('Deney raporu', 'Fizik ölçümlerinizi kaydedin ve ilerlemenizi görün.', labReportHtml('fizik', 'Fizik deneyi'))}
      ${panel('Bir boyutta çarpışma', 'İki kütlenin çarpışmasında momentum ve kinetik enerjinin nasıl değiştiğini görün.', labCollisionHtml())}
      ${panel('Hesap panosu', 'Ohm kanunu, eşdeğer direnç, sarkaç, mercek, hareket, enerji ve dalga hesaplarını adım adım yapın.', labCalcGrid(PHYSICS_CALCS, 'fizik'))}`,
    after: () => {
      setupLabs();
      setupPhysicsCalcs();
      setupPhysics2();
      setupPhysics3();
      setupLabReport('fizik');
    },
  };
}

async function pageKimya() {
  return {
    html: `${head('Kimya laboratuvarı', 'Periyodik tabloyu filtreleyin, elektron dizilimlerini inceleyin, bileşik sentezleyin ve titrasyon pH değişimini gözleyin.', '<a class="btn primary sm" href="#/kimya3d">3B Sanal Laboratuvara Geç →</a>')}
      ${panel('Periyodik tablo ve bileşik sentezi', 'Elementleri kategorilere göre süzün, atom yapısını inceleyin ya da çalışma alanında birleştirin.', chemGameHtml())}
      ${panel('Asit-baz titrasyonu', 'Farklı indikatörlerle güçlü asit (HCl) ve baz (NaOH) titrasyonunda renk ve pH değişimini izleyin.', labChemHtml())}
      ${panel('Çözelti, gaz ve stokiyometri hesapları', 'Molar kütle, mol, molarite, seyreltme, pH, ideal gaz yasası ve yüzde verim hesaplarını yapın.', labCalcGrid(CHEM_CALCS, 'kimya-hesap'))}`,
    after: () => {
      setupLabs();
      setupChemGame();
      setupChemCalcs();
    },
  };
}

// ---------- Bilgisayar laboratuvarı: sayı sistemleri, mantık kapıları, sıralama ----------
// ---------- Bilişim deneyleri: ASCII↔ikili, HEX↔RGB, ikili toplama ----------
function labEncodingHtml() {
  return `<div class="pad"><div class="calc-grid">
    <div class="calc-card" data-enc>
      <strong>Metin ↔ ikili (ASCII)</strong>
      <label class="field"><span>Metin</span><input data-enc="text" value="Merhaba" autocomplete="off"></label>
      <label class="field"><span>İkili (boşlukla ayrılmış gruplar)</span><input data-enc="bits" value="01001101 01100101" autocomplete="off"></label>
      <div class="py-actions"><button class="btn ghost sm" type="button" data-action="enc-tob">Metinden ikiliye</button><button class="btn ghost sm" type="button" data-action="enc-tot">İkiliden metne</button></div>
      <p class="calc-error" data-enc="err" role="alert"></p>
    </div>
    <div class="calc-card" data-rgb>
      <strong>HEX ↔ RGB renk</strong>
      <div class="rgb-grid">
        <div class="rgb-sliders">
          <label class="field"><span>Kırmızı: <b data-rout="r">27</b></span><input type="range" min="0" max="255" value="27" data-rin="r"></label>
          <label class="field"><span>Yeşil: <b data-rout="g">107</b></span><input type="range" min="0" max="255" value="107" data-rin="g"></label>
          <label class="field"><span>Mavi: <b data-rout="b">80</b></span><input type="range" min="0" max="255" value="80" data-rin="b"></label>
        </div>
        <div class="rgb-preview">
          <div class="rgb-swatch" data-rgb="swatch" aria-label="Renk önizlemesi"></div>
          <span class="rgb-hex" data-rgb="hex">#1B6B50</span>
          <label class="field"><span>HEX kodu</span><input data-rgb="hexin" value="1B6B50" autocomplete="off" aria-label="HEX kodu"></label>
        </div>
      </div>
      <p class="calc-error" data-rgb="err" role="alert"></p>
    </div>
    <div class="calc-card" data-binadd>
      <strong>İkili toplama</strong>
      <div class="grid-2">
        <label class="field"><span>1. sayı</span><input data-bin="a" value="1101" autocomplete="off"></label>
        <label class="field"><span>2. sayı</span><input data-bin="b" value="1011" autocomplete="off"></label>
      </div>
      <p class="calc-res" data-bin="res">–</p>
      <p class="calc-error" data-bin="err" role="alert"></p>
      <div class="table-scroll"><table class="bin-steps"><thead><tr><th>Sütun</th><th>A</th><th>B</th><th>Elden gelen</th><th>Toplam biti</th><th>Eldesi</th></tr></thead><tbody data-bin="steps"></tbody></table></div>
    </div>
  </div></div>`;
}

function setupEncoding() {
  const card = document.querySelector('[data-enc]');
  if (card) {
    const text = card.querySelector('[data-enc=text]');
    const bits = card.querySelector('[data-enc=bits]');
    const err = card.querySelector('[data-enc=err]');
    const showError = message => { err.textContent = message; };
    card.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
      err.textContent = '';
      try {
        if (button.dataset.action === 'enc-tob') {
          if (!text.value.trim()) throw new Error('Önce bir metin yaz.');
          bits.value = textToBinary(text.value);
        } else {
          if (!bits.value.trim()) throw new Error('Önce ikili değerleri yaz.');
          text.value = binaryToText(bits.value);
        }
      } catch (error) {
        showError(error.message);
      }
    }));
  }

  const rgb = document.querySelector('[data-rgb]');
  if (rgb) {
    const sliders = [...rgb.querySelectorAll('[data-rin]')];
    const hexIn = rgb.querySelector('[data-rgb=hexin]');
    const swatch = rgb.querySelector('[data-rgb=swatch]');
    const hexLabel = rgb.querySelector('[data-rgb=hex]');
    const err = rgb.querySelector('[data-rgb=err]');
    const renderFromSliders = () => {
      err.textContent = '';
      try {
        const values = { r: 0, g: 0, b: 0 };
        sliders.forEach(s => { values[s.dataset.rin] = Number(s.value); });
        rgb.querySelectorAll('[data-rout]').forEach(out => { out.textContent = values[out.dataset.rout]; });
        const hex = rgbToHex(values.r, values.g, values.b);
        hexLabel.textContent = `#${hex}`;
        hexIn.value = hex;
        swatch.style.backgroundColor = `#${hex}`;
      } catch (error) {
        err.textContent = error.message;
      }
    };
    sliders.forEach(s => s.addEventListener('input', renderFromSliders));
    const applyHex = () => {
      err.textContent = '';
      try {
        const c = hexToRgb(hexIn.value);
        sliders.forEach(s => { s.value = c[s.dataset.rin]; });
        renderFromSliders();
      } catch (error) {
        err.textContent = error.message;
      }
    };
    hexIn.addEventListener('change', applyHex);
    hexIn.addEventListener('input', applyHex);
    renderFromSliders();
  }

  const bin = document.querySelector('[data-binadd]');
  if (bin) {
    const a = bin.querySelector('[data-bin=a]');
    const b = bin.querySelector('[data-bin=b]');
    const res = bin.querySelector('[data-bin=res]');
    const err = bin.querySelector('[data-bin=err]');
    const body = bin.querySelector('[data-bin=steps]');
    const update = () => {
      try {
        const r = binaryAdd(a.value.trim(), b.value.trim());
        err.textContent = '';
        res.innerHTML = `Toplam: <b>${esc(r.result)}</b>${r.carryOut ? ` · son elde: <b>${r.carryOut}</b>` : ''}`;
        body.innerHTML = r.steps.map(() => '<tr><td></td><td></td><td></td><td></td><td class="bin-sum"></td><td></td></tr>').join('');
        body.querySelectorAll('tr').forEach((tr, i) => {
          const s = r.steps[i];
          const cells = tr.querySelectorAll('td');
          [String(s.position + 1), s.a, s.b, s.carryIn, s.sum, s.carryOut].forEach((v, ci) => { cells[ci].textContent = v; });
        });
      } catch (error) {
        res.textContent = '–';
        body.innerHTML = '';
        err.textContent = error.message;
      }
    };
    [a, b].forEach(el => { el.addEventListener('input', update); el.addEventListener('change', update); });
    update();
  }
}

// ---------- Kimya 3D laboratuvarı ----------
const CHEM3D_PPE = ['eldiven', 'gozluk', 'onluk'];

const CHEM3D_PPE_SVG = {
  eldiven: `<svg class="c3d-ppe-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M21 56h22l2-11V24c0-2.5 3.6-2.5 3.6 0v12l3.8-4.4c1.6-1.8 4.4.4 2.8 2.6L46 47v9H21z" fill="#1d6fd6" opacity=".2"/>
    <path d="M19 52l-1-17-4.8-7.4c-1.3-2 .8-4.4 2.9-3.1l4.9 3.6V14.5c0-2 3-2 3 0v11.5h1.5V10.5c0-2 3.2-2 3.2 0V26h1.5V12c0-2 3.2-2 3.2 0v14h1.5V16c0-2 3-2 3 0v22.5l-2.8 13.5H19z" fill="#3b97f7" stroke="#1656a8" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="17.5" y="51" width="21" height="5.5" rx="2.5" fill="#267de0" stroke="#1656a8" stroke-width="1.6"/>
    <path d="M23 36c3-1.2 8-1.2 11 0" stroke="#bfe0ff" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M21.8 16v7M26.5 12v11M31.2 13.5V23M35.8 17.5V24" stroke="#9ed0ff" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`,
  gozluk: `<svg class="c3d-ppe-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M8 29c0-5 3.5-8 8.5-8h31c5 0 8.5 3 8.5 8v8c0 5.5-4 9-9.5 9-4.5 0-7.6-2.4-9.8-6.2-1.9-3.2-7.5-3.2-9.4 0C25.1 43.6 22 46 17.5 46 12 46 8 42.5 8 37v-8z" fill="#1e2b33" stroke="#0f171c" stroke-width="1.8"/>
    <path d="M11.5 28.5c0-3 2.2-4.5 5.5-4.5h10c2.2 0 3.5 1.3 3.5 3.6v6.8c0 4.5-3.3 8.2-8.2 8.2h-4.6c-3.8 0-6.2-2.7-6.2-6.5v-7.6z" fill="#89d8ff" fill-opacity=".72" stroke="#b9ebff" stroke-width="1.2"/>
    <path d="M52.5 28.5c0-3-2.2-4.5-5.5-4.5H37c-2.2 0-3.5 1.3-3.5 3.6v6.8c0 4.5 3.3 8.2 8.2 8.2h4.6c3.8 0 6.2-2.7 6.2-6.5v-7.6z" fill="#89d8ff" fill-opacity=".72" stroke="#b9ebff" stroke-width="1.2"/>
    <path d="M15 27l5 11M20 26l4.5 9.5M38 27l5 11M43 26l4.5 9.5" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" opacity=".68"/>
    <path d="M8 29H4v5h4M56 29h4v5h-4" stroke="#1b6b50" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M27.5 27.5h9" stroke="#374b57" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  onluk: `<svg class="c3d-ppe-svg" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M22 10l10 5 10-5 9 7 4 21-7 2-3-13v29H19V27l-3 13-7-2 4-21 9-7z" fill="#f7faf8" stroke="#536d62" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M22 10l5 13 5-8 5 8 5-13" fill="#e1ece6" stroke="#536d62" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M32 23v33" stroke="#7d978c" stroke-width="1.4"/>
    <circle cx="34.5" cy="29" r="1.3" fill="#3a5248"/><circle cx="34.5" cy="36" r="1.3" fill="#3a5248"/><circle cx="34.5" cy="43" r="1.3" fill="#3a5248"/>
    <rect x="21" y="25" width="7" height="6" rx="1" fill="#e8f1ec" stroke="#6c877b" stroke-width="1.2"/>
    <path d="M24 22v4" stroke="#1b6b50" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="20.5" y="39" width="8.5" height="9" rx="1.4" fill="#edf4f0" stroke="#6c877b" stroke-width="1.2"/>
    <rect x="35.5" y="39" width="8.5" height="9" rx="1.4" fill="#edf4f0" stroke="#6c877b" stroke-width="1.2"/>
  </svg>`,
};

const CHEM3D_PPE_META = {
  eldiven: { title: 'Nitril Eldiven', desc: 'Kimyasal sıçramalara karşı el ve bilek koruması' },
  gozluk: { title: 'Koruyucu Gözlük', desc: 'Polikarbonat lens · buhar ve sıçrama kalkanı' },
  onluk: { title: 'Laboratuvar Önlüğü', desc: 'Asit, baz ve ısıya karşı gövde/kol bariyeri' },
};

const CHEM3D_MACHINE_SVG = {
  stirrer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="13" width="16" height="7" rx="2"/><path d="M8 10h8M9 13V6h6v7"/><circle cx="8" cy="16.5" r="1"/><circle cx="16" cy="16.5" r="1"/></svg>`,
  phmeter: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="12" height="14" rx="2"/><path d="M7 9h6M16 9h3v10"/><circle cx="19" cy="20" r="1.2"/></svg>`,
  centrifuge: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.2"/><path d="M12 4v4M18.9 16l-3.5-2M5.1 16l3.5-2"/></svg>`,
  spectro: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16l6-10 6 10H3z"/><path d="M14 11h7M15 14h6M13 8h6"/></svg>`,
  distiller: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="16" r="4"/><path d="M9 12.5L16 6l3 3-4.5 4.5"/><circle cx="18" cy="17" r="3"/></svg>`,
  extractor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14h16l-3-6H7l-3 6z"/><path d="M9 8V4h6v4M8 18c1.2-1 2.4-1 3.6 0M13 18c1.2-1 2.4-1 3.6 0"/></svg>`,
};

const CHEM3D_TOOL_SVG = {
  termometre: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h11l3 3v2H8l-2 6H4l1.5-6H4V9z"/><path d="M18 11h3" stroke="#e53935"/><circle cx="21" cy="11" r="1" fill="#e53935" stroke="none"/></svg>`,
  radyasyon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 10L8.5 5.5a7 7 0 0 1 7 0L12 10zM13.8 13l5 1.5a7 7 0 0 1-3.5 6L13.8 13zM10.2 13L5.2 14.5a7 7 0 0 0 3.5 6L10.2 13z" fill="currentColor" opacity=".25"/></svg>`,
  cimbiz: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4l12 14M19 4L7 18"/><circle cx="12" cy="12.2" r="1.4" fill="currentColor"/><circle cx="5.5" cy="19.2" r="1.8"/><circle cx="18.5" cy="19.2" r="1.8"/></svg>`,
  kibrit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17l7-7 3 3-7 7H4v-3z"/><path d="M12.5 11.5L17 7"/><path d="M18.5 3.5c1.5 1.8 1.5 4 0 5-1.5-1-1.5-3.2 0-5z" fill="#ef6c00" stroke="#ef6c00"/></svg>`,
  tripod: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="7" rx="7.5" ry="2.2"/><path d="M6.5 8.5L4 20M17.5 8.5L20 20M12 9.2V20"/></svg>`,
  tup: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 3h7M10 3v14a2 2 0 0 0 4 0V3"/><path d="M10 11h4" opacity=".6"/></svg>`,
  pipet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 3.5a2.5 2.5 0 0 1 3 3l-2.2 2.2-3-3 2.2-2.2z"/><path d="M15.3 5.7L6 15l-1 4 4-1 9.3-9.3"/><path d="M10 11l1.5 1.5M12.5 8.5L14 10"/></svg>`,
  buret: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4v12l-2 5-2-5V3z"/><path d="M7.5 14h9"/><path d="M10 7h2M10 10h2"/></svg>`,
  balon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3h5M10.5 3v6.2a5.5 5.5 0 1 0 3 0V3"/></svg>`,
  kagit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16" stroke-dasharray="2 2" opacity=".45"/></svg>`,
  tarti: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="10" width="18" height="10" rx="2"/><path d="M7 10V7h10v3"/><path d="M8 15h8"/></svg>`,
};

const CHEM3D_MACHINES = [
  { key: 'stirrer', name: 'Manyetik Karıştırıcı', desc: 'Çözünmeyi hızlandırır; 2. kademede 85°C ısıtır.' },
  { key: 'phmeter', name: 'Dijital pH Metre', desc: 'Asit, baz ve tuzların pH & iletkenliğini ölçer.' },
  { key: 'centrifuge', name: 'Santrifüj (4000 RPM)', desc: 'Çökeltileri ve yağ-su karışımlarını hızla ayırır.' },
  { key: 'spectro', name: 'UV-Vis Spektrofotometre', desc: 'Çözeltilerin tepe dalga boyunu (nm) analiz eder.' },
  { key: 'distiller', name: 'Damıtma Ünitesi', desc: 'Su ve etanolü kaynama noktasına göre saflaştırır.' },
  { key: 'extractor', name: 'Çeker Aspiratör', desc: 'Laboratuvar dumanını ve buharını hızla temizler.' },
];

function chem3dHtml() {
  const matSwatch = m => {
    const hex = `#${((m.color ?? 0x4ca68a) >>> 0).toString(16).padStart(6, '0')}`;
    if (m.tool || CHEM3D_TOOL_SVG[m.key]) {
      const svg = CHEM3D_TOOL_SVG[m.key] || CHEM3D_TOOL_SVG.tup;
      return `<span class="m-icon m-icon--tool" aria-hidden="true">${svg}</span>`;
    }
    if (m.kind === 'solid') {
      return `<span class="m-icon m-icon--reagent" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><rect x="7" y="3" width="10" height="3" rx="1" stroke="currentColor" stroke-width="1.5"/><rect x="5.5" y="6" width="13" height="14" rx="2" stroke="currentColor" stroke-width="1.5"/><rect x="7.2" y="12.5" width="9.6" height="5.8" rx="1" fill="${hex}" stroke="currentColor" stroke-opacity=".22" stroke-width=".8"/></svg></span>`;
    }
    return `<span class="m-icon m-icon--reagent" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M9 3h6M10 3v5l-4.5 8.5A2.5 2.5 0 0 0 7.7 20h8.6a2.5 2.5 0 0 0 2.2-3.5L14 8V3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.5 14h9l1.3 2.5a1.5 1.5 0 0 1-1.3 2.2h-9a1.5 1.5 0 0 1-1.3-2.2L7.5 14z" fill="${hex}" opacity=".88"/></svg></span>`;
  };
  const btn = m => `<button class="material-btn" data-mat="${esc(m.key)}" type="button" title="${esc(m.name)}">${matSwatch(m)}<span class="m-name">${esc(m.name)}</span></button>`;
  const shelf = CHEM3D_MATERIALS.filter(m => !CHEM3D_PPE.includes(m.key)).map(btn).join('');
  const ppe = CHEM3D_MATERIALS.filter(m => CHEM3D_PPE.includes(m.key)).map(m => {
    const meta = CHEM3D_PPE_META[m.key] ?? { title: m.name, desc: 'Koruyucu ekipman' };
    return `<button class="material-btn c3d-ppe-card" data-mat="${esc(m.key)}" type="button" title="${esc(meta.title)}">
      <span class="c3d-ppe-art">${CHEM3D_PPE_SVG[m.key] || ''}</span>
      <span class="c3d-ppe-copy">
        <strong>${esc(meta.title)}</strong>
        <small>${esc(meta.desc)}</small>
        <span class="c3d-ppe-state" data-ppe-state="${esc(m.key)}">Takılı değil · Giymek için tıkla</span>
      </span>
    </button>`;
  }).join('');
  const machines = CHEM3D_MACHINES.map(m => `<button class="c3d-machine-btn" type="button" data-machine="${esc(m.key)}">
    <span class="c3d-m-ico" aria-hidden="true">${CHEM3D_MACHINE_SVG[m.key] || ''}</span>
    <span class="c3d-m-copy"><strong>${esc(m.name)}</strong><small>${esc(m.desc)}</small></span>
    <span class="c3d-m-state" id="chem3d-m-${esc(m.key)}">Hazır</span>
  </button>`).join('');
  return `<div class="c3d">
    <header class="c3d-top">
      <div class="c3d-title">
        <span class="c3d-badge" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v5.5l-4.5 8A2.5 2.5 0 0 0 7.7 20h8.6a2.5 2.5 0 0 0 2.2-3.5L14 8.5V3"/><path d="M7.5 14h9"/></svg></span>
        <div><strong>Kimya 3D Laboratuvarı</strong><small>Geniş sanal laboratuvar · lazer termometre, etiketli raflar ve 6 analiz cihazı</small></div>
      </div>
      <div class="c3d-telemetry" aria-live="off">
        <div class="c3d-metric"><span>Güvenlik</span><b id="chem3d-ppe-count">0/3</b></div>
        <div class="c3d-metric"><span>En sıcak</span><b id="chem3d-temp">20°C</b></div>
        <div class="c3d-metric"><span>Elinizde</span><b id="chem3d-mat">—</b></div>
        <div class="c3d-metric c3d-pill--flame"><span>Ocak</span><b id="chem3d-flame">Kapalı</b></div>
      </div>
      <div class="c3d-actions">
        <button class="btn primary sm" id="chem3d-heat" type="button">Ocağı aç</button>
        <button class="btn sm" id="chem3d-swirl" type="button" title="Tüpü çalkala (R)">Çalkala</button>
        <button class="btn sm" id="chem3d-reset" type="button">↺ Sıfırla</button>
        <button class="btn ghost sm" id="chem3d-fullscreen" type="button" aria-pressed="false" title="Tam ekran">⛶ Tam ekran</button>
        <button class="btn ghost sm" id="chem3d-help" type="button" aria-expanded="false" aria-controls="chem3d-helpbox">? Yardım</button>
      </div>
    </header>
    <div class="chem3d-msg c3d-banner" id="chem3d-msg" role="status" aria-live="polite">Bir malzeme seçin ya da sahnede bir şeye tıklayın.</div>
    <section class="c3d-help" id="chem3d-helpbox" hidden>
      <div><h4>Gezinme</h4><p><kbd>W A S D</kbd> veya ok tuşları, sağ alttaki ▲ ◀ ▼ ▶ yön düğmeleri veya üstteki kamera odak butonları.</p></div>
      <div><h4>Etkileşim</h4><p>Tıkla: el uzanıp alır, döker, lazerle ölçer veya cihaza yükler. <kbd>R</kbd> tüpü çalkalar, <kbd>Q</kbd> elindekini bırakır.</p></div>
      <div><h4>Makineler</h4><p>Elinizde tüp varken <b>Karıştırıcı</b>, <b>pH Metre</b>, <b>Santrifüj</b>, <b>Spektrofotometre</b>, <b>Damıtma</b> veya <b>Evye</b>'ye tıklayın.</p></div>
      <div><h4>Güvenlik &amp; Görünüm</h4><p>Önce <b>gözlük, eldiven ve önlük</b> giyin. <kbd>H</kbd> veya <b>HUD Gizle</b> düğmesi odak modunu açar.</p></div>
    </section>
    <div class="c3d-body">
      <aside class="c3d-side" aria-label="Laboratuvar araçları">
        <div class="c3d-tabs c3d-tabs--4" role="tablist" aria-label="Panel">
          <button class="c3d-tab" role="tab" type="button" aria-selected="true" data-tab="raf">Raf</button>
          <button class="c3d-tab" role="tab" type="button" aria-selected="false" data-tab="makineler">Makineler</button>
          <button class="c3d-tab" role="tab" type="button" aria-selected="false" data-tab="ekipman">Ekipman</button>
          <button class="c3d-tab" role="tab" type="button" aria-selected="false" data-tab="durum">Durum</button>
        </div>
        <div id="chem3d-materials">
          <section class="c3d-panel" role="tabpanel" data-panel="raf">
            <label class="c3d-search"><span class="sr-only">Malzeme ara</span><input type="search" id="chem3d-search" placeholder="Malzeme, formül veya araç ara…" autocomplete="off"></label>
            <div class="material-grid" data-grid="raf">${shelf}</div>
            <p class="c3d-note">Malzemeye tıklayın, eliniz uzanıp alsın. Sonra tüpe tıklayarak dökün. Tüpte en fazla 3 madde olabilir.</p>
          </section>
          <section class="c3d-panel" role="tabpanel" data-panel="makineler" hidden>
            <p class="c3d-note">Cihazları doğrudan sahnede tıklayarak ya da buradan çalıştırabilirsiniz.</p>
            <div class="c3d-machine-list" id="chem3d-machines">${machines}</div>
          </section>
          <section class="c3d-panel" role="tabpanel" data-panel="ekipman" hidden>
            <div class="c3d-ppe-summary" id="chem3d-ppe-summary">
              <strong>Koruyucu Donanım (0/3)</strong>
              <small>Ocak ve dökme deneyleri için gözlük, eldiven ve önlük giyin.</small>
            </div>
            <div class="c3d-ppe-list" data-grid="ekipman">${ppe}</div>
          </section>
          <section class="c3d-panel" role="tabpanel" data-panel="durum" hidden>
            <div class="lab-stats">
              <div class="lab-stat"><span>Tüp bilgisi</span><strong id="chem3d-info-short">—</strong></div>
              <div class="lab-stat"><span>Ocak</span><strong id="chem3d-flame-2">Kapalı</strong></div>
            </div>
            <p class="chem3d-info" id="chem3d-info"></p>
            <div class="c3d-rxn-card" id="chem3d-rxn-box">
              <div class="c3d-rxn-head">
                <strong id="chem3d-rxn-name">Henüz örnek yok</strong>
                <span class="c3d-rxn-type" id="chem3d-rxn-type">—</span>
              </div>
              <div class="c3d-rxn-eq" id="chem3d-rxn-eq">—</div>
              <div class="c3d-rxn-sub" id="chem3d-rxn-sub">Tüpteki tepkime denklemi ve alev emisyonu burada görünür.</div>
            </div>
            <div class="c3d-spec-card">
              <div class="c3d-spec-head"><span>UV-Vis Spektrum</span><b id="chem3d-spec-peak">λ — nm</b></div>
              <canvas id="chem3d-spec-canvas" width="280" height="92" aria-label="UV-Vis absorbans spektrumu"></canvas>
            </div>
            <h4 class="c3d-sub">Rehberli deney</h4>
            <label class="field"><span>Kılavuz seçin</span><select id="chem3d-guide"><option value="">Kılavuz kapalı</option><option value="notr">Asit–baz nötrleşmesi</option><option value="kaynama">Suyun kaynaması</option><option value="metal">Metal ile asit</option><option value="titrasyon">Titrasyon (dönüm noktası)</option><option value="karbonat">Kireç taşı ile asit</option><option value="bakir">Çinko ile bakır sülfat</option><option value="magnezyum">Magnezyum yanması</option><option value="yag">Yağ ve su</option><option value="cokme_sari">Gümüş iyodür çökelmesi (AgI)</option><option value="kan_kirmizi">Demir-tiyosiyanat kompleksi</option><option value="bakir_kompleks">Bakır-amonyak renk değişimi</option><option value="sirke_soda">Sirke ve sodyum bikarbonat</option><option value="alev_deneyi">Alev rengi deneyi (emisyon)</option><option value="fil_disi">Katalitik O₂ çıkışı (Fil dişi)</option></select></label>
            <p class="chem3d-guide-title" id="chem3d-guide-title"></p>
            <ol class="chem3d-checklist" id="chem3d-checklist"></ol>
            <h4 class="c3d-sub">Deney günlüğü</h4>
            <ol class="chem3d-log" id="chem3d-log"></ol>
            <button class="btn ghost sm c3d-export" id="chem3d-export" type="button">⬇ Günlüğü indir (.txt)</button>
          </section>
        </div>
      </aside>
      <div class="chem3d-wrap">
        <div class="chem3d-toolbar">
          <div class="chem3d-keys" aria-label="Kısayollar">
            <span class="chem3d-key"><kbd>W A S D</kbd> gezin</span>
            <span class="chem3d-key"><kbd>Sürükle</kbd> bak</span>
            <span class="chem3d-key"><kbd>R</kbd> çalkala</span>
            <span class="chem3d-key"><kbd>Q</kbd> bırak</span>
          </div>
          <div class="chem3d-views" aria-label="Kamera açıları">
            <button class="c3d-view-btn active" type="button" data-cam="bench">Ana tezgah</button>
            <button class="c3d-view-btn" type="button" data-cam="overview">Genel bakış</button>
            <button class="c3d-view-btn" type="button" data-cam="shelves">Reaktif rafları</button>
            <button class="c3d-view-btn" type="button" data-cam="machines_r">Santrifüj &amp; Spektro</button>
            <button class="c3d-view-btn" type="button" data-cam="machines_l">Damıtma &amp; Aspiratör</button>
            <button class="c3d-view-btn" type="button" data-cam="board">Periyodik tablo</button>
            <button class="c3d-view-btn" type="button" data-cam="ppe">Güvenlik</button>
            <button class="c3d-view-btn c3d-zen-btn" type="button" id="chem3d-zen" aria-pressed="false" title="Sahne HUD katmanını gizle/göster (H)">HUD Gizle</button>
          </div>
        </div>
        <div class="chem3d-stage" id="chem3d-canvas" role="img" aria-label="3D kimya laboratuvarı sahnesi"></div>
      </div>
    </div>
  </div>`;
}

let chem3dView = null;

// Rehberli deney listesi: sahnenin anlık durumuna göre adımlar işaretlenir
function renderGuide(snapshot) {
  const key = document.getElementById('chem3d-guide')?.value;
  const title = document.getElementById('chem3d-guide-title');
  const list = document.getElementById('chem3d-checklist');
  if (!key || !snapshot || !title || !list) { if (title) title.textContent = ''; if (list) list.innerHTML = ''; return; }
  const p = guideProgress(snapshot, key);
  title.textContent = `${p.title}: ${p.done}/${p.total}${p.complete ? ' · tamamlandı ✓' : ''}`;
  list.innerHTML = p.steps.map(st => `<li class="${st.done ? 'done' : ''}${st.id === p.next ? ' next' : ''}">${esc(st.text)}</li>`).join('');
}
let chem3dLastMessage = '';

function setChem3dStatus(s) {
  const text = (id, value) => { const el = document.getElementById(id); if (el && value !== undefined) el.textContent = value; };
  text('chem3d-temp', `${s.hottest}°C`);
  text('chem3d-mat', s.carrying ? 'Tüp' : s.selected ? CHEM3D_MATERIALS.find(m => m.key === s.selected)?.name : '—');
  text('chem3d-info', s.info ?? undefined);
  text('chem3d-flame', s.burnerOn ? 'Açık' : 'Kapalı');
  renderGuide(s.snapshot);
  text('chem3d-flame-2', s.burnerOn ? 'Açık' : 'Kapalı');
  if (s.info) text('chem3d-info-short', s.info.split(' · ').slice(1, 2).join('') || '—');
  if (s.machines) {
    const m = s.machines;
    text('chem3d-m-stirrer', m.stirrerMode === 0 ? 'Kapalı' : m.stirrerMode === 1 ? '600 RPM' : '900 RPM · 85°C');
    text('chem3d-m-phmeter', m.phValue !== null ? `pH ${m.phValue.toFixed(2)}` : 'Hazır');
    text('chem3d-m-centrifuge', m.centState === 'spinning' ? `${m.centRpm} RPM` : m.centState === 'done' ? 'Tamamlandı' : 'Hazır');
    text('chem3d-m-spectro', m.spectroPeak || 'Hazır');
    text('chem3d-m-distiller', m.distRunning ? `${m.distTemp}°C` : 'Hazır');
    text('chem3d-m-extractor', m.extractorOn ? 'Açık' : 'Kapalı');
  }
  if (s.rxnSummary) {
    const rx = s.rxnSummary;
    text('chem3d-rxn-name', rx.name || 'Karışım / Gözlem');
    text('chem3d-rxn-type', rx.enthalpy || '—');
    text('chem3d-rxn-eq', rx.eq || '—');
    const subParts = [];
    if (rx.products?.length) subParts.push(`Ürünler: ${rx.products.join(', ')}`);
    if (rx.flame) subParts.push(`Alev testi: ${rx.flame.element} · ${rx.flame.label}`);
    text('chem3d-rxn-sub', subParts.join(' · ') || 'Tüpteki tepkime denklemi ve alev emisyonu burada görünür.');
  }
  drawChem3dSpectrum(s.spectrum || null);
  const pill = document.querySelector('.c3d-pill--flame');
  if (pill) pill.classList.toggle('on', Boolean(s.burnerOn));
  if (s.message && s.message !== chem3dLastMessage) {
    chem3dLastMessage = s.message;
    const log = document.getElementById('chem3d-log');
    if (log) {
      const li = document.createElement('li');
      li.textContent = s.message;
      li.className = s.tone || '';
      log.prepend(li);
      while (log.children.length > 12) log.lastElementChild.remove();
    }
  }
  const msg = document.getElementById('chem3d-msg');
  if (msg && s.message) {
    msg.textContent = s.message;
    msg.className = `chem3d-msg c3d-banner ${s.tone || ''}`;
  }
  const wornList = s.worn ?? [];
  text('chem3d-ppe-count', `${wornList.length}/3`);
  const ppeSummary = document.getElementById('chem3d-ppe-summary');
  if (ppeSummary) {
    ppeSummary.classList.toggle('ready', wornList.length === 3);
    ppeSummary.innerHTML = wornList.length === 3
      ? `<strong>Koruyucu Donanım (3/3 · Tam koruma)</strong><small>Tüm güvenlik ekipmanları takılı; deneylere hazırsınız.</small>`
      : `<strong>Koruyucu Donanım (${wornList.length}/3)</strong><small>Ocak ve dökme deneyleri için gözlük, eldiven ve önlük giyin.</small>`;
  }
  CHEM3D_PPE.forEach(k => {
    const st = document.querySelector(`[data-ppe-state="${k}"]`);
    if (st) st.textContent = wornList.includes(k) ? 'Giyildi ✓ · Çıkarmak için tıkla' : 'Takılı değil · Giymek için tıkla';
  });
  document.querySelectorAll('[data-mat]').forEach(b => b.classList.toggle('active', b.dataset.mat === s.selected));
  document.querySelectorAll('[data-mat]').forEach(b => b.classList.toggle('worn', wornList.includes(b.dataset.mat)));
  const heat = document.getElementById('chem3d-heat');
  if (heat) heat.textContent = s.burnerOn ? 'Ocağı söndür' : 'Ocağı aç';
}

function mountChem3d() {
  if (chem3dView?.isAlive()) return;
  chem3dView?.dispose();
  chem3dView = null;
  try {
    chem3dView = initChem3d('chem3d-canvas', { onStatus: setChem3dStatus });
  } catch (error) {
    const msg = document.getElementById('chem3d-msg');
    if (msg) { msg.textContent = `3D sahne açılamadı: ${error.message}. Tarayıcınız WebGL desteklemiyor olabilir.`; msg.className = 'chem3d-msg c3d-banner warn'; }
  }
}

// Tam ekran: sahne kapsayıcısı tarayıcının tam ekran alanına alınır; boyut ResizeObserver ile güncellenir
function setupChem3dFullscreen() {
  const btn = document.getElementById('chem3d-fullscreen');
  const wrap = document.querySelector('.chem3d-wrap');
  if (!btn || !wrap) return;
  const supported = Boolean(document.fullscreenEnabled && wrap.requestFullscreen);
  if (!supported) {
    btn.disabled = true;
    btn.title = 'Bu tarayıcı tam ekranı desteklemiyor';
    return;
  }
  const sync = () => {
    const on = document.fullscreenElement === wrap;
    wrap.classList.toggle('is-fullscreen', on);
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? '⤓ Çık' : '⛶ Tam ekran';
  };
  btn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement === wrap) await document.exitFullscreen();
      else await wrap.requestFullscreen();
    } catch {
      toast('Tam ekran açılamadı. Tarayıcınızı kontrol edin.', 'error');
    }
  });
  document.addEventListener('fullscreenchange', sync);
  sync();
}

async function pageKimya3d() {
  return {
    html: `${head('Kimya 3D Laboratuvarı', 'Malzeme seçin, tüpleri makinelerle analiz edin, brülörle ısıtın ve tepkimeleri üç boyutlu izleyin.', '')}
      ${panel('3D kimya deneyi', 'Tüpleri masaya veya analiz makinelerine yerleştirin; tepkimeler gerçek zamanlı işlenir.', chem3dHtml())}
      ${panel('Deney raporu', 'Deney günlüğünüzü ve ölçümlerinizi rapor olarak kaydedin.', labReportHtml('kimya3d', 'Kimya 3D deneyi'))}`,
    after: () => {
      mountChem3d();
      setupLabReport('kimya3d');
      setupChem3dFullscreen();
      // Sekmeler
      const tabs = [...document.querySelectorAll('.c3d-tab')];
      const selectTab = tab => {
        tabs.forEach(x => {
          const on = x === tab;
          x.setAttribute('aria-selected', String(on));
          x.classList.toggle('on', on);
        });
        document.querySelectorAll('[data-panel]').forEach(p => {
          const show = p.dataset.panel === tab.dataset.tab;
          p.hidden = !show;
          if (show) tabSwitch(p);
        });
      };
      tabs.forEach(t => t.addEventListener('click', () => selectTab(t)));
      tabs.forEach((t, i) => t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        next.focus();
        selectTab(next);
      }));
      if (tabs[0]) selectTab(tabs[0]);
      // Malzeme arama (Türkçe büyük/küçük harf duyarlı değil)
      const search = document.getElementById('chem3d-search');
      search?.addEventListener('input', () => {
        const q = search.value.trim().toLocaleLowerCase('tr');
        document.querySelectorAll('[data-grid=raf] [data-mat]').forEach(b => {
          const mat = CHEM3D_MATERIALS.find(x => x.key === b.dataset.mat);
          const haystack = `${b.title || ''} ${mat?.formula || ''}`.toLocaleLowerCase('tr');
          b.hidden = Boolean(q) && !haystack.includes(q);
        });
      });
      // Yardım paneli
      const helpBtn = document.getElementById('chem3d-help');
      const helpBox = document.getElementById('chem3d-helpbox');
      helpBtn?.addEventListener('click', () => {
        helpBox.hidden = !helpBox.hidden;
        helpBtn.setAttribute('aria-expanded', String(!helpBox.hidden));
        if (!helpBox.hidden) tabSwitch(helpBox);
      });
      // HUD Gizle / Odak (Zen) modu
      const stage = document.getElementById('chem3d-canvas');
      const zenBtn = document.getElementById('chem3d-zen');
      const toggleZen = () => {
        if (!stage || !zenBtn) return;
        const on = stage.classList.toggle('is-zen');
        zenBtn.classList.toggle('active', on);
        zenBtn.setAttribute('aria-pressed', String(on));
        zenBtn.textContent = on ? 'HUD Göster' : 'HUD Gizle';
      };
      zenBtn?.addEventListener('click', toggleZen);
      const onZenKey = e => {
        if (!stage?.isConnected) { window.removeEventListener('keydown', onZenKey); return; }
        if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
        if (e.key.toLowerCase() === 'h' && !e.repeat) toggleZen();
      };
      window.addEventListener('keydown', onZenKey);
      // Malzeme, makineler, kamera açıları, ısıtma, çalkalama, sıfırlama
      document.getElementById('chem3d-materials')?.addEventListener('click', e => {
        const btn = e.target.closest('[data-mat]');
        if (btn) { chem3dView?.select(btn.dataset.mat); return; }
        const mach = e.target.closest('[data-machine]');
        if (mach) chem3dView?.useMachine?.(mach.dataset.machine);
      });
      document.querySelector('.chem3d-views')?.addEventListener('click', e => {
        const camBtn = e.target.closest('[data-cam]');
        if (!camBtn) return;
        document.querySelectorAll('.c3d-view-btn[data-cam]').forEach(x => x.classList.toggle('active', x === camBtn));
        chem3dView?.focusView?.(camBtn.dataset.cam);
      });
      document.getElementById('chem3d-heat')?.addEventListener('click', () => chem3dView?.toggleBurner());
      document.getElementById('chem3d-swirl')?.addEventListener('click', () => chem3dView?.swirl?.());
      document.getElementById('chem3d-reset')?.addEventListener('click', () => {
        document.querySelectorAll('.c3d-view-btn[data-cam]').forEach(x => x.classList.toggle('active', x.dataset.cam === 'bench'));
        chem3dView?.reset();
      });
      // Deney günlüğünü metin olarak indir
      document.getElementById('chem3d-export')?.addEventListener('click', () => {
        const lines = [...document.querySelectorAll('#chem3d-log li')].reverse().map((li, i) => `${i + 1}. ${li.textContent}`);
        const text = ['Okulum · Kimya 3D deney günlüğü', `Tarih: ${new Date().toLocaleString('tr-TR')}`, '', ...(lines.length ? lines : ['(Henüz kayıt yok)'])].join('\n');
        const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `kimya-deney-gunlugu-${new Date().toISOString().slice(0, 10)}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    },
  };
}

// ---------- Biyoloji laboratuvarı ----------
const BIO_ORGANELLES = [
  ['Çekirdek', 'Kalıtsal bilgiyi (DNA) taşır ve hücrenin faaliyetlerini yönetir.'],
  ['Mitokondri', 'Hücresel solunumla besinlerden ATP enerjisi üretir.'],
  ['Hücre zarı', 'Hücreyi çevresinden ayırır; maddelerin giriş çıkışını seçici olarak düzenler.'],
  ['Ribozom', 'Protein sentezinin gerçekleştiği yapılardır.'],
  ['Endoplazmik retikulum', 'Protein ve lipid taşınımında görev alır. Pürüzlü olanda ribozom bulunur.'],
  ['Golgi cisimciği', 'Proteinleri işler, paketler ve hücre içinde ya da dışında hedeflerine gönderir.'],
  ['Lizozom', 'Sindirim enzimleri içerir; hücre içi atıkları parçalar.'],
  ['Hücre duvarı (bitki)', 'Bitki hücresine şekil ve destek verir; selülozdan oluşur. Hayvan hücresinde bulunmaz.'],
  ['Kloroplast (bitki)', 'Fotosentezle ışık enerjisini kimyasal enerjiye çevirir.'],
  ['Koful (bitki)', 'Büyük merkezi bir boşluktur; su ve besin depolar, turgor basıncını sağlar.'],
];

const bioBox = (key, body) => `<div class="pad lab-computing" data-bio="${key}">${body}</div>`;
const bioField = (name, label, attrs) => `<label class="field"><span>${label}</span><input data-in="${name}" autocomplete="off" ${attrs}></label>`;
const bioSlider = (name, label, min, max, step, value, unit) =>
  `<label class="field"><span>${label}: <b data-out="${name}">${value}</b> ${unit}</span><input type="range" data-in="${name}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;

function setupBiology() {
  const detail = document.querySelector('[data-bio-detail]');
  const buttons = [...document.querySelectorAll('[data-bio-organelle]')];
  buttons.forEach(btn => btn.addEventListener('click', () => {
    buttons.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    const [name, desc] = BIO_ORGANELLES[Number(btn.dataset.bioOrganelle)];
    detail.innerHTML = `<strong>${esc(name)}:</strong> ${esc(desc)}`;
  }));
}

const bioNum = (box, name) => Number(box.querySelector(`[data-in=${name}]`).value);

function updateBioPunnett(box) {
  const err = box.querySelector('[data-err]');
  const out = box.querySelector('[data-out]');
  try {
    const p1 = box.querySelector('[data-in=p1]').value;
    const p2 = box.querySelector('[data-in=p2]').value;
    const { grid, genotypeRatios } = punnettSquare(p1, p2);
    const rowLabels = [...new Set(p1.trim().split(''))];
    const colLabels = [...new Set(p2.trim().split(''))];
    const head = `<tr><th></th>${colLabels.map(c => `<th>${esc(c)}</th>`).join('')}</tr>`;
    const rows = grid.map((row, i) => `<tr><th>${esc(rowLabels[i])}</th>${row.map(g => `<td>${esc(g)}</td>`).join('')}</tr>`).join('');
    let dominant = 0;
    const genotypes = Object.entries(genotypeRatios).map(([g, r]) => {
      if (/[A-Z]/.test(g)) dominant += r;
      return `<li>${esc(g)}: %${Math.round(r * 100)}</li>`;
    }).join('');
    err.textContent = '';
    out.innerHTML = `<li>Baskın fenotip: <b>%${Math.round(dominant * 100)}</b></li><li>Çekinik fenotip: <b>%${Math.round((1 - dominant) * 100)}</b></li>${genotypes}`;
    box.querySelector('[data-grid]').innerHTML = `<table class="bio-table"><thead>${head}</thead><tbody>${rows}</tbody></table>`;
  } catch (error) {
    err.textContent = error.message;
    out.innerHTML = '';
    box.querySelector('[data-grid]').innerHTML = '';
  }
}

function updateBioDna(box) {
  const err = box.querySelector('[data-err]');
  const out = box.querySelector('[data-out]');
  try {
    const r = dnaReplication(box.querySelector('[data-in=dna]').value.trim());
    err.textContent = '';
    out.innerHTML = `<li>Şablon zincir (5′→3′): <b>${esc(r.original)}</b></li>
      <li>Tamamlayıcı zincir (3′→5′): <b>${esc(r.complement.split('').reverse().join(''))}</b></li>
      <li>Baz sayısı: <b>${r.length}</b></li><li>GC içeriği: <b>%${r.gcContent}</b></li>`;
  } catch (error) {
    err.textContent = error.message;
    out.innerHTML = '';
  }
}

function updateBioEnzyme(box) {
  const temp = bioNum(box, 'temp');
  const ph = bioNum(box, 'ph');
  const substrate = bioNum(box, 'substrate');
  box.querySelector('[data-out=temp]').textContent = temp;
  box.querySelector('[data-out=ph]').textContent = ph.toFixed(1);
  box.querySelector('[data-out=substrate]').textContent = substrate;
  const r = enzymeKinetics(temp, ph, substrate);
  const pct = Math.round(r.activity);
  box.querySelector('[data-out]').innerHTML = `<li>Enzim etkinliği: <b>${r.activity.toFixed(2)}</b> birim</li>
    <li>Sıcaklık etkisi: <b>%${Math.round(r.tempFactor * 100)}</b> · pH etkisi: <b>%${Math.round(r.phFactor * 100)}</b></li>
    <li>Optimum: ${r.optimalTemp} °C, pH ${r.optimalPh}</li>
    <li><span class="bio-bar"><b data-w="${Math.min(100, Math.max(0, pct))}"></b></span></li>`;
  paintWidths(box);
}

function updateBioPhoto(box) {
  const light = bioNum(box, 'light');
  const co2 = bioNum(box, 'co2');
  const temp = bioNum(box, 'temp');
  box.querySelector('[data-out=light]').textContent = light;
  box.querySelector('[data-out=co2]').textContent = co2;
  box.querySelector('[data-out=temp]').textContent = temp;
  try {
    const rate = photosynthesis(light, co2, temp);
    box.querySelector('[data-err]').textContent = '';
    box.querySelector('[data-out]').innerHTML = `<li>Göreli fotosentez hızı: <b>${rate.toFixed(1)}</b> / 100</li>
      <li class="muted">Işık ve CO₂ arttıkça hız doygunluğa yaklaşır; 25 °C civarı en yüksek verim verir.</li>`;
  } catch (error) {
    box.querySelector('[data-err]').textContent = error.message;
    box.querySelector('[data-out]').innerHTML = '';
  }
}

function updateBioCycle(box) {
  const phase = box.querySelector('[data-in=phase]').value;
  const minutes = bioNum(box, 'minutes');
  box.querySelector('[data-out=minutes]').textContent = minutes;
  try {
    const r = cellCycle(phase, minutes);
    box.querySelector('[data-err]').textContent = '';
    box.querySelector('[data-out]').innerHTML = r.stages.map(st => `<li>${esc(st.name)}: <b>${st.minutes} dk</b> (%${st.percent})</li>`).join('');
  } catch (error) {
    box.querySelector('[data-err]').textContent = error.message;
    box.querySelector('[data-out]').innerHTML = '';
  }
}

function updateBioHeart(box) {
  const age = bioNum(box, 'age');
  const rest = bioNum(box, 'rest');
  try {
    const r = heartRate(age, rest);
    box.querySelector('[data-err]').textContent = '';
    box.querySelector('[data-out]').innerHTML = `<li>Maksimum kalp atış hızı: <b>${r.maxHeartRate}</b> dk⁻¹</li>
      <li>Hedef bölge (Karvonen): <b>${r.targetMin}–${r.targetMax}</b> dk⁻¹</li>`;
  } catch (error) {
    box.querySelector('[data-err]').textContent = error.message;
    box.querySelector('[data-out]').innerHTML = '';
  }
}

function setupBioBoxes() {
  setupBiology();
  const bind = (key, fn) => {
    const box = document.querySelector(`[data-bio=${key}]`);
    if (!box) return;
    const run = () => fn(box);
    box.addEventListener('input', run);
    box.addEventListener('change', run);
    run();
  };
  bind('punnett', updateBioPunnett);
  bind('dna', updateBioDna);
  bind('enzim', updateBioEnzyme);
  bind('foto', updateBioPhoto);
  bind('dongu', updateBioCycle);
  bind('kalp', updateBioHeart);
}

async function pageBiyoloji() {
  const organelleButtons = BIO_ORGANELLES.map(([name], i) =>
    `<button class="btn ghost sm" type="button" data-bio-organelle="${i}">${esc(name)}</button>`).join(' ');
  return {
    html: `${head('Biyoloji laboratuvarı', 'Hücre yapılarını inceleyin; genetik çaprazlama, DNA, enzim ve fotosentez deneylerini çalıştırın.', '')}
      ${panel('Hücre yapıları', 'Bir yapıya tıklayarak işlevini öğrenin.', `<div class="pad"><div class="bio-organelles">${organelleButtons}</div><p class="bio-detail" data-bio-detail>Bir yapıya tıklayın.</p></div>`)}
      ${panel('Genetik çaprazlama (Punnett)', 'İki ebeveynin genotipini yazın. Örn. Aa, aa, AA.', bioBox('punnett', `
        <div class="punnett-inputs">
          ${bioField('p1', '1. ebeveyn genotipi', 'maxlength="2" value="Aa"')}
          ${bioField('p2', '2. ebeveyn genotipi', 'maxlength="2" value="Aa"')}
        </div>
        <p class="lab-error" data-err></p>
        <div class="punnett-out">
          <div data-grid></div>
          <ul class="lab-results" data-out></ul>
        </div>`))}
      ${panel('DNA replikasyonu', 'Şablon zincirin tamamlayıcısını bulun. Yalnızca A, T, G, C.', bioBox('dna', `
        ${bioField('dna', 'Şablon DNA dizisi', 'maxlength="60" value="ATGCAT"')}
        <p class="lab-error" data-err></p>
        <ul class="lab-results" data-out></ul>`))}
      ${panel('Enzim aktivitesi', 'Sıcaklık, pH ve substrat derişimi enzim etkinliğini nasıl etkiler?', bioBox('enzim', `
        ${bioSlider('temp', 'Sıcaklık', 0, 80, 1, 37, '°C')}
        ${bioSlider('ph', 'pH', 1, 13, 0.1, 7.4, '')}
        ${bioSlider('substrate', 'Substrat', 0, 50, 1, 10, 'mM')}
        <ul class="lab-results" data-out></ul>`))}
      ${panel('Fotosentez hızı', 'Işık, CO₂ ve sıcaklığın fotosentezi etkisi.', bioBox('foto', `
        ${bioSlider('light', 'Işık yoğunluğu', 0, 1000, 10, 400, 'µmol')}
        ${bioSlider('co2', 'CO₂ derişimi', 50, 1000, 10, 400, 'ppm')}
        ${bioSlider('temp', 'Sıcaklık', -10, 50, 1, 25, '°C')}
        <p class="lab-error" data-err></p>
        <ul class="lab-results" data-out></ul>`))}
      ${panel('Hücre döngüsü', 'Toplam süreyi evrelere böler. Aşama seçimi süre dağılımını değiştirmez.', bioBox('dongu', `
        <label class="field"><span>Aşama</span><select data-in="phase"><option value="G1">G1</option><option value="S">S</option><option value="G2">G2</option><option value="M">M (mitoz)</option></select></label>
        ${bioSlider('minutes', 'Toplam süre', 10, 1440, 10, 120, 'dk')}
        <p class="lab-error" data-err></p>
        <ul class="lab-results" data-out></ul>`))}
      ${panel('Mikroskop', 'Objektif büyütmesini değiştirin; hücreler ve çekirdekler büyür, görüş alanı daralır.', labMicroscopeHtml())}
      ${panel('Grafikler', 'Enzim ve fotosentez deneylerinin sonuçlarını eğri olarak görün.', labChartsHtml())}
      ${panel('Kalp atış hızı', 'Yaşa ve dinlenme nabzına göre hedef egzersiz bölgesi.', bioBox('kalp', `
        ${bioSlider('age', 'Yaş', 5, 100, 1, 16, 'yıl')}
        ${bioSlider('rest', 'Dinlenme nabzı', 30, 120, 1, 75, 'dk⁻¹')}
        <p class="lab-error" data-err></p>
        <ul class="lab-results" data-out></ul>`))}`,
    after: () => { setupBioBoxes(); setupMicroscope(); setupBioCharts(); },
  };
}

async function pageBilgisayar() {
  return {
    html: `${head('Bilgisayar laboratuvarı', 'Sayı sistemlerini, mantık kapılarını ve sıralama algoritmasını adım adım inceleyin.', '')}
      ${panel('Sayı sistemleri', 'Bir sayıyı seçtiğiniz tabandan yazın; diğer tabanlardaki karşılığı anında görünür.', `<div class="pad lab-computing" data-comp="sayi">
        <div class="grid-2">
          <label class="field"><span>Sayı</span><input data-in="sayi" value="255" autocomplete="off"></label>
          <label class="field"><span>Taban</span><select data-in="taban">
            <option value="10" selected>Onluk (10)</option><option value="2">İkili (2)</option><option value="8">Sekizli (8)</option><option value="16">Onaltılı (16)</option>
          </select></label>
        </div>
        <ul class="lab-results"><li>İkili: <b data-res="ikili">–</b></li><li>Sekizli: <b data-res="sekizli">–</b></li><li>Onluk: <b data-res="onlu">–</b></li><li>Onaltılı: <b data-res="onaltili">–</b></li></ul>
        <p class="lab-error" data-res="hata" role="alert"></p>
      </div>`)}
      ${panel('Mantık kapıları', 'Değişkenleri A, B, C… olarak yazın. Kullanılabilir: AND, OR, XOR, NOT, NAND, NOR, parantez.', `<div class="pad lab-computing" data-comp="mantik">
        <label class="field"><span>İfade</span><input data-in="ifade" value="(A AND B) OR NOT C" autocomplete="off"></label>
        <p class="lab-error" data-res="hata" role="alert"></p>
        <div class="table-scroll"><table class="truth-table"><thead data-res="baslik"></thead><tbody data-res="satirlar"></tbody></table></div>
      </div>`)}
      ${panel('Python terminali', 'Python yazın ve Çalıştır deyin. Desteklenenler: değişkenler, print, if, for, while, def, liste ve metin.', `<div class="pad lab-computing" data-comp="python">
        <div class="py-toolbar"><label class="field"><span>Hazır örnek</span><select data-py="ornek">
          <option value="">Seçin</option>
          <option value="merhaba">Merhaba dünya</option>
          <option value="fizzbuzz">FizzBuzz</option>
          <option value="fonksiyon">Fonksiyon</option>
          <option value="liste">Liste ve döngü</option>
          <option value="asal">Asal sayılar</option>
        </select></label></div>
        <div class="py-snippets" role="toolbar" aria-label="Hazır kod parçaları">
          <button class="btn ghost sm" type="button" data-action="py-snippet" data-snip="print">print</button>
          <button class="btn ghost sm" type="button" data-action="py-snippet" data-snip="if">if</button>
          <button class="btn ghost sm" type="button" data-action="py-snippet" data-snip="for">for</button>
          <button class="btn ghost sm" type="button" data-action="py-snippet" data-snip="while">while</button>
          <button class="btn ghost sm" type="button" data-action="py-snippet" data-snip="def">def</button>
          <button class="btn ghost sm" type="button" data-action="py-snippet" data-snip="liste">liste</button>
        </div>
        <div class="py-editor">
          <pre class="py-hl" aria-hidden="true" data-py="hl"></pre>
          <textarea class="py-code" data-py="kod" rows="8" spellcheck="false" aria-label="Python kodu">print("Merhaba dünya")</textarea>
        </div>
        <p class="py-hint" data-py="ipucu" role="note"></p>
        <div class="py-actions"><button class="btn primary sm" type="button" data-action="py-run">Çalıştır</button><button class="btn ghost sm" type="button" data-action="py-clear-code">Kodu temizle</button><button class="btn ghost sm" type="button" data-action="py-clear">Çıktıyı temizle</button></div>
        <pre class="py-output" data-py="cikti" role="log" aria-live="polite"></pre>
      </div>`)}
      ${panel('Sıralama algoritmaları', 'Sayıları virgülle yazın, algoritma seçin ve adımları izleyin.', `<div class="pad lab-computing" data-comp="siralama">
        <label class="field"><span>Sayılar</span><input data-in="liste" value="5,1,4,2,8" autocomplete="off"></label>
        <label class="field"><span>Algoritma</span><select data-in="algo"><option value="kabarcik">Kabarcık sıralama</option><option value="birlestirme">Birleştirme sıralaması</option><option value="hizli">Hızlı sıralama</option></select></label>
        <p class="muted lab-hint-note" data-res="bilgi"></p>
        <div class="sort-bars" data-res="cubuklar"></div>
        <div class="sort-controls"><button class="btn ghost sm" type="button" data-action="sort-prev">Geri</button><span data-res="adim">Adım 0</span><button class="btn ghost sm" type="button" data-action="sort-next">İleri</button></div>
        <p class="lab-error" data-res="hata" role="alert"></p>
      </div>`)}
      ${panel('Kodlama ve renk atölyesi', 'Metni ikili koda çevirin, HEX ile RGB renk arasında geçiş yapın ve ikili toplamanın adımlarını izleyin.', labEncodingHtml())}`,
    after: () => {
      setupComputing();
      setupEncoding();
    },
  };
}

const SORT_STATE = { steps: [], index: 0 };

// Adım çubuklarını çizer; yükseklikler CSSOM ile atanır (satır içi stil yok)
function renderSortBars() {
  const root = document.querySelector('[data-comp=siralama]');
  if (!root) return;
  const bars = root.querySelector('[data-res=cubuklar]');
  const adim = root.querySelector('[data-res=adim]');
  const step = SORT_STATE.steps[SORT_STATE.index];
  if (!step) return;
  const max = Math.max(1, ...step.array.map(Math.abs));
  bars.innerHTML = step.array.map((_v, i) => {
    const active = step.compare && step.compare.includes(i);
    const cls = active ? (step.swapped ? 'bar swap' : 'bar compare') : 'bar';
    return `<div class="${cls}"><span></span><small></small></div>`;
  }).join('');
  bars.querySelectorAll('.bar').forEach((el, i) => {
    el.querySelector('span').style.height = `${Math.max(6, (Math.abs(step.array[i]) / max) * 100)}%`;
    el.querySelector('small').textContent = step.array[i];
  });
  adim.textContent = step.done ? 'Sıralama tamam' : `Adım ${SORT_STATE.index} / ${SORT_STATE.steps.length - 1}`;
}

const SORT_ALGOS = {
  kabarcik: { complexity: 'Kabarcık: en kötü durumda O(n²). Her geçişte komşuları karşılaştırır.', run: bubbleSortSteps },
  birlestirme: { complexity: 'Birleştirme: her durumda O(n log n). Diziyi ikiye bölüp birleştirir.', run: mergeSortSteps },
  hizli: { complexity: 'Hızlı: ortalama O(n log n), en kötü O(n²). Bir pivot etrafında böler.', run: quickSortSteps },
};

function setupComputing() {
  const sayi = document.querySelector('[data-comp=sayi]');
  const mantik = document.querySelector('[data-comp=mantik]');
  const siralama = document.querySelector('[data-comp=siralama]');

  const updateNumber = () => {
    const value = sayi.querySelector('[data-in=sayi]').value;
    const base = Number(sayi.querySelector('[data-in=taban]').value);
    const errorEl = sayi.querySelector('[data-res=hata]');
    try {
      const n = parseBase(value, base);
      sayi.querySelector('[data-res=ikili]').textContent = toBase(n, 2);
      sayi.querySelector('[data-res=sekizli]').textContent = toBase(n, 8);
      sayi.querySelector('[data-res=onlu]').textContent = toBase(n, 10);
      sayi.querySelector('[data-res=onaltili]').textContent = toBase(n, 16);
      errorEl.textContent = '';
    } catch (error) {
      errorEl.textContent = error.message;
    }
  };

  const updateLogic = () => {
    const expression = mantik.querySelector('[data-in=ifade]').value;
    const errorEl = mantik.querySelector('[data-res=hata]');
    const head = mantik.querySelector('[data-res=baslik]');
    const body = mantik.querySelector('[data-res=satirlar]');
    try {
      const { vars, rows } = truthTable(expression);
      if (!vars.length) throw new Error('En az bir değişken yazın (A, B, C…)');
      head.innerHTML = `<tr>${vars.map(() => `<th></th>`).join('')}<th>Sonuç</th></tr>`;
      head.querySelectorAll('th').forEach((th, i) => { th.textContent = i < vars.length ? vars[i] : 'Sonuç'; });
      body.innerHTML = rows.map(r => `<tr>${vars.map(() => `<td></td>`).join('')}<td class="${r.result ? 'is-true' : 'is-false'}"></td></tr>`).join('');
      body.querySelectorAll('tr').forEach((tr, ri) => {
        const cells = tr.querySelectorAll('td');
        vars.forEach((v, ci) => { cells[ci].textContent = rows[ri].values[v] ? '1' : '0'; });
        cells[vars.length].textContent = rows[ri].result ? '1' : '0';
      });
      errorEl.textContent = '';
    } catch (error) {
      head.innerHTML = '';
      body.innerHTML = '';
      errorEl.textContent = error.message;
    }
  };

  const renderSort = renderSortBars;

  const resetSort = () => {
    const errorEl = siralama.querySelector('[data-res=hata]');
    const raw = siralama.querySelector('[data-in=liste]').value;
    const numbers = raw.split(',').map(x => x.trim()).filter(Boolean).map(Number);
    if (!numbers.length || numbers.some(n => !Number.isFinite(n)) || numbers.length > 20) {
      errorEl.textContent = 'En fazla 20 sayı, virgülle ayırarak yazın';
      SORT_STATE.steps = [];
      return;
    }
    errorEl.textContent = '';
    const algo = SORT_ALGOS[siralama.querySelector('[data-in=algo]')?.value] || SORT_ALGOS.kabarcik;
    siralama.querySelector('[data-res=bilgi]').textContent = algo.complexity;
    SORT_STATE.steps = algo.run(numbers).map(normalizeSortStep);
    SORT_STATE.index = 0;
    renderSort();
  };

  const ornekler = {
    merhaba: 'print("Merhaba dünya")\nad = "Öğrenci"\nprint("Selam", ad)',
    fizzbuzz: 'for i in range(1, 16):\n    if i % 15 == 0:\n        print("FizzBuzz")\n    elif i % 3 == 0:\n        print("Fizz")\n    elif i % 5 == 0:\n        print("Buzz")\n    else:\n        print(i)',
    fonksiyon: 'def alan(r):\n    return 3 * r * r\n\nfor r in [1, 2, 3]:\n    print("yarıçap", r, "alan", alan(r))',
    liste: 'notlar = [70, 85, 92, 60]\ntoplam = 0\nfor n in notlar:\n    toplam = toplam + n\nprint("ortalama", toplam / len(notlar))',
    asal: 'for n in range(2, 30):\n    asal = True\n    for d in range(2, n):\n        if n % d == 0:\n            asal = False\n            break\n    if asal:\n        print(n)',
  };
  const pySelect = document.querySelector('[data-py=ornek]');
  if (pySelect) {
    pySelect.addEventListener('change', () => {
      if (ornekler[pySelect.value]) document.querySelector('[data-py=kod]').value = ornekler[pySelect.value];
      pySelect.value = '';
    });
  }
  const code = document.querySelector('[data-py=kod]');
  const hl = document.querySelector('[data-py=hl]');
  if (code && hl) {
    const paint = () => {
      hl.innerHTML = highlightPython(code.value);
      hl.scrollTop = code.scrollTop;
      hl.scrollLeft = code.scrollLeft;
    };
    const insertAtCursor = text => {
      code.setRangeText(text, code.selectionStart, code.selectionEnd, 'end');
      code.dispatchEvent(new Event('input'));
    };
    code.addEventListener('input', paint);
    code.addEventListener('scroll', paint);
    code.addEventListener('keydown', event => {
      if (event.key === 'Tab') {
        event.preventDefault();
        insertAtCursor('    ');
      } else if (event.key === 'Enter' && !event.shiftKey) {
        // Yeni satır: önceki satırın girintisini korur; ":" ile biten satırdan sonra bir blok daha içeri girer
        event.preventDefault();
        const before = code.value.slice(0, code.selectionStart);
        const line = before.slice(before.lastIndexOf('\n') + 1);
        const indent = /^\s*/.exec(line)[0];
        const extra = /:\s*(#.*)?$/.test(line.trim()) ? '    ' : '';
        insertAtCursor(`\n${indent}${extra}`);
      }
    });
    paint();
    ACTIONS['py-snippet'] = el => {
      const snippets = {
        print: 'print()',
        if: 'if koşul:\n    ',
        for: 'for i in range(5):\n    ',
        while: 'while koşul:\n    ',
        def: 'def fonksiyon(x):\n    return x',
        liste: 'liste = [1, 2, 3]',
      };
      code.focus();
      insertAtCursor(snippets[el.dataset.snip] ?? '');
    };
  }
  sayi.addEventListener('input', updateNumber);
  sayi.addEventListener('change', updateNumber);
  mantik.addEventListener('input', updateLogic);
  siralama.addEventListener('input', resetSort);
  updateNumber();
  updateLogic();
  resetSort();
}

ACTIONS['py-run'] = () => {
  const code = document.querySelector('[data-py=kod]').value;
  const out = document.querySelector('[data-py=cikti]');
  const result = runPython(code);
  const lines = result.output.map(line => `${line}`);
  if (!result.ok) lines.push(result.error);
  document.querySelector('[data-py=ipucu]').textContent = result.ok ? '' : pyHint(result.error);
  out.classList.toggle('py-error', !result.ok);
  // Önceki yazım sürüyorsa durdur
  if (out.dataset.typing) { clearInterval(Number(out.dataset.typing)); out.dataset.typing = ''; }
  if (!lines.length) { out.textContent = '(çıktı yok)'; return; }
  if (!fxEnabled()) { out.textContent = lines.join('\n'); return; }
  // Terminal gibi: satır satır yazılır
  out.textContent = '';
  let index = 0;
  const timer = setInterval(() => {
    out.textContent += (index > 0 ? '\n' : '') + lines[index];
    index += 1;
    if (index >= lines.length) {
      clearInterval(timer);
      out.dataset.typing = '';
    }
  }, 110);
  out.dataset.typing = String(timer);
};

ACTIONS['py-clear-code'] = () => {
  const code = document.querySelector('[data-py=kod]');
  code.value = '';
  code.dispatchEvent(new Event('input'));
  code.focus();
};

ACTIONS['py-clear'] = () => {
  const out = document.querySelector('[data-py=cikti]');
  out.textContent = '';
  out.classList.remove('py-error');
};

ACTIONS['sort-next'] = () => {
  if (SORT_STATE.index < SORT_STATE.steps.length - 1) SORT_STATE.index += 1;
  renderSortBars();
};

ACTIONS['sort-prev'] = () => {
  if (SORT_STATE.index > 0) SORT_STATE.index -= 1;
  renderSortBars();
};

// ---------- Kimya oyunu: periyodik tablo ve birleşme ----------
const CHEM_PRESETS = [
  { formula: 'H2O', label: 'Su' },
  { formula: 'NaCl', label: 'Sofra tuzu' },
  { formula: 'CO2', label: 'Karbondioksit' },
  { formula: 'NH3', label: 'Amonyak' },
  { formula: 'H2SO4', label: 'Sülfürik asit' },
  { formula: 'CaCO3', label: 'Kireç taşı' },
  { formula: 'C6H12O6', label: 'Glikoz' },
];

function chemGameHtml() {
  const cells = ELEMENTS.map(([symbol, name, number, group, period]) => {
    const cat = elementCategory(symbol);
    return `<button type="button" class="el-cell" data-el="${symbol}" data-cat="${cat}" data-num="${number}" data-name="${esc(name)}" data-group="${group}" data-period="${period}" title="${esc(name)} (${symbol}, Z=${number})"><b>${symbol}</b><small>${number}</small><span class="sr-only"> ${esc(name)}</span></button>`;
  }).join('');
  const presets = CHEM_PRESETS.map(p => `<button class="btn ghost sm" type="button" data-preset="${esc(p.formula)}">${esc(p.formula)} · ${esc(p.label)}</button>`).join('');
  const initialEl = elementDetails('C');
  const initialShells = initialEl ? initialEl.shells.join(' · ') : '2 · 4';
  return `<div class="chem-game">
    <div class="chem-toolbar">
      <div class="chem-filters" role="group" aria-label="Element kategorileri">
        <button class="chem-filter active" type="button" data-cat-filter="all">Tümü</button>
        <button class="chem-filter" type="button" data-cat-filter="a,e">Alkali &amp; Toprak</button>
        <button class="chem-filter" type="button" data-cat-filter="t,p,m">Geçiş &amp; Metal</button>
        <button class="chem-filter" type="button" data-cat-filter="n">Ametaller</button>
        <button class="chem-filter" type="button" data-cat-filter="h,g">Halojen &amp; Soygaz</button>
        <button class="chem-filter" type="button" data-cat-filter="l,c">f-Blok</button>
      </div>
      <input type="search" class="chem-el-search" data-el-search placeholder="Element ara (H, Demir, 26)…" aria-label="Element ara" autocomplete="off">
    </div>
    <div class="chem-table-wrap"><div class="chem-table" data-table>${cells}</div></div>
    <div class="chem-inspector" data-el-inspector>
      <div class="chem-ins-sym" data-ins-sym>${esc(initialEl?.symbol || 'C')}</div>
      <div class="chem-ins-main">
        <div class="chem-ins-top">
          <strong data-ins-name>${esc(initialEl?.name || 'Karbon')}</strong>
          <span class="chem-ins-cat" data-ins-cat>${esc(initialEl?.categoryLabel || 'Ametal')}</span>
        </div>
        <div class="chem-ins-metrics">
          <span>Atom no: <b data-ins-z>${initialEl?.z || 6}</b></span>
          <span>Kütle: <b data-ins-mass>${initialEl?.mass ? `${String(initialEl.mass).replace('.', ',')} g/mol` : '—'}</b></span>
          <span>Grup/Periyot: <b data-ins-gp>${initialEl ? `${initialEl.group} / ${initialEl.period}` : '14 / 2'}</b></span>
          <span>Katmanlar: <b data-ins-shells>${esc(initialShells)}</b></span>
        </div>
      </div>
      <button class="btn ghost sm" type="button" data-el-quick-add="C">+ Alana ekle</button>
    </div>
    <div class="chem-main">
      <div class="chem-stage" data-stage>
        <p class="chem-empty" data-empty>Tablodan bir element seçin veya hızlı bir bileşik şablonu yükleyin.</p>
        <div class="chem-trash" data-trash>Silmek için buraya bırakın</div>
      </div>
      <form class="chem-add" data-chem-add>
        <input name="formula" maxlength="60" placeholder="Formül yazın: H2O, C6H12O6, H2SO4" aria-label="Formül">
        <button class="btn ghost sm" type="submit">Atomları ekle</button>
      </form>
      <div class="chem-presets" role="group" aria-label="Hızlı bileşik şablonları">
        <span class="chem-presets-lbl">Hızlı sentez:</span>${presets}
      </div>
      <div class="chem-bar">
        <span class="chem-hint" data-chem-hint>Parçaları birbirine yaklaştırıp bırakın. Uygun olanlar birleşir.</span>
        <div class="chem-actions">
          <button class="btn ghost sm" type="button" data-action="fx-toggle" aria-pressed="false">Efektler</button>
          <button class="btn primary sm" type="button" data-chem-all>Hepsini birleştir</button>
          <button class="btn ghost sm" type="button" data-chem-clear>Alanı temizle</button>
        </div>
      </div>
      <div class="chem-known"><strong>Keşfedilenler</strong><ul data-known><li class="muted">Henüz bir bileşik oluşmadı.</li></ul></div>
    </div>
  </div>`;
}

function hintEl(on) {
  return on ? 'Efektler açık.' : 'Efektler kapalı.';
}

function setupChemGame() {
  const table = document.querySelector('[data-table]');
  const stage = document.querySelector('[data-stage]');
  if (!table || !stage) return;
  // Tablo yerleşimi: grup ve periyot CSS ızgarasına CSSOM ile uygulanır
  table.querySelectorAll('.el-cell').forEach(cell => {
    cell.style.gridColumn = cell.dataset.group;
    cell.style.gridRow = cell.dataset.period;
  });
  const hint = document.querySelector('[data-chem-hint]');
  const known = document.querySelector('[data-known]');
  const trash = stage.querySelector('[data-trash]');
  const empty = stage.querySelector('[data-empty]');
  const inspector = document.querySelector('[data-el-inspector]');
  const items = new Map();
  const found = new Map();
  let nextId = 1;
  let drag = null;
  let activeCat = 'all';

  const updateInspector = symbol => {
    const info = elementDetails(symbol);
    if (!info || !inspector) return;
    inspector.querySelector('[data-ins-sym]').textContent = info.symbol;
    inspector.querySelector('[data-ins-sym]').style.setProperty('--el-accent', info.categoryColor);
    inspector.querySelector('[data-ins-name]').textContent = info.name;
    inspector.querySelector('[data-ins-cat]').textContent = info.categoryLabel;
    inspector.querySelector('[data-ins-z]').textContent = String(info.z);
    inspector.querySelector('[data-ins-mass]').textContent = info.mass ? `${String(info.mass).replace('.', ',')} g/mol` : '—';
    inspector.querySelector('[data-ins-gp]').textContent = `${info.group} / ${info.period}`;
    inspector.querySelector('[data-ins-shells]').textContent = info.shells.join(' · ');
    const quickBtn = inspector.querySelector('[data-el-quick-add]');
    if (quickBtn) quickBtn.dataset.elQuickAdd = info.symbol;
    table.querySelectorAll('.el-cell').forEach(c => c.classList.toggle('is-selected', c.dataset.el === info.symbol));
  };

  const applyElementFilter = () => {
    const q = (document.querySelector('[data-el-search]')?.value || '').trim().toLocaleLowerCase('tr');
    const allowed = activeCat === 'all' ? null : new Set(activeCat.split(','));
    table.querySelectorAll('.el-cell').forEach(cell => {
      const catOk = !allowed || allowed.has(cell.dataset.cat);
      const qOk = !q || cell.dataset.el.toLowerCase().includes(q) || cell.dataset.num === q || (cell.dataset.name || '').toLocaleLowerCase('tr').includes(q);
      const match = catOk && qOk;
      cell.classList.toggle('is-dim', !match);
      cell.classList.toggle('is-match', Boolean(q || allowed) && match);
    });
  };
  document.querySelectorAll('[data-cat-filter]').forEach(btn => btn.addEventListener('click', () => {
    activeCat = btn.dataset.catFilter;
    document.querySelectorAll('[data-cat-filter]').forEach(b => b.classList.toggle('active', b === btn));
    applyElementFilter();
  }));
  document.querySelector('[data-el-search]')?.addEventListener('input', applyElementFilter);
  inspector?.querySelector('[data-el-quick-add]')?.addEventListener('click', btnEv => {
    const sym = btnEv.currentTarget.dataset.elQuickAdd;
    const row = ELEMENTS.find(e => e[0] === sym);
    if (!row) return;
    const rect = stage.getBoundingClientRect();
    addItem(atomComp(sym), sym, row[1], 'atom', rect.width / 2 - 40, rect.height / 2 - 30);
    setHint(`${row[1]} eklendi. Başka bir parçayla birleştirin.`);
  });
  updateInspector('C');

  const setHint = text => { hint.textContent = text; };
  const refreshEmpty = () => { empty.hidden = items.size > 0; };

  const place = item => {
    const el = item.el;
    el.style.left = `${item.x}px`;
    el.style.top = `${item.y}px`;
  };

  const addItem = (comp, label, sub, kind, x, y) => {
    const id = nextId;
    nextId += 1;
    const el = document.createElement('div');
    el.className = `chem-item ${kind}`;
    el.dataset.id = String(id);
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `${label}, ${sub}. Taşımak için ok tuşları, silmek için Delete, birleştirmek için Enter.`);
    el.innerHTML = `<span class="chem-ico" aria-hidden="true"></span><strong></strong><small></small>`;
    el.querySelector('.chem-ico').textContent = iconFor(sub, comp);
    el.querySelector('strong').textContent = label;
    el.querySelector('small').textContent = sub;
    stage.appendChild(el);
    const item = { id, el, comp, label, sub, kind, x, y };
    items.set(id, item);
    place(item);
    refreshEmpty();
    return item;
  };


  const motionOK = () => fxEnabled();
  const effect = (cls, x, y, size) => {
    const node = document.createElement('div');
    node.className = cls;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    if (size) { node.style.width = `${size}px`; node.style.height = `${size}px`; }
    stage.appendChild(node);
    return node;
  };

  // Silinen ya da birleşen parça: hedefe (kara delik ya da birleşme noktası) çekilip küçülür
  const ensureVisible = () => {
    const r = stage.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) stage.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  const vanish = (item, target) => {
    items.delete(item.id);
    refreshEmpty();
    if (!motionOK()) { item.el.remove(); return; }
    ensureVisible();
    const hole = target ? null : { x: trash.offsetLeft + trash.offsetWidth / 2, y: trash.offsetTop + trash.offsetHeight / 2 };
    const to = target ?? hole;
    const dx = to.x - (item.x + item.el.offsetWidth / 2);
    const dy = to.y - (item.y + item.el.offsetHeight / 2);
    if (hole) {
      const node = effect('chem-hole', to.x, to.y);
      node.animate([
        { transform: 'translate(-50%,-50%) scale(0)', opacity: 0 },
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.35 },
        { transform: 'translate(-50%,-50%) scale(1.2) rotate(200deg)', opacity: 0 },
      ], { duration: 1600, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => node.remove());
    }
    item.el.animate([
      { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
      { transform: `translate(${dx}px,${dy}px) scale(0.15) rotate(540deg)`, opacity: 0 },
    ], { duration: 1200, easing: 'cubic-bezier(0.5,0,0.9,0.4)', fill: 'forwards' }).finished.then(() => item.el.remove());
  };

  // Birleşme: patlama kıvılcımları, buhar bulutu, ardından ürün belirir
  const burst = (x, y) => {
    ensureVisible();
    const ring = effect('chem-ring', x, y);
    ring.animate([
      { transform: 'translate(-50%,-50%) scale(0.2)', opacity: 0.9 },
      { transform: 'translate(-50%,-50%) scale(3)', opacity: 0 },
    ], { duration: 900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => ring.remove());
    for (let i = 0; i < 16; i += 1) {
      const spark = effect('chem-spark', x, y);
      const angle = (i / 16) * Math.PI * 2;
      const dist = 90 + Math.random() * 60;
      spark.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(angle) * dist}px,${Math.sin(angle) * dist}px) scale(0.2)`, opacity: 0 },
      ], { duration: 1100, easing: 'ease-out', fill: 'forwards' }).finished.then(() => spark.remove());
    }
    const steam = effect('chem-steam', x, y);
    steam.animate([
      { transform: 'translate(-50%,-50%) scale(0.3)', opacity: 0.8 },
      { transform: 'translate(-50%,-90%) scale(1.8)', opacity: 0.5, offset: 0.5 },
      { transform: 'translate(-50%,-150%) scale(2.6)', opacity: 0 },
    ], { duration: 1800, easing: 'ease-out', fill: 'forwards' }).finished.then(() => steam.remove());
  };

  const renderKnown = () => {
    if (!found.size) return;
    known.innerHTML = [...found.values()].map(_p => `<li><i class="chem-ico" aria-hidden="true"></i><b></b><span></span><small class="muted"></small></li>`).join('');
    [...found.values()].forEach((p, i) => {
      const li = known.children[i];
      li.querySelector('i').textContent = iconFor(p.name, null);
      li.querySelector('b').textContent = p.formula;
      li.querySelector('span').textContent = p.name;
      let mmText = '';
      try { mmText = `${turkishNum(molarMass(p.formula))} g/mol`; } catch { mmText = ''; }
      li.querySelector('small').textContent = mmText;
    });
  };

  // Klavye: tablodaki bir elemente Enter/Boşluk ile (fare olayı olmadan) çalışma alanına eklenir
  table.addEventListener('click', event => {
    if (event.detail !== 0) return;
    const cell = event.target.closest('.el-cell');
    if (!cell) return;
    const rect = stage.getBoundingClientRect();
    const symbol = cell.dataset.el;
    const name = ELEMENTS.find(e => e[0] === symbol)[1];
    updateInspector(symbol);
    addItem(atomComp(symbol), symbol, name, 'atom', rect.width / 2 - 40, rect.height / 2 - 30);
    setHint(`${name} eklendi. Parçayı seçip ok tuşlarıyla taşıyın, Enter ile birleştirin.`);
  });

  // Klavye: seçili parça ok tuşlarıyla taşınır, Delete ile silinir, Enter ile birleşme denenir
  stage.addEventListener('keydown', event => {
    const el = event.target.closest('.chem-item');
    if (!el) return;
    const item = items.get(Number(el.dataset.id));
    if (!item) return;
    const step = event.shiftKey ? 30 : 10;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (moves[event.key]) {
      event.preventDefault();
      item.x = Math.max(0, item.x + moves[event.key][0]);
      item.y = Math.max(0, item.y + moves[event.key][1]);
      place(item);
    } else if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      setHint(`${item.label} alandan kaldırıldı.`);
      vanish(item);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      reactAround(item);
    }
  });

  // Element seçimi: çalışma alanının ortasına ya da sürüklenerek bırakılan yere eklenir
  table.addEventListener('pointerdown', event => {
    const cell = event.target.closest('.el-cell');
    if (!cell) return;
    event.preventDefault();
    const rect = stage.getBoundingClientRect();
    const x = Math.max(8, Math.min(rect.width - 90, rect.width / 2 - 40 + (Math.random() * 60 - 30)));
    const y = Math.max(8, Math.min(rect.height - 90, rect.height / 2 - 30 + (Math.random() * 60 - 30)));
    const symbol = cell.dataset.el;
    const name = ELEMENTS.find(e => e[0] === symbol)[1];
    updateInspector(symbol);
    const item = addItem(atomComp(symbol), symbol, name, 'atom', x, y);
    setHint(`${name} eklendi. Başka bir parçayla birleştirmeyi deneyin.`);
    startDrag(item, event);
  });

  const startDrag = (item, event) => {
    const rect = stage.getBoundingClientRect();
    drag = { item, dx: event.clientX - rect.left - item.x, dy: event.clientY - rect.top - item.y, moved: false };
    item.el.setPointerCapture(event.pointerId);
    item.el.classList.add('dragging');
  };

  stage.addEventListener('pointerdown', event => {
    const el = event.target.closest('.chem-item');
    if (!el) return;
    const item = items.get(Number(el.dataset.id));
    if (item) startDrag(item, event);
  });

  stage.addEventListener('pointermove', event => {
    if (!drag) return;
    const rect = stage.getBoundingClientRect();
    drag.item.x = Math.max(0, Math.min(rect.width - 80, event.clientX - rect.left - drag.dx));
    drag.item.y = Math.max(0, Math.min(rect.height - 60, event.clientY - rect.top - drag.dy));
    drag.moved = true;
    place(drag.item);
  });

  const finishDrag = event => {
    if (!drag) return;
    const current = drag;
    drag = null;
    current.item.el.classList.remove('dragging');
    if (!current.moved) return;
    const tr = trash.getBoundingClientRect();
    if (event.clientX >= tr.left && event.clientX <= tr.right && event.clientY >= tr.top && event.clientY <= tr.bottom) {
      setHint(`${current.item.label} alandan kaldırıldı.`);
      vanish(current.item);
      return;
    }
    reactAround(current.item);
  };
  stage.addEventListener('pointerup', finishDrag);
  stage.addEventListener('pointercancel', () => { drag = null; });

  const NEAR = 90;

  // Anchor'a yakın parçaların kümesi (dolaylı komşular dahil)
  const clusterOf = anchor => {
    const all = [...items.values()];
    const cluster = [anchor];
    const seen = new Set([anchor.id]);
    for (let i = 0; i < cluster.length; i += 1) {
      for (const other of all) {
        if (!seen.has(other.id) && Math.hypot(other.x - cluster[i].x, other.y - cluster[i].y) < NEAR) {
          seen.add(other.id);
          cluster.push(other);
        }
      }
    }
    return cluster;
  };

  // Tepkimeyi uygular: kullanılan parçalar silinir, ürün ortalarına yerleşir
  // Parça koreografisi: birbirinden uzaklaşır, hızla çarpışır ve merkezde yok olur
  const choreograph = (part, cx, cy) => {
    const px = part.x + part.el.offsetWidth / 2;
    const py = part.y + part.el.offsetHeight / 2;
    const dx = px - cx;
    const dy = py - cy;
    const len = Math.hypot(dx, dy) || 1;
    const apartX = (dx / len) * 80;
    const apartY = (dy / len) * 80;
    const toX = cx - px;
    const toY = cy - py;
    part.el.animate([
      { transform: 'translate(0px,0px) scale(1)', opacity: 1, easing: 'ease-out' },
      { transform: `translate(${apartX}px,${apartY}px) scale(1.06)`, opacity: 1, offset: 0.45, easing: 'ease-in' },
      { transform: `translate(${toX}px,${toY}px) scale(0.55)`, opacity: 1, offset: 0.85, easing: 'ease-in' },
      { transform: `translate(${toX}px,${toY}px) scale(0.1)`, opacity: 0 },
    ], { duration: 1100, fill: 'forwards' }).finished.then(() => part.el.remove());
  };

  // Çarpışma anındaki parlak flaş
  const flash = (x, y) => {
    const node = effect('chem-flash', x, y);
    node.animate([
      { transform: 'scale(0.1)', opacity: 1 },
      { transform: 'scale(2.6)', opacity: 0 },
    ], { duration: 500, easing: 'ease-out', fill: 'forwards' }).finished.then(() => node.remove());
  };

  // Gri duman bulutları: yükselir, genişler ve dağılır
  const smoke = (x, y) => {
    for (let i = 0; i < 8; i += 1) {
      const size = 80 + Math.random() * 70;
      const puff = effect('chem-smoke', x + (Math.random() * 60 - 30), y + (Math.random() * 30 - 15), size);
      const rise = 90 + Math.random() * 80;
      const delay = Math.random() * 300;
      puff.animate([
        { transform: `translate(${-size / 2}px,${-size / 2}px) scale(0.2)`, opacity: 0 },
        { transform: `translate(${-size / 2}px,${-size / 2}px) scale(1)`, opacity: 0.95, offset: 0.3 },
        { transform: `translate(${-size / 2}px,${-size / 2 - rise}px) scale(2.2)`, opacity: 0 },
      ], { duration: 2600, delay, easing: 'ease-out', fill: 'both' }).finished.then(() => puff.remove());
    }
  };

  // Birleşme: parçalar koreografiyle çarpışır, ardından patlama, duman ve yeni madde
  const applyReaction = (parts, result) => {
    const centers = parts.map(p => ({ x: p.x + p.el.offsetWidth / 2, y: p.y + p.el.offsetHeight / 2 }));
    const cx = centers.reduce((sum, c) => sum + c.x, 0) / centers.length;
    const cy = centers.reduce((sum, c) => sum + c.y, 0) / centers.length;
    const fx = motionOK();
    parts.forEach(part => items.delete(part.id));
    refreshEmpty();
    if (fx) {
      ensureVisible();
      parts.forEach(part => choreograph(part, cx, cy));
      setTimeout(() => { flash(cx, cy); burst(cx, cy); smoke(cx, cy); }, 1100);
    } else {
      parts.forEach(part => part.el.remove());
    }
    const product = addItem(result.comp, result.product.formula, result.product.name, 'molecule', cx - 30, cy - 15);
    if (fx) {
      product.el.animate([
        { transform: 'scale(0.4)', opacity: 0, filter: 'blur(10px)' },
        { transform: 'scale(1.08)', opacity: 1, filter: 'blur(0px)', offset: 0.7 },
        { transform: 'scale(1)', opacity: 1, filter: 'blur(0px)' },
      ], { duration: 900, delay: 1900, easing: 'ease-out', fill: 'backwards' });
    }
    if (!found.has(result.product.formula)) found.set(result.product.formula, result.product);
    renderKnown();
    const prefix = result.product.count > 1 ? result.product.count : '';
    setHint(`Tepkime: ${prefix}${result.product.formula} · ${result.product.name}`);
  };

  const reactAround = anchor => {
    const cluster = clusterOf(anchor);
    if (cluster.length < 2) return;
    const result = bestReaction(cluster.map(p => p.comp));
    if (!result) {
      setHint('Bu parçalar birleşmedi. Başka bir kombinasyon deneyin.');
      return;
    }
    applyReaction(result.indices.map(i => cluster[i]), result);
  };

  const reactAll = () => {
    let reactions = 0;
    for (let round = 0; round < 80; round += 1) {
      const all = [...items.values()];
      const result = bestReaction(all.map(p => p.comp));
      if (!result) break;
      applyReaction(result.indices.map(i => all[i]), result);
      reactions += 1;
    }
    if (!reactions) setHint('Alanda birleşebilecek bir kombinasyon bulunamadı.');
    else setHint(`${reactions} tepkime tamamlandı.`);
  };

  // Formülden atomları çalışma alanına yerleştirir (ızgara biçiminde)
  const addFormula = text => {
    const comp = parseFormulaComp(text);
    const rect = stage.getBoundingClientRect();
    const cols = Math.max(4, Math.floor((rect.width - 20) / 72));
    let index = 0;
    for (const [symbol, count] of Object.entries(comp)) {
      const name = ELEMENTS.find(e => e[0] === symbol)[1];
      for (let i = 0; i < count; i += 1) {
        const x = 10 + (index % cols) * 72;
        const y = 10 + Math.floor(index / cols) * 60;
        addItem(atomComp(symbol), symbol, name, 'atom', x, y);
        index += 1;
      }
    }
    setHint(`${text} için ${index} atom eklendi. "Hepsini birleştir" ile tepkimeyi deneyin.`);
  };

  document.querySelector('[data-chem-clear]').addEventListener('click', () => {
    [...items.values()].forEach(item => vanish(item));
    setHint('Alan temizlendi.');
  });
  document.querySelector('[data-chem-all]').addEventListener('click', reactAll);
  const fxButton = document.querySelector('[data-action=fx-toggle]');
  const osReduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paintFx = () => {
    fxButton.textContent = fxEnabled() ? 'Efektler: açık' : 'Efektler: kapalı';
    fxButton.setAttribute('aria-pressed', String(fxEnabled()));
    fxButton.title = osReduce
      ? 'Bilgisayarınızda "hareketi azalt" açık. Bu düğme uygulama efektlerini ayrıca açıp kapatır.'
      : 'Uygulama efektleri: kara delik, patlama, tema geçişi ve sayfa animasyonları';
    setHint(osReduce && !localStorage.getItem('okulum-fx')
      ? 'Bilgisayarınızda hareket azaltma açık; efektler bu yüzden kapalı başladı. Açmak için Efektler düğmesine basın.'
      : hintEl(fxEnabled()));
  };
  paintFx();
  ACTIONS['fx-toggle'] = () => { setFx(!fxEnabled()); paintFx(); };
  document.querySelector('[data-chem-add]').addEventListener('submit', event => {
    event.preventDefault();
    const input = event.currentTarget.querySelector('[name=formula]');
    try {
      addFormula(input.value.trim());
      input.value = '';
    } catch (error) {
      setHint(error.message);
    }
  });
  document.querySelectorAll('[data-preset]').forEach(btn => btn.addEventListener('click', () => {
    try {
      addFormula(btn.dataset.preset);
    } catch (error) {
      setHint(error.message);
    }
  }));
  refreshEmpty();
}

// 3B UV-Vis Spektrum Grafiği (Durum sekmesi)
function drawChem3dSpectrum(spec) {
  const canvas = document.getElementById('chem3d-spec-canvas');
  const peakEl = document.getElementById('chem3d-spec-peak');
  if (peakEl) peakEl.textContent = spec?.peak || 'λ — nm';
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const dark = document.documentElement.dataset.theme === 'dark';
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = dark ? '#111a16' : '#f4f8f6';
  ctx.fillRect(0, 0, w, h);

  // Dalga boyu ekseni: 200 nm – 850 nm
  const L = 12, R = 10, T = 10, B = 20;
  const mapX = nm => L + ((nm - 200) / 650) * (w - L - R);
  const base = h - B;
  // Görünür bölge gökkuşağı şeridi (380 - 740 nm)
  const visBands = [
    [380, 440, 'rgba(139,92,246,0.14)'], [440, 490, 'rgba(59,130,246,0.14)'],
    [490, 560, 'rgba(34,197,94,0.14)'], [560, 600, 'rgba(234,179,8,0.14)'],
    [600, 650, 'rgba(249,115,22,0.14)'], [650, 740, 'rgba(239,68,68,0.14)'],
  ];
  for (const [a, b, fill] of visBands) {
    ctx.fillStyle = fill;
    ctx.fillRect(mapX(a), T, mapX(b) - mapX(a), base - T);
  }
  ctx.strokeStyle = dark ? '#2d4037' : '#d5e2dc';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(L, base); ctx.lineTo(w - R, base); ctx.stroke();

  ctx.fillStyle = dark ? '#8ba599' : '#587266';
  ctx.font = '10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const nm of [250, 400, 550, 700, 820]) {
    ctx.fillText(`${nm}`, mapX(nm), h - 5);
  }

  const peakNm = spec?.peakNm || 0;
  const absVal = spec?.absVal || 0;
  if (peakNm > 0 && absVal > 0) {
    const col = spec.color ? `#${(spec.color >>> 0).toString(16).padStart(6, '0')}` : '#1b6b50';
    const sigma = 42;
    ctx.beginPath();
    for (let nm = 200; nm <= 850; nm += 4) {
      const yNorm = Math.min(1, (absVal / 1.8) * Math.exp(-((nm - peakNm) ** 2) / (2 * sigma * sigma)) + 0.04);
      const x = mapX(nm);
      const y = base - yNorm * (base - T - 4);
      if (nm === 200) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    const px = mapX(peakNm);
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = col;
    ctx.beginPath(); ctx.moveTo(px, T); ctx.lineTo(px, base); ctx.stroke();
    ctx.setLineDash([]);
  } else {
    ctx.fillStyle = dark ? '#7e968b' : '#6c8277';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Tüpü spektrofotometrede tarayın', w / 2, (T + base) / 2);
  }
}

// Ortak grafik çerçevesi: ızgara, eksen etiketleri ve gradyan dolgu.
const fmtTick = v => (Math.abs(v) >= 10 ? Math.round(v).toString() : Number(v).toFixed(Math.abs(v) < 1 && v !== 0 ? 2 : 1).replace(/\.0$/, ''));
function plotFrame(ctx, w, h, o) {
  const L = 52, R = 18, T = 16, B = 40;
  const X = v => L + ((v - o.xMin) / (o.xMax - o.xMin || 1)) * (w - L - R);
  const Y = v => h - B - ((v - o.yMin) / (o.yMax - o.yMin || 1)) * (h - T - B);
  const dark = document.documentElement.dataset.theme === 'dark';
  ctx.fillStyle = dark ? '#141d19' : '#fbfdfc';
  ctx.fillRect(0, 0, w, h);
  ctx.font = '11px system-ui, sans-serif';
  ctx.lineWidth = 1;
  for (let i = 0; i <= o.yTicks; i += 1) {
    const v = o.yMin + ((o.yMax - o.yMin) * i) / o.yTicks;
    const y = Y(v);
    ctx.strokeStyle = dark ? '#24352d' : '#e3ece7';
    ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(w - R, y); ctx.stroke();
    ctx.fillStyle = dark ? '#9ab2a6' : '#6b7f76';
    ctx.textAlign = 'right';
    ctx.fillText(fmtTick(v), L - 6, y + 4);
  }
  for (let i = 0; i <= o.xTicks; i += 1) {
    const v = o.xMin + ((o.xMax - o.xMin) * i) / o.xTicks;
    const x = X(v);
    ctx.strokeStyle = dark ? '#1e2c26' : '#eef4f1';
    ctx.beginPath(); ctx.moveTo(x, T); ctx.lineTo(x, h - B); ctx.stroke();
    ctx.fillStyle = dark ? '#9ab2a6' : '#6b7f76';
    ctx.textAlign = 'center';
    ctx.fillText(fmtTick(v), x, h - B + 15);
  }
  ctx.strokeStyle = dark ? '#4d665b' : '#7d958b';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(L, T); ctx.lineTo(L, h - B); ctx.lineTo(w - R, h - B);
  ctx.stroke();
  ctx.fillStyle = dark ? '#b8cec3' : '#4f6a60';
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(o.xLabel, (L + w - R) / 2, h - 6);
  ctx.save();
  ctx.translate(14, (T + h - B) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText(o.yLabel, 0, 0);
  ctx.restore();
  return { X, Y, L, R, T, B };
}

// Eğriyi çizer; altını yumuşak bir gradyanla doldurur.
function plotCurve(ctx, pts, X, Y, bottom, color) {
  if (!pts.length) return;
  const grad = ctx.createLinearGradient(0, T_OF(Y, pts), 0, bottom);
  grad.addColorStop(0, `${color}33`);
  grad.addColorStop(1, `${color}00`);
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(X(p.x), Y(p.y)) : ctx.lineTo(X(p.x), Y(p.y))));
  ctx.lineTo(X(pts[pts.length - 1].x), bottom);
  ctx.lineTo(X(pts[0].x), bottom);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(X(p.x), Y(p.y)) : ctx.lineTo(X(p.x), Y(p.y))));
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
const T_OF = (Y, pts) => Math.min(...pts.map(p => Y(p.y)));

function plotDot(ctx, x, y, color) {
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
}

// Eğik atış yörüngesi
function drawPhysics(canvas, path, result, ball = null) {
  if (!canvas?.isConnected) return;
  const { ctx, w, h } = fitCanvas(canvas);
  const maxX = Math.max(result.range, 1) * 1.1;
  const maxY = Math.max(result.height, 1) * 1.3;
  const f = plotFrame(ctx, w, h, { xMin: 0, xMax: maxX, yMin: 0, yMax: maxY, xTicks: 5, yTicks: 4, xLabel: 'x (m)', yLabel: 'y (m)' });
  const pts = path.map(p => ({ x: p.x, y: p.y }));
  plotCurve(ctx, pts, f.X, f.Y, h - f.B, '#1b6b50');
  if (ball !== null && path[ball]) plotDot(ctx, f.X(path[ball].x), f.Y(path[ball].y), '#e8762b');
}

// Yay-kütle konum-zaman grafiği
function drawSeries(canvas, pts, dot = null) {
  if (!canvas?.isConnected) return;
  const { ctx, w, h } = fitCanvas(canvas);
  const tMax = pts[pts.length - 1].t || 1;
  const yMax = Math.max(...pts.map(p => Math.abs(p.x)), 0.01) * 1.2;
  const f = plotFrame(ctx, w, h, { xMin: 0, xMax: tMax, yMin: -yMax, yMax, xTicks: 6, yTicks: 4, xLabel: 't (s)', yLabel: 'x (m)' });
  const curve = pts.map(p => ({ x: p.t, y: p.x }));
  plotCurve(ctx, curve, f.X, f.Y, f.Y(0), '#1b6b50');
  if (dot !== null && pts[dot]) plotDot(ctx, f.X(pts[dot].t), f.Y(pts[dot].x), '#e8762b');
}

// Titrasyon: eklenen baza karşı pH
function drawTitration(canvas, series, veq, current, indType = 'fenolftalein') {
  if (!canvas?.isConnected) return;
  const { ctx, w, h } = fitCanvas(canvas);
  const maxV = Math.max(10, Math.ceil(Math.max(veq * 2, 10)));
  const f = plotFrame(ctx, w, h, { xMin: 0, xMax: maxV, yMin: 0, yMax: 14, xTicks: 5, yTicks: 7, xLabel: 'Eklenen baz (mL)', yLabel: 'pH' });
  const zones = { fenolftalein: [8.2, 10.0, 'rgba(219,39,119,0.10)'], metil_oranj: [3.1, 4.4, 'rgba(251,140,0,0.12)'], bromtimol: [6.0, 7.6, 'rgba(34,197,94,0.10)'], evrensel: [6.2, 7.8, 'rgba(34,197,94,0.10)'] };
  const [pLow, pHigh, pBg] = zones[indType] || zones.fenolftalein;
  ctx.fillStyle = pBg;
  ctx.fillRect(f.L, f.Y(pHigh), w - f.L - f.R, f.Y(pLow) - f.Y(pHigh));
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = '#e8590c';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(f.X(veq), f.T); ctx.lineTo(f.X(veq), h - f.B); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = '#e8590c';
  ctx.textAlign = 'left';
  ctx.fillText(`Eşdeğerlik ${veq.toFixed(1)} mL`, f.X(veq) + 6, f.T + 12);
  plotCurve(ctx, series.map(p => ({ x: p.v, y: p.pH })), f.X, f.Y, h - f.B, '#1b6b50');
  plotDot(ctx, f.X(current.v), f.Y(current.pH), '#e5484d');
}

function fitCanvas(canvas) {
  if (!canvas) return null;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(200, rect.width);
  const h = Math.max(160, rect.height);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}


// Zamana bağlı konum grafiği; isteğe bağlı olarak hareketli bir nokta çizer.


function setupLabs() {
  const fizikBox = document.querySelector('[data-lab=fizik]');
  const kimyaBox = document.querySelector('[data-lab=kimya]');

  let physRaf = 0;
  let physShot = null;
  const updatePhysics = () => {
    cancelAnimationFrame(physRaf);
    const v = Number(fizikBox.querySelector('[data-in=v]').value);
    const theta = Number(fizikBox.querySelector('[data-in=theta]').value);
    const g = Number(fizikBox.querySelector('[data-in=g]').value);
    fizikBox.querySelector('[data-out=v]').textContent = v;
    fizikBox.querySelector('[data-out=theta]').textContent = theta;
    const result = projectile(v, theta, g);
    fizikBox.querySelector('[data-res=range]').textContent = result.range.toFixed(2);
    fizikBox.querySelector('[data-res=height]').textContent = result.height.toFixed(2);
    fizikBox.querySelector('[data-res=time]').textContent = result.time.toFixed(2);
    physShot = { path: trajectory(v, theta, g, 120), result };
    drawPhysics(document.querySelector('[data-canvas=fizik]'), physShot.path, result);
  };
  const playPhysics = () => {
    if (!physShot) return;
    const canvas = document.querySelector('[data-canvas=fizik]');
    const { path, result } = physShot;
    const start = performance.now();
    const frame = now => {
      if (!canvas?.isConnected) return;
      const t = Math.min(1, (now - start) / 2500);
      drawPhysics(canvas, path, result, Math.round(t * (path.length - 1)));
      if (t < 1) physRaf = requestAnimationFrame(frame);
    };
    cancelAnimationFrame(physRaf);
    physRaf = requestAnimationFrame(frame);
  };

  const updateChem = () => {
    const ca = Number(kimyaBox.querySelector('[data-in=ca]').value);
    const va = Number(kimyaBox.querySelector('[data-in=va]').value);
    const cb = Number(kimyaBox.querySelector('[data-in=cb]').value);
    const vb = Number(kimyaBox.querySelector('[data-in=vb]').value);
    const ind = kimyaBox.querySelector('[data-in=ind]')?.value || 'fenolftalein';
    kimyaBox.querySelector('[data-out=va]').textContent = va;
    kimyaBox.querySelector('[data-out=vb]').textContent = vb;
    const veq = equivalenceVolume(ca, va, cb);
    const pH = titrationPH(ca, va, cb, vb);
    const acidMoles = ca * va;
    const baseMoles = cb * vb;
    const state = Math.abs(acidMoles - baseMoles) < 1e-9 ? 'Eşdeğerlik noktası'
      : acidMoles > baseMoles ? 'Asit fazlası' : 'Baz fazlası';
    kimyaBox.querySelector('[data-res=ph]').textContent = pH.toFixed(2);
    kimyaBox.querySelector('[data-res=veq]').textContent = veq.toFixed(1);
    kimyaBox.querySelector('[data-res=state]').textContent = state;
    const indState = indicatorColor(pH, ind);
    const swatch = kimyaBox.querySelector('[data-res=swatch]');
    const indLbl = kimyaBox.querySelector('[data-res=indlabel]');
    const indRng = kimyaBox.querySelector('[data-res=indrange]');
    if (swatch) swatch.style.setProperty('--liq-color', indState.color);
    if (indLbl) indLbl.textContent = indState.label;
    if (indRng) indRng.textContent = `Geçiş: ${indState.range}`;
    const maxV = Math.max(10, veq * 2);
    drawTitration(document.querySelector('[data-canvas=kimya]'), titrationSeries(ca, va, cb, maxV, 0.5), veq, { v: vb, pH }, ind);
  };
  if (kimyaBox) {
    const vbIn = kimyaBox.querySelector('[data-in=vb]');
    kimyaBox.querySelectorAll('[data-vb-step]').forEach(btn => btn.addEventListener('click', () => {
      if (!vbIn) return;
      vbIn.value = String(Math.min(Number(vbIn.max || 60), Number(vbIn.value) + Number(btn.dataset.vbStep)));
      updateChem();
    }));
    kimyaBox.querySelector('[data-vb-eq]')?.addEventListener('click', () => {
      const ca = Number(kimyaBox.querySelector('[data-in=ca]').value);
      const va = Number(kimyaBox.querySelector('[data-in=va]').value);
      const cb = Number(kimyaBox.querySelector('[data-in=cb]').value);
      if (vbIn) vbIn.value = String(Math.min(Number(vbIn.max || 60), equivalenceVolume(ca, va, cb)));
      updateChem();
    });
    kimyaBox.querySelector('[data-vb-reset]')?.addEventListener('click', () => {
      if (vbIn) vbIn.value = '0';
      updateChem();
    });
  }

  if (fizikBox) {
    fizikBox.addEventListener('input', updatePhysics);
    fizikBox.addEventListener('change', updatePhysics);
    fizikBox.querySelector('[data-play]')?.addEventListener('click', playPhysics);
    updatePhysics();
  }
  const springBox = document.querySelector('[data-lab=yay]');
  let updateSpring = null;
  if (springBox) {
    let springRaf = 0;
    const springCanvas = () => document.querySelector('[data-canvas=yay]');
    const readSpring = () => ({
      m: Number(springBox.querySelector('[data-in=m]').value),
      k: Number(springBox.querySelector('[data-in=k]').value),
      a: Number(springBox.querySelector('[data-in=a]').value),
    });
    updateSpring = () => {
      if (!springBox.isConnected) return;
      cancelAnimationFrame(springRaf);
      const { m, k, a } = readSpring();
      springBox.querySelector('[data-out=m]').textContent = m;
      springBox.querySelector('[data-out=k]').textContent = k;
      springBox.querySelector('[data-out=a]').textContent = a.toFixed(2);
      const r = springOscillator(m, k, a);
      springBox.querySelector('[data-res=period]').textContent = r.period.toFixed(2);
      springBox.querySelector('[data-res=freq]').textContent = r.frequency.toFixed(2);
      springBox.querySelector('[data-res=vmax]').textContent = r.maxSpeed.toFixed(2);
      springBox.querySelector('[data-res=energy]').textContent = r.maxEnergy.toFixed(3);
      drawSeries(springCanvas(), springSeries(m, k, a, 240));
    };
    const playSpring = () => {
      const { m, k, a } = readSpring();
      const pts = springSeries(m, k, a, 240);
      const canvas = springCanvas();
      const start = performance.now();
      const frame = now => {
        if (!canvas?.isConnected) return;
        const t = Math.min(1, (now - start) / 3000);
        drawSeries(canvas, pts, Math.round(t * (pts.length - 1)));
        if (t < 1) springRaf = requestAnimationFrame(frame);
      };
      cancelAnimationFrame(springRaf);
      springRaf = requestAnimationFrame(frame);
    };
    springBox.addEventListener('input', updateSpring);
    springBox.addEventListener('change', updateSpring);
    springBox.querySelector('[data-play]')?.addEventListener('click', playSpring);
    updateSpring();
  }
  if (kimyaBox) {
    kimyaBox.addEventListener('input', updateChem);
    kimyaBox.addEventListener('change', updateChem);
    updateChem();
  }
  const redrawActive = () => {
    if (fizikBox?.isConnected && document.querySelector('[data-canvas=fizik]')) updatePhysics();
    if (kimyaBox?.isConnected && document.querySelector('[data-canvas=kimya]')) updateChem();
    if (springBox?.isConnected && updateSpring && document.querySelector('[data-canvas=yay]')) updateSpring();
  };
  let themeObs = null;
  const onResize = () => {
    if (!fizikBox?.isConnected && !kimyaBox?.isConnected && !springBox?.isConnected) {
      window.removeEventListener('resize', onResize);
      themeObs?.disconnect();
      return;
    }
    redrawActive();
  };
  window.addEventListener('resize', onResize);
  if (typeof MutationObserver !== 'undefined') {
    themeObs = new MutationObserver(() => {
      if (!fizikBox?.isConnected && !kimyaBox?.isConnected && !springBox?.isConnected) {
        themeObs.disconnect();
        window.removeEventListener('resize', onResize);
        return;
      }
      redrawActive();
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
}

// ---------- GeoGebra (v32): kendi grafik aracımız, sınıf çalışmaları ----------
let ggbCurrent = null;

// ---------- Matematik: hesap panosu ----------
const MATH_CALCS = [
  { key: 'ikinci', title: 'İkinci derece denklem · ax² + bx + c = 0', fields: [
    { name: 'a', label: 'a', type: 'number', value: 1, min: -1e9 },
    { name: 'b', label: 'b', type: 'number', value: -3, min: -1e9 },
    { name: 'c', label: 'c', type: 'number', value: 2, min: -1e9 },
  ], compute: v => {
    const r = quadraticRoots(v.a, v.b, v.c);
    if (r.realPart !== undefined) return [['Tür', r.type], ['Kökler', `${r.realPart} ± ${r.imagPart}i`], ['Diskriminant', r.discriminant]];
    return [['Tür', r.type], ['x₁', r.x1], ['x₂', r.x2], ['Diskriminant', r.discriminant]];
  } },
  { key: 'sistem', title: 'İki bilinmeyenli denklem sistemi', fields: [
    { name: 'a1', label: 'a₁', type: 'number', value: 1, min: -1e9 },
    { name: 'b1', label: 'b₁', type: 'number', value: 1, min: -1e9 },
    { name: 'c1', label: 'c₁', type: 'number', value: 3, min: -1e9 },
    { name: 'a2', label: 'a₂', type: 'number', value: 1, min: -1e9 },
    { name: 'b2', label: 'b₂', type: 'number', value: -1, min: -1e9 },
    { name: 'c2', label: 'c₂', type: 'number', value: 1, min: -1e9 },
  ], compute: v => {
    const s = solveLinearSystem(v.a1, v.b1, v.c1, v.a2, v.b2, v.c2);
    return [['x', s.x], ['y', s.y], ['Determinant', s.determinant]];
  } },
  { key: 'ucgen', title: 'Üçgen · üç kenardan', fields: [
    { name: 'a', label: 'a kenarı', unit: 'cm', type: 'number', value: 3, min: 0 },
    { name: 'b', label: 'b kenarı', unit: 'cm', type: 'number', value: 4, min: 0 },
    { name: 'c', label: 'c kenarı', unit: 'cm', type: 'number', value: 5, min: 0 },
  ], compute: v => {
    const t = triangleFromSides(v.a, v.b, v.c);
    return [['Tür', t.type], ['Çevre', `${t.perimeter} cm`], ['Alan', `${t.area} cm²`], ['Açılar', t.angles.map(a => `${a}°`).join(' · ')]];
  } },
  { key: 'istatistik', title: 'İstatistik · sayı listesi', fields: [
    { name: 'liste', label: 'Sayılar (virgülle)', type: 'text', value: '2, 4, 4, 4, 5, 5, 7, 9' },
  ], compute: v => {
    const d = describeNumbers(v.liste.split(',').map(x => x.trim().replace(',', '.')).filter(Boolean));
    return [['Adet', d.count], ['Ortalama', d.mean], ['Medyan', d.median], ['En küçük / büyük', `${d.min} / ${d.max}`], ['Açıklık', d.range], ['Standart sapma', d.stdDev]];
  } },
  { key: 'yuzde', title: 'Yüzde değişim', fields: [
    { name: 'eski', label: 'Eski değer', type: 'number', value: 80, min: -1e9 },
    { name: 'yeni', label: 'Yeni değer', type: 'number', value: 60, min: -1e9 },
  ], compute: v => [['Değişim', `%${percentChange(v.eski, v.yeni)}`]] },
  { key: 'faiz', title: 'Bileşik faiz · A = P(1 + r)ⁿ', fields: [
    { name: 'p', label: 'Anapara', unit: 'TL', type: 'number', value: 1000, min: 0 },
    { name: 'r', label: 'Yıllık oran', unit: '%', type: 'number', value: 10, min: -100 },
    { name: 'n', label: 'Süre', unit: 'yıl', type: 'number', value: 2, min: 0, step: 1 },
  ], compute: v => {
    const g = compoundGrowth(v.p, v.r, v.n);
    return [['Son tutar', `${g.amount} TL`], ['Kazanılan faiz', `${g.interest} TL`]];
  } },
  { key: 'sayi', title: 'Asal çarpan · EBOB · EKOK', fields: [
    { name: 'a', label: 'a', type: 'number', value: 12, min: 1, step: 1 },
    { name: 'b', label: 'b', type: 'number', value: 18, min: 1, step: 1 },
  ], compute: v => {
    const f = primeFactors(v.a);
    const g = gcdLcm(v.a, v.b);
    return [['a = asal çarpanlar', f.join(' × ')], ['EBOB(a, b)', g.gcd], ['EKOK(a, b)', g.lcm]];
  } },
  { key: 'kombin', title: 'Permütasyon ve kombinasyon', fields: [
    { name: 'n', label: 'n (toplam)', type: 'number', value: 5, min: 0, step: 1 },
    { name: 'r', label: 'r (seçilen)', type: 'number', value: 2, min: 0, step: 1 },
  ], compute: v => {
    const c = combinatorics(v.n, v.r);
    return [['nPr (sıralı)', c.permutations], ['nCr (sırasız)', c.combinations]];
  } },
];

// ---------- Matematik: polinom çizici (gerçek kökler işaretli) ----------
function labPolyHtml() {
  const f = (name, label, v) => `<label class="field"><span>${label}</span><input type="number" step="any" data-poly="${name}" value="${v}"></label>`;
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="polinom">
      <p class="muted lab-formula">y = a·x³ + b·x² + c·x + d</p>
      ${f('a', 'a (x³)', 1)}${f('b', 'b (x²)', 0)}${f('c', 'c (x)', -4)}${f('d', 'd (sabit)', 0)}
      <label class="field"><span>Aralık: <b data-out="range">±6</b></span><input type="range" min="2" max="20" step="1" value="6" data-poly="range"></label>
      <ul class="lab-results"><li>Gerçek kökler: <b data-res="roots">–</b></li><li>Denklem: <b data-res="eq">–</b></li></ul>
    </div>
    <canvas class="lab-canvas" data-canvas="polinom" aria-label="Polinom grafiği"></canvas>
  </div>`;
}

function setupPolyPlot() {
  const box = document.querySelector('[data-lab=polinom]');
  if (!box) return;
  const update = () => {
    const get = n => Number(box.querySelector(`[data-poly=${n}]`).value) || 0;
    const [a, b, c, d] = [get('a'), get('b'), get('c'), get('d')];
    const R = get('range') || 6;
    box.querySelector('[data-out=range]').textContent = `±${R}`;
    // Katsayıları baştaki sıfırları atarak kullan
    const coeffs = [a, b, c, d].reduce((acc, v, i) => (acc.length || v !== 0 || i === 3 ? [...acc, v] : acc), []);
    const roots = polynomialRoots(coeffs.length ? coeffs : [0], -R, R);
    box.querySelector('[data-res=roots]').textContent = roots.length ? roots.join(', ') : 'yok (bu aralıkta)';
    box.querySelector('[data-res=eq]').textContent = `${a}x³ + ${b}x² + ${c}x + ${d}`.replace(/\+ -/g, '− ');
    const canvas = document.querySelector('[data-canvas=polinom]');
    const { ctx, w, h } = fitCanvas(canvas);
    const pts = [];
    for (let i = 0; i <= 200; i += 1) {
      const x = -R + (2 * R * i) / 200;
      pts.push({ x, y: evaluatePolynomial([a, b, c, d], x) });
    }
    const yMax = Math.max(1, ...pts.map(p => Math.abs(p.y))) * 1.1;
    const f = plotFrame(ctx, w, h, { xMin: -R, xMax: R, yMin: -yMax, yMax, xTicks: 6, yTicks: 6, xLabel: 'x', yLabel: 'y' });
    ctx.strokeStyle = '#8fa39a';
    ctx.beginPath(); ctx.moveTo(f.L, f.Y(0)); ctx.lineTo(w - f.R, f.Y(0)); ctx.stroke();
    plotCurve(ctx, pts.map(p => ({ x: p.x, y: p.y })), f.X, f.Y, f.Y(0), '#1b6b50');
    roots.forEach(r => plotDot(ctx, f.X(r), f.Y(0), '#e8762b'));
  };
  box.addEventListener('input', update);
  box.addEventListener('change', update);
  update();
}

// ---------- Biyoloji: etkileşimli mikroskop ----------
function labMicroscopeHtml() {
  return `<div class="lab-grid">
    <div class="lab-controls" data-lab="mikroskop">
      <label class="field"><span>Objektif büyütmesi</span>
        <select data-micro="objective"><option value="4">4×</option><option value="10" selected>10×</option><option value="40">40×</option><option value="100">100×</option></select>
      </label>
      <ul class="lab-results">
        <li>Toplam büyütme: <b data-res="total">–</b></li>
        <li>Görüş alanı: <b data-res="field">–</b> µm</li>
      </ul>
      <p class="muted lab-hint-note">Yüksek büyütmede hücre çekirdeği daha belirgin görünür. Okuler sabit 10× alınmıştır.</p>
    </div>
    <canvas class="lab-canvas" data-canvas="mikroskop" aria-label="Mikroskop görüntüsü: hücreler"></canvas>
  </div>`;
}

function setupMicroscope() {
  const box = document.querySelector('[data-lab=mikroskop]');
  if (!box) return;
  const update = () => {
    const objective = Number(box.querySelector('[data-micro=objective]').value);
    const { total, fieldUm, cells } = microscopeField({ objective, seed: 11 });
    box.querySelector('[data-res=total]').textContent = `${total}×`;
    box.querySelector('[data-res=field]').textContent = String(fieldUm);
    const canvas = document.querySelector('[data-canvas=mikroskop]');
    const { ctx, w, h } = fitCanvas(canvas);
    // Açık pembe-mor arka plan (mikroskop lamı)
    const bg = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.max(w, h) / 1.2);
    bg.addColorStop(0, '#fbf3fb');
    bg.addColorStop(1, '#eadcea');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    const scale = objective / 40;
    cells.forEach(c => {
      const cx = c.x * w;
      const cy = c.y * h;
      const rad = c.r * Math.min(w, h) * scale;
      ctx.fillStyle = `rgba(${200 + Math.round(c.tone * 40)}, ${150 + Math.round(c.tone * 60)}, ${200}, 0.55)`;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(120,60,120,0.5)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      if (c.nucleus) {
        ctx.fillStyle = 'rgba(90,40,120,0.75)';
        ctx.beginPath(); ctx.arc(cx + rad * 0.15, cy - rad * 0.1, rad * 0.38, 0, Math.PI * 2); ctx.fill();
      }
    });
  };
  box.addEventListener('input', update);
  box.addEventListener('change', update);
  update();
}

function pageTopography() {
  return {
    html: `${head('Türkiye Topoğrafya', 'Türkiye’nin yükselti, izohips, kabartma ve kesit profili haritasını keşfedin.')}
      ${panel('Etkileşimli harita', '2D ve 3D topoğrafya araçları', '<iframe class="topography-frame" src="/topography/" title="Türkiye topoğrafya haritası" loading="lazy"></iframe>')}`,
  };
}

async function pageGeogebra() {
  const { materials } = await api('/geogebra/materials');
  const staff = state.me.role === 'teacher' || state.me.role === 'principal';
  const saveButton = staff ? `<button class="btn primary" type="button" data-action="ggb-save">${icon('plus')}<span>Sınıfa kaydet</span></button>` : '';
  const del = m => (m.canDelete ? `<button class="icon-btn sm" type="button" data-action="ggb-del" data-id="${esc(m.id)}" aria-label="Materyali sil">${icon('trash')}</button>` : '');
  const list = materials.map(m => (m.kind === 'worksheet'
    ? `<li class="list-row"><div class="list-main"><strong>${esc(m.title)}</strong><small class="muted">${esc(m.className)} · çalışma · ${(m.content?.lines || []).length} satır</small></div>
        <div class="row-actions"><button class="btn ghost sm" type="button" data-action="ggb-load" data-content="${esc(JSON.stringify(m.content || { lines: [] }))}">Çalışmayı aç</button>${del(m)}</div></li>`
    : `<li class="list-row"><div class="list-main"><strong>${esc(m.title)}</strong><small class="muted">${esc(m.className)} · bağlantı</small></div>
        <div class="row-actions"><a class="btn ghost sm" href="${esc(m.url)}" target="_blank" rel="noopener">Materyali aç</a>${del(m)}</div></li>`)).join('');
  return {
    html: `${head('Matematik Laboratuvarı', 'Fonksiyon, nokta, doğru ve çember çizin; sınıf çalışmalarını kaydedin. Öğrenciler çalışmayı açıp kendi denemelerini yapabilir.', saveButton)}
      ${panel('Grafik', '', '<div class="pad"><div id="graphHost" class="gx-host"></div></div>')}
      ${panel('Hesap panosu', 'Denklem, sistem, üçgen, istatistik, yüzde, faiz ve sayı kuramı hesaplarını adım adım yapın.', labCalcGrid(MATH_CALCS, 'matematik'))}
      ${panel('Adım adım çözüm', 'İkinci dereceden bir denklemin çözümünü adım adım, Türkçe açıklamalarla görün.', labStepsHtml())}
      ${panel('Polinom çizici', 'Üçüncü dereceye kadar bir polinomun grafiğini çizin; gerçek kökler grafikte işaretlenir.', labPolyHtml())}
      ${panel('Sınıf çalışmaları', `${materials.length} kayıt`, materials.length
        ? `<ul class="list">${list}</ul>`
        : empty('Çalışma yok', 'Öğretmeniniz çalışma kaydettiğinde burada görünür.'))}`,
    after: () => {
      const host = document.querySelector('#graphHost');
      if (host) ggbCurrent = mountGraph(host, { lines: [] }, {});
      mountCalcs(document.querySelector('[data-calcgrid=matematik]'), MATH_CALCS);
      setupPolyPlot();
      setupQuadraticSteps();
    },
  };
}

ACTIONS['ggb-load'] = el => {
  if (!ggbCurrent) return;
  const content = JSON.parse(el.dataset.content || '{"lines":[]}');
  ggbCurrent.setLines(content.lines || []);
  toast('Çalışma yüklendi');
  document.querySelector('#graphHost')?.scrollIntoView({ behavior: 'smooth' });
};

ACTIONS['ggb-save'] = () => {
  const lines = ggbCurrent ? ggbCurrent.getLines().filter(Boolean) : [];
  if (!lines.length) {
    toast('Kaydetmek için en az bir satır yazın', 'error');
    return;
  }
  const classes = state.me.role === 'teacher' ? teacherClasses() : state.classes;
  openModal('Çalışmayı sınıfa kaydet', `<form class="stack" data-form="ggb-save">
    <label class="field"><span>Sınıf</span><select name="classId">${classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
    <label class="field"><span>Çalışma adı</span><input name="title" required minlength="2" maxlength="120" placeholder="Örn. Parabol ve kökler"></label>
    <p class="muted small">${lines.length} satır kaydedilecek. Öğrenciler çalışmayı açıp kendi denemelerini yapabilir.</p>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Kaydet</button></div>
  </form>`);
};

FORMS['ggb-save'] = async form => {
  const lines = ggbCurrent ? ggbCurrent.getLines().filter(Boolean) : [];
  await api('/geogebra/worksheets', { method: 'POST', body: { classId: val(form, 'classId'), title: val(form, 'title').trim(), lines } });
  closeModal();
  toast('Çalışma sınıfa kaydedildi');
  refresh();
};

ACTIONS['ggb-add'] = () => {
  const classes = state.me.role === 'teacher' ? teacherClasses() : state.classes;
  openModal('Harici materyal ekle', `<form class="stack" data-form="ggb-add">
    <label class="field"><span>Sınıf</span><select name="classId">${classes.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join('')}</select></label>
    <label class="field"><span>Başlık</span><input name="title" required minlength="2" maxlength="120" placeholder="Örn. Üçgenin alanı"></label>
    <label class="field"><span>Materyal bağlantısı</span><input name="url" type="url" required maxlength="500" placeholder="https://www.geogebra.org/m/..."></label>
    <p class="muted small">Yalnızca izinli etkileşimli materyal bağlantıları kabul edilir. Materyali oluşturup paylaşım bağlantısını buraya yapıştırın.</p>
    <p class="form-error" data-error role="alert"></p>
    <div class="form-actions"><button class="btn ghost" type="button" data-action="close-modal">Vazgeç</button><button class="btn primary" type="submit">Ekle</button></div>
  </form>`);
};

FORMS['ggb-add'] = async form => {
  await api('/geogebra/materials', { method: 'POST', body: { classId: val(form, 'classId'), title: val(form, 'title').trim(), url: val(form, 'url').trim() } });
  closeModal();
  toast('Materyal eklendi');
  refresh();
};

ACTIONS['ggb-del'] = async el => {
  const yes = await confirmDialog('Materyali sil', 'Bu materyal sınıftan kaldırılacak.');
  if (!yes) return;
  await api(`/geogebra/materials/${el.dataset.id}`, { method: 'DELETE' });
  toast('Materyal silindi');
  refresh();
};

// ---------- Laboratuvarlar ana dizini ----------
const LAB_HUB_ITEMS = [
  ['kimya3d', 'Kimya 3D Laboratuvarı', 'Üç boyutlu sanal tezgâh, dijital tartı, UV-Vis spektrofotometre ve tepkimeler', 'Kimya · Three.js / WebGL', 'cube'],
  ['kimya', 'Kimya Laboratuvarı', 'Periyodik tablo, bileşik sentezleme, molar kütle ve asit-baz titrasyon simülatörü', 'Kimya · Analitik & Titrasyon', 'chart'],
  ['dil', 'Dil Laboratuvarı', '55 dünya dili, sınıf düzeyine uyarlı üniteler ve gerçek zamanlı sesli AI konuşma stüdyosu', 'Dil · 55 Dil + Canlı Ses', 'globe'],
  ['geogebra', 'Matematik Laboratuvarı', 'Etkileşimli fonksiyon çizici, denklem kökleri, geometri ve öğretmen materyalleri', 'Matematik · Grafik & Cebir', 'chart'],
  ['fizik', 'Fizik Laboratuvarı', 'Eğik atış, sarkaç, çarpışma, yay-kütle, Ohm kanunu ve mercek benzetimleri', 'Fizik · Mekanik & Optik', 'chart'],
  ['biyoloji', 'Biyoloji Laboratuvarı', 'Hücre organelleri inceleme, Punnett karesi genetik çaprazlama ve sanal mikroskop', 'Biyoloji · Hücre & Genetik', 'chart'],
  ['bilgisayar', 'Bilgisayar Laboratuvarı', 'Sayı tabanı dönüşümü, mantık kapıları doğruluk tablosu ve tarayıcı içi Python', 'Bilişim · Mantık & Python', 'chart'],
  ['topography', 'Türkiye Topoğrafya', 'Yükselti profilleri, yer şekilleri ve etkileşimli fiziki harita inceleme aracı', 'Coğrafya · Harita & Yükselti', 'chart'],
];

async function pageLabs() {
  const cards = LAB_HUB_ITEMS.map(([slug, title, desc, meta, ic], idx) => `
    <a class="lab-hub-card" href="#/${slug}">
      <div class="lab-hub-top">
        <span class="lab-hub-meta">${esc(String(idx + 1).padStart(2, '0'))} · ${esc(meta)}</span>
        <span class="lab-hub-ico" aria-hidden="true">${icon(ic)}</span>
      </div>
      <h3>${esc(title)}</h3>
      <p>${esc(desc)}</p>
      <span class="lab-hub-go">Laboratuvarı aç →</span>
    </a>`).join('');
  return { html: `${head('Laboratuvarlar', 'Tüm ders alanları için etkileşimli sanal deney ve simülasyon ortamları.')}<div class="labs-hub-grid">${cards}</div>` };
}

// ---------- Yönlendirme tablosu ----------
const PAGES = {
  dil: pageEnglish, ingilizce: pageEnglish,
  labs: pageLabs,
  overview: pageOverview, classes: pageClasses, assignments: pageAssignments, attendance: pageAttendance,
  messages: pageMessages, people: pagePeople, school: pageSchool, audit: pageAudit,
  yardim: async () => ({ html: helpHtml() }),
  panolar: pagePanolar, pano: pageBoard, asistan: pageAsistan,
  'zihin-fizik': () => pageZihinHaritasi('Fizik'),
  'zihin-kimya': () => pageZihinHaritasi('Kimya'),
  'zihin-edebiyat': () => pageZihinHaritasi('Edebiyat'),
  'zihin-tarih': () => pageZihinHaritasi('Tarih'),
  cocuklar: pageCocuklar, sinavlar: pageSinavlar, sinav: pageSinav, notlar: pageNotlar,
  davranis: pageDavranis, puanlarim: pagePuanlarim, program: pageProgram, takvim: pageTakvim, karne: pageKarne, canli: pageCanli, analiz: pageAnaliz, izin: pageIzin, gece: pageGece, geogebra: pageGeogebra, deneyler: pageFizik, fizik: pageFizik, kimya: pageKimya, kimya3d: pageKimya3d, biyoloji: pageBiyoloji, bilgisayar: pageBilgisayar, topography: pageTopography, qbank: pageQbank,
};
export function renderView(page, params) {
  if (page === 'overview' && state.me.role === 'parent') return pageParentOverview();
  return PAGES[page](params);
}
