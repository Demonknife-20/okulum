// İngilizce: boşluk doldurma, çoktan seçmeli, dinleme ve sesli konuşma etkinlikleri.
// İlerleme (XP, seri, ünite) bu cihazda localStorage'da tutulur.
import { esc, icon, state, ROLE, paintWidths, toast, todayIso } from './core.js';

// {…} içindeki kelime boşluğa gelen doğru cevaptır; üçüncü eleman yanlış seçeneklerdir.
const UNITS = [
  { id: 'greet', emoji: '👋', title: 'Selamlaşma', sub: 'Greetings',
    words: [['hello', 'merhaba'], ['goodbye', 'hoşça kal'], ['please', 'lütfen'], ['thank you', 'teşekkürler'], ['sorry', 'özür dilerim'], ['yes', 'evet'], ['no', 'hayır'], ['good morning', 'günaydın']],
    sents: [['My name {is} Ali.', 'Benim adım Ali.', ['am', 'are']], ['How {are} you?', 'Nasılsın?', ['is', 'am']], ['Nice to {meet} you.', 'Tanıştığımıza memnun oldum.', ['see', 'eat']], ['I {am} fine, thank you.', 'İyiyim, teşekkürler.', ['is', 'are']], ['See you {tomorrow}.', 'Yarın görüşürüz.', ['yesterday', 'morning']]] },
  { id: 'family', emoji: '👨‍👩‍👧', title: 'Aile', sub: 'Family',
    words: [['mother', 'anne'], ['father', 'baba'], ['brother', 'erkek kardeş'], ['sister', 'kız kardeş'], ['grandmother', 'büyükanne'], ['grandfather', 'büyükbaba'], ['friend', 'arkadaş'], ['teacher', 'öğretmen']],
    sents: [['This {is} my mother.', 'Bu benim annem.', ['are', 'am']], ['I have two {brothers}.', 'İki erkek kardeşim var.', ['mother', 'father']], ['She {is} my sister.', 'O benim kız kardeşim.', ['am', 'are']], ['He {has} a big family.', 'Onun büyük bir ailesi var.', ['have', 'are']], ['My friends {are} kind.', 'Arkadaşlarım nazik.', ['is', 'am']]] },
  { id: 'food', emoji: '🍎', title: 'Yiyecek ve içecek', sub: 'Food & Drink',
    words: [['apple', 'elma'], ['bread', 'ekmek'], ['water', 'su'], ['milk', 'süt'], ['cheese', 'peynir'], ['egg', 'yumurta'], ['rice', 'pilav'], ['tea', 'çay']],
    sents: [['I {drink} water every day.', 'Her gün su içerim.', ['eat', 'read']], ['She {eats} an apple.', 'O bir elma yer.', ['eat', 'drinks']], ['We {like} pizza.', 'Pizzayı severiz.', ['likes', 'is']], ['Can I have some {tea}, please?', 'Biraz çay alabilir miyim?', ['book', 'chair']], ['The bread {is} fresh.', 'Ekmek taze.', ['are', 'am']]] },
  { id: 'school', emoji: '🎒', title: 'Okul', sub: 'School',
    words: [['book', 'kitap'], ['pencil', 'kalem'], ['desk', 'sıra'], ['classroom', 'sınıf'], ['lesson', 'ders'], ['homework', 'ödev'], ['exam', 'sınav'], ['bag', 'çanta']],
    sents: [['I {go} to school by bus.', 'Okula otobüsle giderim.', ['goes', 'going']], ['The teacher {is} in the classroom.', 'Öğretmen sınıfta.', ['are', 'am']], ['I do my {homework} after school.', 'Ödevimi okuldan sonra yaparım.', ['pencil', 'window']], ['They {read} books.', 'Onlar kitap okur.', ['reads', 'is']], ['We have an {exam} today.', 'Bugün sınavımız var.', ['bag', 'desk']]] },
  { id: 'daily', emoji: '⏰', title: 'Günlük hayat', sub: 'Daily Life',
    words: [['wake up', 'uyanmak'], ['breakfast', 'kahvaltı'], ['go to bed', 'yatmak'], ['brush teeth', 'diş fırçalamak'], ['watch TV', 'televizyon izlemek'], ['play football', 'futbol oynamak'], ['listen to music', 'müzik dinlemek'], ['study', 'ders çalışmak']],
    sents: [['I {wake} up at seven.', 'Yedide uyanırım.', ['wakes', 'waking']], ['She {brushes} her teeth.', 'O dişlerini fırçalar.', ['brush', 'brushing']], ['We {play} football on Sundays.', 'Pazarları futbol oynarız.', ['plays', 'playing']], ['He {goes} to bed late.', 'O geç yatar.', ['go', 'going']], ['I {study} English every day.', 'Her gün İngilizce çalışırım.', ['studies', 'studying']]] },
];

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const HAS_TTS = 'speechSynthesis' in window;

const shuffle = list => {
  const r = [...list];
  for (let i = r.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
const others = (unit, idx, skip, n) => shuffle(unit.words.filter(w => w[idx] !== skip)).slice(0, n).map(w => w[idx]);
const norm = text => String(text).toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter(Boolean);

function buildLesson(unit) {
  const fill = shuffle(unit.sents).slice(0, 4).map(([t, tr, d]) => {
    const answer = t.match(/\{(.+?)\}/)[1];
    return { type: 'fill', text: t.replace(/\{.+?\}/, '___'), full: t.replace(/[{}]/g, ''), tr, answer, options: shuffle([answer, ...d]) };
  });
  const w = shuffle(unit.words);
  const toTr = w.slice(0, 3).map(([en, tr]) => ({ type: 'choice', ask: 'Türkçesi nedir?', prompt: en, say: en, answer: tr, options: shuffle([tr, ...others(unit, 1, tr, 2)]) }));
  const toEn = w.slice(3, 5).map(([en, tr]) => ({ type: 'choice', ask: 'İngilizcesi nedir?', prompt: tr, say: '', answer: en, options: shuffle([en, ...others(unit, 0, en, 2)]) }));
  const listen = w.slice(5, 7).map(([en]) => ({ type: 'listen', say: en, answer: en, options: shuffle([en, ...others(unit, 0, en, 2)]) }));
  const speak = shuffle(unit.sents).slice(0, 2).map(([t, tr]) => ({ type: 'speak', text: t.replace(/[{}]/g, ''), tr }));
  return [...shuffle([...fill, ...toTr, ...toEn, ...listen]), ...speak];
}

// ---------- İlerleme ----------
const storeKey = () => `okulum.en.${state.me?.id ?? 'x'}`;
function loadProgress() {
  try { return { xp: 0, streak: 0, last: '', units: {}, ...JSON.parse(localStorage.getItem(storeKey()) || '{}') }; } catch { return { xp: 0, streak: 0, last: '', units: {} }; }
}
function saveProgress(p) { try { localStorage.setItem(storeKey(), JSON.stringify(p)); } catch { /* depolama kapalı */ } }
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
const speakScore = (target, heard) => {
  const want = norm(target);
  const got = new Set(heard.flatMap(norm));
  return want.length ? want.filter(t => got.has(t)).length / want.length : 0;
};

// ---------- Görünüm ----------
const S = { view: 'home', unit: null, qs: [], i: 0, correct: 0, picked: null, checked: false, ok: false, heard: '', listening: false, rec: null };

function homeHtml(p) {
  const done = Object.values(p.units).reduce((n, u) => n + (u.done || 0), 0);
  const statCards = [['XP', p.xp, 'Toplam puan', 'star'], ['Seri', `${p.streak} gün`, 'Üst üste çalışma', 'bolt'], ['Ders', done, 'Tamamlanan', 'check']]
    .map(([l, v, n, ic]) => `<article class="stat"><div class="stat-top"><span>${l}</span><span class="stat-icon">${icon(ic)}</span></div><strong class="stat-value">${esc(v)}</strong><small>${n}</small></article>`).join('');
  const units = UNITS.map(u => {
    const info = p.units[u.id] || {};
    const pctDone = Math.min(100, (info.done || 0) * 25);
    return `<button class="en-unit" type="button" data-en="unit" data-unit="${u.id}">
      <span class="en-emoji" aria-hidden="true">${u.emoji}</span>
      <strong>${esc(u.title)}</strong><small>${esc(u.sub)}</small>
      <span class="bar-track" aria-hidden="true"><i data-w="${pctDone}"></i></span>
      <em>${info.done ? `${info.done} ders · en iyi %${info.best || 0}` : 'Başla'}</em>
    </button>`;
  }).join('');
  const note = !HAS_TTS || !SR
    ? `<p class="en-note">${!HAS_TTS ? 'Bu tarayıcı sesli okumayı desteklemiyor. ' : ''}${!SR ? 'Konuşma tanıma bu tarayıcıda yok; en iyi sonuç için Chrome veya Edge kullan.' : ''}</p>` : '';
  return `<div class="stats en-stats">${statCards}</div>${note}<div class="en-units">${units}</div>`;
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
  return `<div class="en-done"><div class="en-trophy" aria-hidden="true">🏆</div><h2>Ders tamamlandı!</h2>
    <p>${S.correct} / ${S.qs.length} doğru · %${accuracy} başarı</p><p class="en-xp">+${gain} XP</p>
    <div class="head-actions"><button class="btn ghost" type="button" data-en="again">Tekrar çalış</button><button class="btn primary" type="button" data-en="home">Ünitelere dön</button></div></div>`;
}

export async function pageEnglish() {
  const root = { el: null };
  const stopAudio = () => { try { speechSynthesis?.cancel(); S.rec?.abort(); } catch { /* yok say */ } S.listening = false; };

  const paint = html => {
    if (!root.el?.isConnected) return;
    root.el.innerHTML = html;
    paintWidths(root.el);
  };
  const show = () => {
    const p = loadProgress();
    paint(S.view === 'home' ? homeHtml(p) : lessonHtml());
    if (S.view === 'lesson') {
      const q = S.qs[S.i];
      if (q.type === 'listen' && !S.checked && S.picked === null) setTimeout(() => say(q.say), 250);
    }
  };
  const finishAnswer = ok => { S.checked = true; S.ok = ok; if (ok) S.correct += 1; show(); };
  const startLesson = id => {
    S.unit = UNITS.find(u => u.id === id);
    S.qs = buildLesson(S.unit); S.i = 0; S.correct = 0; S.picked = null; S.checked = false; S.heard = ''; S.view = 'lesson';
    show();
  };
  const next = () => {
    if (S.i + 1 < S.qs.length) { S.i += 1; S.picked = null; S.checked = false; S.ok = false; S.heard = ''; show(); return; }
    const p = loadProgress();
    const accuracy = Math.round((S.correct / S.qs.length) * 100);
    const gain = S.correct * 10 + (accuracy >= 80 ? 5 : 0);
    const info = p.units[S.unit.id] || { done: 0, best: 0 };
    p.units[S.unit.id] = { done: info.done + 1, best: Math.max(info.best || 0, accuracy) };
    p.xp += gain; bumpStreak(p); saveProgress(p);
    paint(doneHtml(gain, accuracy));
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
      case 'unit': startLesson(btn.dataset.unit); break;
      case 'opt': if (!S.checked) { S.picked = Number(btn.dataset.i); show(); } break;
      case 'check': if (S.picked !== null) finishAnswer(q.options[S.picked] === q.answer); break;
      case 'say': say(btn.dataset.text); break;
      case 'mic': startMic(); break;
      case 'skip': stopAudio(); S.checked = true; S.ok = false; S.heard = ''; show(); break;
      case 'next': next(); break;
      case 'quit': stopAudio(); S.view = 'home'; show(); break;
      case 'again': startLesson(S.unit.id); break;
      case 'home': S.view = 'home'; show(); break;
      default:
    }
  };

  const html = `<header class="page-head"><div><p class="eyebrow">${esc(ROLE[state.me.role])} alanı</p><h1>İngilizce</h1>
    <p class="subtitle">Boşluk doldur, dinle ve yüksek sesle konuş. Her ders yaklaşık 12 soru.</p></div></header><div id="enRoot" class="en-wrap"></div>`;
  return {
    html,
    after() {
      root.el = document.getElementById('enRoot');
      S.view = 'home';
      root.el.addEventListener('click', onClick);
      window.addEventListener('hashchange', stopAudio, { once: true });
      show();
    },
  };
}
