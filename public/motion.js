// Ortak hareket sistemi: sayfa girişi, kademeli kart girişi, sekme, pencere ve bildirim açılışı.
// Uygulamanın "Efektler" ayarına uyar (fx.js). Ayar kapalıysa hiçbir animasyon çalışmaz.
import { fxEnabled } from './fx.js';

const reduced = () => !fxEnabled();
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

// Sayfadaki başlık, kart, satır, tablo ve bölümler kademeli olarak yukarıdan süzülür
export function enterView(root) {
  if (!root || reduced()) return;
  const targets = [
    ...root.querySelectorAll('.page-head, .c3d-top, .panel, .stat, .card-item, .child-card, .quick-link, .board-card, .school-card, .role-card, .cap-card, .steps, .help-section, .talk-card, .en-unit, .list-row, .pin, .empty, .lab-grid, .lab-panel, .chem-game, .gx, .table tbody tr'),
  ].slice(0, 30);
  targets.forEach((el, i) => {
    el.animate([
      { opacity: 0, transform: 'translateY(10px) scale(0.994)' },
      { opacity: 1, transform: 'translateY(0) scale(1)' },
    ], {
      duration: 340,
      delay: Math.min(i * 30, 360),
      easing: EASE,
      fill: 'backwards',
    });
  });
  countUp(root);
}

// Sekme veya görünüm içi geçişler yumuşakça süzülür
export function tabSwitch(el) {
  if (!el || reduced()) return;
  el.animate([
    { opacity: 0, transform: 'translateY(6px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ], { duration: 220, easing: EASE });
}

// İstatistik kartlarındaki tam sayılar sıfırdan sayarak yükselir (%85, 12 gibi)
export function countUp(root) {
  if (!root || reduced()) return;
  root.querySelectorAll('.stat-value').forEach((el) => {
    const m = el.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    if (/^\s*[/-]\s*[A-Za-zÇĞİÖŞÜçğıöşü]/.test(post)) return;
    const end = Number(num);
    if (!end) return;
    const dur = 820;
    const t0 = performance.now();
    el.textContent = `${pre}0${post}`;
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      if (p >= 1 || !el.isConnected) { el.textContent = `${pre}${num}${post}`; return; }
      el.textContent = `${pre}${Math.round(end * (1 - (1 - p) ** 3))}${post}`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

// Pencere ve kutular hafifçe büyüyerek açılır
export function popIn(el) {
  if (!el || reduced()) return;
  el.animate([
    { opacity: 0, transform: 'translateY(10px) scale(0.965)' },
    { opacity: 1, transform: 'translateY(0) scale(1)' },
  ], { duration: 260, easing: EASE });
}

// Bildirim sağ alttan yumuşakça kayarak gelir
export function slideIn(el) {
  if (!el || reduced()) return;
  el.animate([
    { opacity: 0, transform: 'translateY(16px) scale(0.96)' },
    { opacity: 1, transform: 'translateY(0) scale(1)' },
  ], { duration: 280, easing: EASE });
}
