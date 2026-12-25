// Giriş yapmamış ziyaretçinin gördüğü sayfalar: ana sayfa, iki ayrı giriş, kurulum ve kılavuz.
import { api, val, esc, fmtDate, notFoundHtml, toast, icon } from './core.js';
import { FORMS } from './views.js';
import { helpHtml } from './help.js';
import { playUnlockTransition } from './interactions.js';

const setupRequired = async () => (await api('/setup')).setupRequired;

const announcementsSection = list => !list.length ? '' : `
  <section class="announce">
    <div class="announce-head">
      <p class="eyebrow">Güncel akış</p>
      <h2>Okuldan duyurular</h2>
      <p class="muted">Müdürün okul panosunda paylaştığı son notlar</p>
    </div>
    <div class="announce-grid">${list.map(a => `
      <article class="announce-card pin-${esc(a.color)}">
        ${a.title ? `<h3>${esc(a.title)}</h3>` : ''}
        ${a.body ? `<p>${esc(a.body.length > 260 ? `${a.body.slice(0, 260)}…` : a.body)}</p>` : ''}
        ${a.link ? `<a href="${esc(a.link)}" target="_blank" rel="noopener noreferrer">Bağlantıya git →</a>` : ''}
        ${a.hasFile ? '<span class="small muted">Ek dosya içerir (giriş yaparak görebilirsiniz)</span>' : ''}
        <footer class="small">${esc(a.boardTitle)} · ${esc(fmtDate(a.createdAt))}</footer>
      </article>`).join('')}
    </div>
  </section>`;

const homeView = (announcements = [], schools = []) => {
  const firstSchool = schools[0];
  // Taban adres: sondaki eğik çizgi kaldırılır (çift eğik çizgi 404 üretir); okul yoksa yalnızca #/ kullanılır
  const schoolPath = (firstSchool?.url || '').replace(/\/+$/, '');
  const schoolDirectory = schools.length > 1 ? `
    <section class="school-directory" id="school-directory">
      <div class="announce-head">
        <p class="eyebrow">Okul dizini</p>
        <h2>Okulunuzu seçin</h2>
        <p class="muted">Devam etmek için okulunuza ait giriş sayfasını açın.</p>
      </div>
      <label class="field school-search"><span>Okul ara</span><input type="search" data-school-search autocomplete="off" placeholder="Okul adı veya şehir yazın" aria-label="Okul adı veya şehre göre okul ara"></label>
      <div class="announce-grid" data-school-list>${schools.map(school => `
        <a class="role-card school-link" data-school-entry data-search="${esc(`${school.name} ${school.city}`.toLocaleLowerCase('tr-TR'))}" href="${esc(school.url || `/${encodeURIComponent(school.slug)}/`)}">
          <div class="role-card-top">
            <span class="role-kicker green">${esc(school.city || 'Okulum')}</span>
            <span class="role-card-ico" aria-hidden="true">${icon('school')}</span>
          </div>
          <h3>${esc(school.name)}</h3>
          <p>Okul giriş sayfasına git <span aria-hidden="true">→</span></p>
          <code>${esc(school.url || `/${encodeURIComponent(school.slug)}/`)}</code>
        </a>`).join('')}</div>
      <p class="muted school-search-empty" data-school-empty hidden>Aramanızla eşleşen okul bulunamadı.</p>
    </section>` : '';
  return { html: `
  <section class="hero">
    <div class="hero-copy">
      <p class="kicker">Okul yönetim ve öğrenme sistemi</p>
      <h1>Dersler, ödevler, yoklama ve laboratuvarlar tek yerde.</h1>
      <p class="lead">Müdür okulu ve sınıfları düzenler. Öğretmenler ödev, yoklama ve sınavları yönetir. Öğrenciler ödevlerini teslim eder; 3D Kimya ve sesli AI dil stüdyosuyla pratik yapar.</p>
      <div class="hero-actions">
        ${schools.length > 1
          ? '<button class="btn primary lg" type="button" data-action="school-directory">Okulunu seç</button><a class="btn ghost lg" href="#/yardim">Kullanım kılavuzu</a>'
          : `<a class="btn primary lg" href="${schoolPath}#/mudur-girisi">Müdür girişi</a><a class="btn ghost lg" href="${schoolPath}#/giris">Öğretmen / Öğrenci girişi</a>`}
      </div>
      <p class="muted small hero-footnote">${schools.length > 1 ? 'Giriş yapmak için aşağıdan okulunuzu seçin.' : schools.length ? 'Okul hesabınızla giriş yapın.' : `Okul henüz kurulmadıysa <a href="${schoolPath}#/kurulum">kurulum sayfasını açın</a>.`} ${schools.length > 1 ? '' : `Nasıl kullanılacağını <a href="${schoolPath}#/yardim">kullanım kılavuzunda</a> bulabilirsiniz.`}</p>
    </div>
    <div class="hero-cards" aria-label="Rol alanları">
      <article class="role-card">
        <div class="role-card-top">
          <span class="role-kicker coral">01 · Müdür</span>
          <span class="role-card-ico" aria-hidden="true">${icon('school')}</span>
        </div>
        <h3>Okulu yönetin</h3>
        <p>Sınıf ve ders tanımlayın, hesap açın, öğretmen atamalarını yapın ve denetim kaydını izleyin.</p>
      </article>
      <article class="role-card">
        <div class="role-card-top">
          <span class="role-kicker green">02 · Öğretmen</span>
          <span class="role-card-ico" aria-hidden="true">${icon('quiz')}</span>
        </div>
        <h3>Dersinizi takip edin</h3>
        <p>Ödev verin, sınav ve canlı yarışma başlatın, yoklama alın ve sınıf panosunda paylaşın.</p>
      </article>
      <article class="role-card">
        <div class="role-card-top">
          <span class="role-kicker blue">03 · Öğrenci</span>
          <span class="role-card-ico" aria-hidden="true">${icon('spark')}</span>
        </div>
        <h3>Öğrenin ve teslim edin</h3>
        <p>Ödev yükleyin, sınav çözün, 8 etkileşimli laboratuvarda deney yapın ve notlarınızı izleyin.</p>
      </article>
      <article class="role-card">
        <div class="role-card-top">
          <span class="role-kicker amber">04 · Veli</span>
          <span class="role-card-ico" aria-hidden="true">${icon('user')}</span>
        </div>
        <h3>Gelişimi izleyin</h3>
        <p>Çocuğunuzun devamsızlık, not ortalaması, ödev ve dil laboratuvarı ilerlemesini görün.</p>
      </article>
    </div>
  </section>

  <section class="hero-strip" aria-label="Platform özeti">
    <div class="hero-strip-item"><strong>4 rol</strong><span>Müdür, öğretmen, öğrenci ve veli ekranları</span></div>
    <div class="hero-strip-item"><strong>8 laboratuvar</strong><span>3D Kimya, Fizik, Matematik, Biyoloji ve Topoğrafya</span></div>
    <div class="hero-strip-item"><strong>55 dünya dili</strong><span>Sınıf düzeyine uyarlı üniteler ve sesli AI pratik</span></div>
    <div class="hero-strip-item"><strong>Ücretsiz erişim</strong><span>Reklamsız, okul bazlı ayrıştırılmış veri mimarisi</span></div>
  </section>

  <section class="cap-bento" aria-label="Temel yetenekler">
    <div class="cap-head">
      <p class="eyebrow">Neler içerir</p>
      <h2>Okul işleyişi ve uygulamalı dersler bir arada</h2>
    </div>
    <div class="cap-grid">
      <article class="cap-card cap-wide">
        <span class="cap-num">01</span>
        <h3>Ödev, yoklama, sınav ve karne takibi</h3>
        <p>Dosyalı ödev teslimi, otomatik puanlanan çoktan seçmeli ve açık uçlu sınavlar, 30 günlük devam grafikleri, ders programı, takvim ve KVKK uyumlu veri ayrımı.</p>
        <div class="cap-meta">
          <span>Rol bazlı yetki</span>
          <span aria-hidden="true">·</span>
          <span>Otomatik devam uyarısı</span>
          <span aria-hidden="true">·</span>
          <span>PDF karne ve rapor</span>
        </div>
      </article>
      <article class="cap-card">
        <span class="cap-num">02</span>
        <h3>8 etkileşimli laboratuvar</h3>
        <p>3D Kimya deney tezgâhı, Matematik fonksiyon çizici, Fizik mekanik simülasyonları, Biyoloji mikroskopu, Python terminali ve Türkiye Topoğrafya.</p>
      </article>
      <article class="cap-card">
        <span class="cap-num">03</span>
        <h3>55 dil ve sesli AI partner</h3>
        <p>Sınıf düzeyine göre üniteler, hatalı soruları tekrar kuyruğuna alma, telaffuz eşleştirme ve sesli yapay zekâ konuşma stüdyosu.</p>
      </article>
      <article class="cap-card cap-wide">
        <span class="cap-num">04</span>
        <h3>Canlı yarışma, sınıf panoları ve güvenli iletişim</h3>
        <p>Sınıf içi canlı bilgi yarışmaları, Padlet düzeninde duvar/akış panoları, pansiyon izin defteri ve öğretmen-veli-öğrenci mesajlaşması tek kabukta çalışır.</p>
        <div class="cap-meta">
          <span>Canlı pin yarışması</span>
          <span aria-hidden="true">·</span>
          <span>Yorum moderasyonu</span>
          <span aria-hidden="true">·</span>
          <span>Çift doğrulamalı güvenlik</span>
        </div>
      </article>
    </div>
  </section>

  <section class="steps">
    <div class="steps-head">
      <p class="eyebrow">Kurulum akışı</p>
      <h2>Nasıl başlanır?</h2>
    </div>
    <ol class="step-list">
      <li><strong>Okulu kurun.</strong> Müdür, okul bilgisi ve kendi hesabıyla tek adımda başlar.</li>
      <li><strong>Sınıf ve dersleri ekleyin.</strong> Okul sayfasından sınıflar, dersler ve atamalar tanımlanır.</li>
      <li><strong>Hesapları açın.</strong> Öğretmenlere dersler, öğrencilere sınıf ve okul no, velilere öğrenci bağlantısı verilir.</li>
      <li><strong>Kendi girişinizle bağlanın.</strong> Müdürler "Müdür girişi", diğer kullanıcılar "Öğretmen / Öğrenci girişi" ile girer.</li>
    </ol>
  </section>${schoolDirectory}${announcementsSection(announcements)}` };
};

const loginView = portal => {
  const principal = portal === 'principal';
  return { html: `
    <section class="auth-page">
      <div class="auth-box">
        <p class="kicker">${principal ? 'Müdür girişi' : 'Öğretmen / Öğrenci girişi'}</p>
        <h1>Giriş yap</h1>
        <p class="muted">${principal
          ? 'Bu sayfa yalnızca müdür hesapları içindir.'
          : 'Öğretmen, öğrenci ve veli hesaplarınızla bu sayfadan girin.'}</p>
        <form class="stack" data-form="login" data-portal="${portal}">
          <label class="field"><span>Kullanıcı adı</span><input name="username" autocomplete="username" required maxlength="40" autofocus></label>
          <label class="field"><span>Şifre</span><input name="password" type="password" autocomplete="current-password" required maxlength="128"></label>
          <p class="form-error" data-error role="alert"></p>
          <button class="btn primary block lg" type="submit">Giriş yap</button>
        </form>
        <p class="login-links"><button class="btn ghost sm" type="button" data-action="forgot-open">Şifremi unuttum</button></p>
        <p class="small muted switch-line">${principal
          ? 'Öğretmen, öğrenci veya veliyseniz <a href="#/giris">Öğretmen / Öğrenci girişi</a>ni kullanın.'
          : 'Müdürseniz <a href="#/mudur-girisi">Müdür girişi</a>ni kullanın.'}</p>
        <p class="small muted">Hesabınız yoksa okul müdüründen isteyin. Nasıl kullanılacağını <a href="#/yardim">kılavuzdan</a> öğrenebilirsiniz.</p>
      </div>
      <aside class="auth-aside">
        <p class="eyebrow">${principal ? 'Yönetim alanı' : 'Okul çalışma alanı'}</p>
        <h2>${principal ? 'Müdür olarak yapabilecekleriniz' : 'Hesabınızla yapabilecekleriniz'}</h2>
        <ul>
          ${principal
            ? '<li>Sınıf ve ders tanımlama</li><li>Öğretmen, öğrenci ve veli hesabı açma</li><li>Şifre sıfırlama ve CSV ile toplu aktarım</li><li>Okul analizleri ve denetim kaydını izleme</li>'
            : '<li>Ödev görme ve dosya teslim etme</li><li>Sınav, canlı yarışma ve not takibi</li><li>8 etkileşimli laboratuvar ve AI dil stüdyosu</li><li>Yetkili öğretmen ve velilerle mesajlaşma</li>'}
        </ul>
      </aside>
    </section>` };
};

const setupView = async () => {
  if (!(await setupRequired())) {
    return { html: `<section class="auth-page single"><div class="auth-box">
      <p class="kicker">Okul kurulumu</p><h1>Okul zaten kurulu</h1>
      <p class="muted">Bu sistemde okul daha önce kuruldu. Müdürseniz <a href="#/mudur-girisi">Müdür girişi</a>ni kullanın.</p>
    </div></section>` };
  }
  return { html: `
    <section class="auth-page single">
      <div class="auth-box wide">
        <p class="kicker">Okul kurulumu</p>
        <h1>Okulunuzu oluşturun</h1>
        <p class="muted">Bu işlem yalnızca bir kez yapılır. Oluşturduğunuz müdür hesabıyla okulu yönetirsiniz; diğer müdürleri daha sonra siz eklersiniz.</p>
        <form class="stack" data-form="setup">
          <div class="grid-2">
            <label class="field"><span>Okul adı</span><input name="schoolName" required maxlength="120"></label>
            <label class="field"><span>Şehir</span><input name="schoolCity" required maxlength="80"></label>
          </div>
          <label class="field"><span>Eğitim yılı</span><input name="schoolYear" placeholder="2026–2027" maxlength="20"></label>
          <h2>Veri sorumlusu iletişim bilgileri</h2>
          <p class="muted small">Gizlilik ve KVKK başvurularında kullanılacak gerçek okul unvanını ve iletişim bilgilerini girin.</p>
          <label class="field"><span>Veri sorumlusu unvanı</span><input name="controllerName" required maxlength="120" autocomplete="organization"></label>
          <label class="field"><span>Tebligat / başvuru adresi</span><textarea name="controllerAddress" required maxlength="300" rows="2"></textarea></label>
          <div class="grid-2">
            <label class="field"><span>Başvuru e-postası</span><input name="controllerEmail" type="email" required maxlength="120" autocomplete="email"></label>
            <label class="field"><span>Telefon (isteğe bağlı)</span><input name="controllerPhone" type="tel" maxlength="40" autocomplete="tel"></label>
          </div>
          <p class="small muted">Bu bilgiler okulun veri sorumlusu tarafından doğrulanmalı; hukuki metin yayın öncesinde hukuk danışmanına inceletilmelidir.</p>
          <hr>
          <label class="field"><span>Müdür adı soyadı</span><input name="name" required maxlength="80"></label>
          <div class="grid-2">
            <label class="field"><span>Kullanıcı adı</span><input name="username" required minlength="3" maxlength="32" autocomplete="username" placeholder="ornek: murat.aydin"><small>Küçük harf, rakam, nokta, tire, alt çizgi.</small></label>
            <label class="field"><span>Şifre</span><input name="password" type="password" required minlength="8" maxlength="128" autocomplete="new-password"><small>En az 8 karakter; harf ve rakam.</small></label>
          </div>
          <p class="form-error" data-error role="alert"></p>
          <button class="btn primary block lg" type="submit">Okulu oluştur</button>
        </form>
      </div>
    </section>` };
};

const KNOWN_PUBLIC = new Set(['', 'mudur-girisi', 'giris', 'kurulum', 'yardim', 'okullar']);
export async function renderPublic(page) {
  if (!KNOWN_PUBLIC.has(page)) return { html: notFoundHtml(false) };
  if (page === 'mudur-girisi') return loginView('principal');
  if (page === 'giris') return loginView('member');
  if (page === 'kurulum') return setupView();
  if (page === 'yardim') return { html: helpHtml() };
  if (page === 'okullar') return schoolShowcaseView();
  if (location.pathname === '/') {
    const { schools } = await api('/schools');
    if (schools.length > 1) return homeView([], schools);
    const { announcements } = await api('/public/announcements');
    return homeView(announcements, schools);
  }
  const { announcements } = await api('/public/announcements');
  return homeView(announcements);
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action="school-directory"]');
  if (!button) return;
  document.querySelector('#school-directory')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

const filterSchoolCards = (cards, query) => {
  if (!cards.length) return;
  const shell = document.querySelector('.school-search-shell');
  const button = shell?.querySelector('.school-search-button');
  const visibleBefore = new Map(cards.filter(card => !card.hidden).map(card => [card, card.getBoundingClientRect()]));
  const matches = cards.map(card => {
    const text = card.textContent.toLocaleLowerCase('tr-TR');
    return [card, !query || text.includes(query)];
  });
  let visibleCount = 0;

  matches.forEach(([card, matchesQuery]) => {
    if (matchesQuery) {
      visibleCount += 1;
      if (card.hidden) {
        card.hidden = false;
        card.classList.remove('school-card-leaving');
        card.classList.add('school-card-entering');
      }
    } else if (!card.hidden) {
      card.classList.add('school-card-leaving');
    }
  });

  const count = document.querySelector('[data-school-search-count]');
  if (count) {
    count.textContent = query
      ? `${visibleCount} okul bulundu`
      : `${visibleCount} okul`;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    matches.forEach(([card, matchesQuery]) => {
      if (!matchesQuery) card.hidden = true;
      card.classList.remove('school-card-leaving');
    });
  } else {
    matches.forEach(([card, matchesQuery]) => {
      if (matchesQuery || card.hidden) return;
      card.animate([
        { opacity: 1, transform: 'translateY(0) scale(1)' },
        { opacity: 0, transform: 'translateY(12px) scale(.94)' }
      ], { duration: 180, easing: 'ease-in' }).finished.finally(() => {
        const input = document.querySelector('#schoolSearch');
        const currentQuery = input?.value.trim().toLocaleLowerCase('tr-TR') || '';
        if (currentQuery && !card.textContent.toLocaleLowerCase('tr-TR').includes(currentQuery)) card.hidden = true;
        card.classList.remove('school-card-leaving');
      });
    });
    matches.forEach(([card, matchesQuery], index) => {
      if (!matchesQuery) return;
      const next = card.getBoundingClientRect();
      const wasVisible = visibleBefore.has(card);
      card.classList.remove('school-card-entering');

      if (!wasVisible) {
        const origin = button?.getBoundingClientRect() || shell?.getBoundingClientRect();
        if (origin) {
          const dx = origin.left + origin.width / 2 - (next.left + next.width / 2);
          const dy = origin.top + origin.height / 2 - (next.top + next.height / 2);
          card.animate([
            { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(.82)` },
            { opacity: 1, transform: 'translate(0, 0) scale(1)' }
          ], { duration: 520, delay: Math.min(index * 70, 280), easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
      } else {
        const before = visibleBefore.get(card);
        if (before) {
          const dx = before.left - next.left;
          const dy = before.top - next.top;
          if (dx || dy) card.animate([
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: 'translate(0, 0)' }
          ], { duration: 260, easing: 'cubic-bezier(.2,.75,.25,1)' });
        }
      }
    });

    shell?.classList.remove('school-search-pulse');
    void shell?.offsetWidth;
    shell?.classList.add('school-search-pulse');
  }
};

const animateSearchQuery = input => {
  const shell = input.closest('.school-search-shell');
  if (!shell || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const button = shell.querySelector('.school-search-button');
  const query = input.value.trim();
  if (!query) return;
  const particle = document.createElement('span');
  particle.className = 'school-search-particle';
  particle.textContent = query.slice(-12);
  shell.append(particle);
  const start = input.getBoundingClientRect();
  const end = button?.getBoundingClientRect();
  const dx = end ? end.left + end.width / 2 - (start.left + 28) : 0;
  particle.animate([
    { opacity: 0, transform: 'translate(18px, 0) scale(.9)' },
    { opacity: .85, offset: .25, transform: 'translate(40px, -8px) scale(.78)' },
    { opacity: 0, transform: `translate(${dx}px, 0) scale(.3)` }
  ], { duration: 620, easing: 'cubic-bezier(.2,.7,.2,1)' }).finished.finally(() => particle.remove());
};

document.addEventListener('input', event => {
  if (!event.target.matches('[data-school-search]')) return;
  const query = event.target.value.trim().toLocaleLowerCase('tr-TR');
  const entries = [...document.querySelectorAll('[data-school-entry]')];
  let visible = 0;
  for (const entry of entries) {
    const matches = entry.dataset.search.includes(query);
    entry.hidden = !matches;
    if (matches) visible += 1;
  }
  const empty = document.querySelector('[data-school-empty]');
  if (empty) empty.hidden = visible > 0;
  animateSearchQuery(event.target);
});

// Okul vitrini arama ve filtre
document.addEventListener('input', event => {
  if (!event.target.matches('#schoolSearch')) return;
  const query = document.querySelector('#schoolSearch')?.value.trim().toLocaleLowerCase('tr-TR') || '';
  const cards = [...document.querySelectorAll('.school-card')];
  filterSchoolCards(cards, query);
  animateSearchQuery(event.target);
});

document.addEventListener('click', event => {
  const button = event.target.closest('[data-action="run-school-search"]');
  if (!button) return;
  const input = document.querySelector('#schoolSearch');
  if (!input) return;
  const query = input.value.trim().toLocaleLowerCase('tr-TR');
  const cards = [...document.querySelectorAll('.school-card')];
  filterSchoolCards(cards, query);
  button.animate([
    { transform: 'scale(.92)' },
    { transform: 'scale(1)' }
  ], { duration: 220, easing: 'ease-out' });
  document.querySelector('#schoolGrid')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || !event.target.matches('#schoolSearch')) return;
  event.preventDefault();
  event.target.closest('.school-search-shell')?.querySelector('[data-action="run-school-search"]')?.click();
});

// Giriş ve kurulum formları. Başarılıysa uygulama kabuğuna geçilmesi için olay yayınlanır.
FORMS.login = async form => {
  // Veli ilk girişi: önce yeni şifre belirlenir, sonra oturum açılır
  if (form.dataset.changePassword === 'yes') {
    const next = val(form, 'next');
    const again = val(form, 'next2');
    if (next !== again) { toast('Yeni şifreler aynı değil.', 'error'); return; }
    await api('/login/change-password', { method: 'POST', body: {
      username: val(form, 'username'), password: val(form, 'password'), next,
    } });
    toast('Şifreniz belirlendi. Hoş geldiniz.');
    await playUnlockTransition();
    window.dispatchEvent(new Event('okulum:login'));
    return;
  }
  const totpField = form.querySelector('[name=totp]');
  const res = await api('/login', { method: 'POST', body: {
    username: val(form, 'username'), password: val(form, 'password'), portal: form.dataset.portal,
    totp: totpField ? val(form, 'totp').trim() : undefined,
  } });
  if (res.mustChangePassword) {
    form.dataset.changePassword = 'yes';
    if (!form.querySelector('[name=next]')) {
      const note = document.createElement('p');
      note.className = 'field-note';
      note.textContent = 'Veli hesabınızın şifresi öğrencinizle aynıdır. Lütfen şimdi kendinize yeni bir şifre belirleyin (en az 8 karakter).';
      form.prepend(note);
      const fields = [['next', 'Yeni şifre'], ['next2', 'Yeni şifre (tekrar)']].map(([name, label]) => {
        const f = document.createElement('label');
        f.className = 'field';
        f.innerHTML = `<span>${label}</span><input name="${name}" type="password" autocomplete="new-password" required>`;
        return f;
      });
      form.querySelector('[data-error]').before(...fields);
    }
    form.querySelector('[name=next]').focus();
    toast('Lütfen yeni şifrenizi belirleyin');
    return;
  }
  if (res.mfaRequired) {
    if (!totpField) {
      const field = document.createElement('label');
      field.className = 'field';
      field.innerHTML = '<span>Doğrulama kodu (kimlik uygulamanızdan)</span><input name="totp" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="one-time-code" required>';
      form.querySelector('[data-error]').before(field);
    }
    form.querySelector('[name=totp]').focus();
    toast('Doğrulama kodunu girip tekrar giriş yapın');
    return;
  }
  await playUnlockTransition();
  window.dispatchEvent(new Event('okulum:login'));
};

FORMS.setup = async form => {
  await api('/setup', { method: 'POST', body: {
    schoolName: val(form, 'schoolName'), schoolCity: val(form, 'schoolCity'), schoolYear: val(form, 'schoolYear'),
    controllerName: val(form, 'controllerName'), controllerAddress: val(form, 'controllerAddress'),
    controllerEmail: val(form, 'controllerEmail'), controllerPhone: val(form, 'controllerPhone'),
    name: val(form, 'name'), username: val(form, 'username'), password: val(form, 'password'),
  } });
  await playUnlockTransition();
  window.dispatchEvent(new Event('okulum:login'));
};

// ===== Okul vitrini: gerçek okul listesi (/api/schools) =====
const schoolInitials = name => String(name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toLocaleUpperCase('tr-TR');

const schoolCard = school => `
<article class="school-card" data-id="${esc(school.slug)}">
  <div class="school-logo" aria-hidden="true">${esc(schoolInitials(school.name))}</div>
  <div class="school-info">
    <h3 class="school-name">${esc(school.name)}</h3>
    <p class="school-meta">${esc(school.city || 'Şehir belirtilmemiş')}</p>
  </div>
  <a href="${esc(school.url)}" class="btn primary sm">Okula git</a>
</article>`;

async function schoolShowcaseView() {
  const { schools } = await api('/schools').catch(() => ({ schools: [] }));
  const grid = schools.length
    ? schools.map(schoolCard).join('')
    : '<p class="muted">Henüz listelenen okul yok. Okulunuz Okulum\'a katıldıysa müdürünüzden bağlantıyı isteyebilirsiniz.</p>';
  return { html: `
<section class="school-showcase">
  <div class="container">
    <div class="page-header">
      <h1>Okulunu bul</h1>
      <p class="subtitle">Okulum kullanan okulları bulun ve kendi giriş sayfalarına gidin.</p>
    </div>
    <div class="school-search-shell">
      <input type="search" id="schoolSearch" placeholder="Okul adı veya şehir ara…" aria-label="Okul arama" autocomplete="off">
      <button class="school-search-button" type="button" data-action="run-school-search" aria-label="Okulları ara">
        <span aria-hidden="true">Ara</span>
      </button>
      <span class="school-search-count" data-school-search-count aria-live="polite">${schools.length} okul</span>
    </div>
    <div class="school-grid" id="schoolGrid">${grid}</div>
    <div class="school-cta">
      <h2>Okulunuz burada mı?</h2>
      <p>Okulunuzu eklemek için müdür girişi yapın.</p>
      <a href="#/mudur-girisi" class="btn primary">Müdür girişi</a>
    </div>
  </div>
</section>` };
}

export { schoolShowcaseView };
