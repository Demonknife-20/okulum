// Ortak hareket sistemi: sayfa girişi, kademeli kart girişi, pencere ve bildirim açılışı.
// Uygulamanın "Efektler" ayarına uyar (fx.js). Ayar kapalıysa hiçbir animasyon çalışmaz.
import { fxEnabled } from './fx.js';

const reduced = () => !fxEnabled();

// Sayfadaki kart, satır ve bölümler kademeli olarak yukarıdan süzülür
export function enterView(root) {
  if (!root || reduced()) return;
  const targets = [...root.querySelectorAll('.panel, .stat, .list-row, .pin, .empty, .lab-grid, .chem-game, .gx, table')].slice(0, 24);
  targets.forEach((el, i) => {
    el.animate([
      { opacity: 0, transform: 'translateY(10px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration: 360, delay: Math.min(i * 40, 400), easing: 'cubic-bezier(0.2,0.7,0.2,1)', fill: 'backwards' });
  });
  countUp(root);
}

// İstatistik kartlarındaki tam sayılar sıfırdan sayarak yükselir (%85, 12 gibi)
export function countUp(root) {
  if (!root || reduced()) return;
  root.querySelectorAll('.stat-value').forEach((el) => {
    const m = el.textContent.trim().match(/^(\D*)(\d+)(\D*)$/);
    if (!m) return;
    const [, pre, num, post] = m;
    const end = Number(num);
    if (!end) return;
    const dur = 900;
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
    { opacity: 0, transform: 'translateY(8px) scale(0.97)' },
    { opacity: 1, transform: 'translateY(0) scale(1)' },
  ], { duration: 240, easing: 'cubic-bezier(0.2,0.7,0.2,1)' });
}

// Bildirim alttan kayarak gelir
export function slideIn(el) {
  if (!el || reduced()) return;
  el.animate([
    { opacity: 0, transform: 'translate(-50%, 14px)' },
    { opacity: 1, transform: 'translate(-50%, 0)' },
  ], { duration: 280, easing: 'cubic-bezier(0.2,0.7,0.2,1)' });
}
