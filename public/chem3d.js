// ============================================================================
// OKULUM — 3D KİMYA LABORATUVARI (birinci şahıs)
// Gezin: W A S D / ok tuşları. Bakış: sürükleyin. Etkileşim: tıklayın. Q: elindekini bırak.
// Önce koruyucu ekipmanı (eldiven, gözlük, önlük) raftan/askıdan alıp giyin.
// Makineler: Manyetik Karıştırıcı/Isıtıcı, Dijital pH Metre, Santrifüj,
// UV-Vis Spektrofotometre, Damıtma & Soğutucu Ünitesi, Çeker Aspiratör, Evye.
// Kurallar ve veriler: public/chemistry.js
// ============================================================================

import * as THREE from 'three';
import { titrationState } from './titration.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  SUBSTANCES, ELEMENTS, elementLayout, ensureElementSubstance,
  applicableReactions, stepTemperature, doseRate, requiredPpe, missingPpe, elementInfo, itemMass, productsFor,
  POUR_AMOUNT, CAPACITY_ML, fillFraction, amountsMixture,
  flameEmissionFor, tubePhaseVisual, latestReactionSummary,
} from './chemistry.js';

const SHELF_KEYS = [
  'su', 'asit', 'baz', 'fenolftalein', 'evrensel_indikator', 'etanol', 'yag', 'permanganat', 'bakir_sulfat', 'gumus_nitrat', 'potasyum_iyodur',
  'demir3_klorur', 'tiyosiyanat', 'hidrojen_peroksit', 'sirke', 'amonyak', 'lityum_klorur', 'toz', 'tuz', 'efervesan', 'kabartma_tozu', 'kalsiyum_karbonat',
  'cinko_toz', 'kagit', 'kibrit', 'tripod', 'termometre', 'tup', 'pipet', 'buret', 'balon', 'cimbiz', 'radyasyon',
];
const PPE_KEYS = ['eldiven', 'gozluk', 'onluk'];
const ICONS = {
  pipet: '💉', buret: '🧪', balon: '⚗️', etanol: '🍶', yag: '🫒', permanganat: '🟣', bakir_sulfat: '🔵',
  cinko_toz: '⚙️', kalsiyum_karbonat: '🦴', gumus_nitrat: '🥈', potasyum_iyodur: '🟡', demir3_klorur: '🟠',
  tiyosiyanat: '🩸', hidrojen_peroksit: '🫧', kabartma_tozu: '🧂', sirke: '🍋', amonyak: '💨',
  lityum_klorur: '🔥', evrensel_indikator: '🌈',
  su: '💧', asit: '🧪', baz: '🧫', fenolftalein: '🩷', toz: '⚪', tuz: '🧂', efervesan: '💊', kagit: '📄',
  kibrit: '🔥', tripod: '🔺', termometre: '🌡️', tup: '🧪', cimbiz: '🥢', radyasyon: '☢️',
  eldiven: '🧤', gozluk: '🥽', onluk: '🥼',
};
export const CHEM3D_MATERIALS = [...SHELF_KEYS, ...PPE_KEYS].map(key => ({ key, name: SUBSTANCES[key].name, icon: ICONS[key] || '🧪', color: SUBSTANCES[key].color, tool: Boolean(SUBSTANCES[key].tool), kind: SUBSTANCES[key].kind || 'tool', formula: SUBSTANCES[key].formula || '' }));

const TOP = 0.9;
const TABLE = { hx: 2.65, hz: 0.94 };
const LEFT_BENCH = { x: -5.95, z: -0.3, hx: 0.72, hz: 1.85 };
const RIGHT_BENCH = { x: 5.95, z: -0.3, hx: 0.72, hz: 1.85 };
const BURNER_POS = [0, 0.04];
const HEAT_RANGE = 0.30;
const STIRRER_POS = [-1.08, 0.40];
const PH_POS = [1.08, 0.40];
const CENTRIFUGE_POS = [5.95, -1.15];
const SPECTRO_POS = [5.95, 0.78];
const DISTILLER_POS = [-5.95, -1.15];
const EXTRACTOR_POS = [-5.95, 0.78];
const SINK_POS = [-6.2, -4.95];
const TUBE_START = [[-1.65, -0.34], [1.65, -0.34], [0, -0.52]];
const MAX_TUBES = 5;
const CONTENT_H = 0.36;
const MAX_PARTICLES = 460;
const MAX_CONTENTS = 3;
const SHELF_COLS = 11;
const SHELF_Y = [1.10, 1.48, 1.86];
const SHELF_X = Array.from({ length: SHELF_COLS }, (_, i) => Number(((i - 5) * 0.94).toFixed(2)));
const SHELF_Z = -5.45;
const PLAYER_SPEED = 2.6;
const ROOM = { minX: -7.1, maxX: 7.1, minZ: -4.95, maxZ: 7.2 };
const BOX_POS = [2.05, 0.40];
const BOX_ITEMS = ['Ra', 'U', 'Po', 'Th'];
const FX = {
  steam: { color: 0xffffff, rate: 18, vy: 0.9, spread: 0.08, life: 2.0, y: 0.42 },
  bubbles: { color: 0xcfefff, rate: 24, vy: 0.5, spread: 0.06, life: 0.9, y: 0.05 },
  smoke: { color: 0x666666, rate: 14, vy: 0.25, spread: 0.1, life: 1.6, y: 0.42 },
};

const CAM_PRESETS = {
  bench: { x: 0, z: 3.75, yaw: 0, pitch: -0.11, label: 'Ana tezgah' },
  overview: { x: 0, z: 5.55, yaw: 0, pitch: -0.22, label: 'Genel bakış' },
  shelves: { x: 0, z: -2.45, yaw: 0, pitch: 0.02, label: 'Reaktif rafları' },
  machines_l: { x: -3.25, z: 0.75, yaw: 1.25, pitch: -0.16, label: 'Damıtma & Aspiratör' },
  machines_r: { x: 3.25, z: 0.75, yaw: -1.25, pitch: -0.16, label: 'Santrifüj & Spektro' },
  board: { x: -2.35, z: -0.3, yaw: Math.PI / 2, pitch: -0.02, label: 'Periyodik tablo' },
  ppe: { x: 4.55, z: -0.3, yaw: -Math.PI / 2, pitch: -0.04, label: 'Güvenlik askısı' },
};

// Cihaza göre kalite: telefon ve zayıf donanımda piksel oranı ve gölge düşürülür
export function chem3dQuality() {
  const narrow = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 760px)').matches;
  const cores = typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
  const memory = typeof navigator !== 'undefined' ? navigator.deviceMemory || 4 : 4;
  const low = narrow || cores <= 4 || memory <= 2;
  return low
    ? { low: true, pixelRatio: 1, shadows: false, shadowSize: 512 }
    : { low: false, pixelRatio: Math.min(window.devicePixelRatio || 1, 2), shadows: true, shadowSize: 1024 };
}

export function initChem3d(containerId, { onStatus = () => {} } = {}) {
  const quality = chem3dQuality();
  const container = document.getElementById(containerId);
  if (!container) return null;
  const width = () => Math.max(container.clientWidth, 1);
  const height = () => Math.max(container.clientHeight, 1);

  // ---------- Sahne, kamera, render ----------
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xdbe5e8);
  if (THREE.FogExp2) scene.fog = new THREE.FogExp2(0xdbe5e8, 0.016);
  const camera = new THREE.PerspectiveCamera(66, width() / height(), 0.05, 42);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  const gl = renderer.getContext?.();
  const glRendererName = gl ? String(gl.getParameter(gl.RENDERER) || '') : '';
  const softwareGl = /SwiftShader|llvmpipe|Software/i.test(glRendererName);
  renderer.setPixelRatio(softwareGl ? 1 : quality.pixelRatio);
  renderer.setSize(width(), height());
  renderer.shadowMap.enabled = !softwareGl && quality.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.style.cursor = 'crosshair';
  container.appendChild(renderer.domElement);

  const hud = document.createElement('div');
  hud.className = 'chem3d-hud';
  hud.innerHTML = '<div class="chem3d-pad" data-pad><button type="button" data-k="w">▲</button><div class="chem3d-pad-row"><button type="button" data-k="a">◀</button><button type="button" data-k="s">▼</button><button type="button" data-k="d">▶</button></div></div><div class="chem3d-cross">+</div><div class="chem3d-held" data-held></div><div class="chem3d-msg-hud" data-msg></div><div class="chem3d-hint" data-hint></div>'
    + '<div class="chem3d-lcd" data-lcd hidden><div class="chem3d-lcd-title" data-lcd-title>Ölçüm</div><div class="chem3d-lcd-val" data-lcd-val>—</div><div class="chem3d-lcd-info" data-lcd-info></div></div>';
  container.appendChild(hud);
  const hintEl = hud.querySelector('[data-hint]');
  const msgEl = hud.querySelector('[data-msg]');
  const heldEl = hud.querySelector('[data-held]');
  const lcd = hud.querySelector('[data-lcd]');
  const lcdTitle = hud.querySelector('[data-lcd-title]');
  const lcdVal = hud.querySelector('[data-lcd-val]');
  const lcdInfo = hud.querySelector('[data-lcd-info]');
  const keys = new Set();
  const padKeys = new Map();
  hud.querySelectorAll('[data-pad] button').forEach(btn => {
    const k = btn.dataset.k;
    const down = e => { e.preventDefault(); keys.add(k); btn.setPointerCapture?.(e.pointerId); };
    const up = () => keys.delete(k);
    btn.addEventListener('pointerdown', down);
    btn.addEventListener('pointerup', up);
    btn.addEventListener('pointercancel', up);
    btn.addEventListener('pointerleave', up);
    padKeys.set(btn, { down, up });
  });

  // ---------- Işık ----------
  scene.add(new THREE.HemisphereLight(0xf6fbfa, 0x867c72, 0.92));
  const sun = new THREE.DirectionalLight(0xfff9f0, 0.9);
  sun.position.set(4.2, 7.2, 5.2);
  sun.castShadow = !softwareGl && quality.shadows;
  sun.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.025;
  if (sun.shadow.camera) {
    sun.shadow.camera.left = -10.5;
    sun.shadow.camera.right = 10.5;
    sun.shadow.camera.top = 10.5;
    sun.shadow.camera.bottom = -10.5;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 28;
    sun.shadow.camera.updateProjectionMatrix?.();
  }
  scene.add(sun);
  const shelfLight = new THREE.PointLight(0xfff8ed, 1.0, 11.0);
  shelfLight.position.set(0, 2.85, -4.1);
  scene.add(shelfLight);
  const wingLightL = new THREE.PointLight(0xb2ebf2, 0.65, 8.5);
  wingLightL.position.set(-5.95, 2.85, -0.3);
  scene.add(wingLightL);
  const wingLightR = new THREE.PointLight(0xdcedc8, 0.65, 8.5);
  wingLightR.position.set(5.95, 2.85, -0.3);
  scene.add(wingLightR);
  const flameLight = new THREE.PointLight(0xff8a2b, 0, 2.4);
  scene.add(flameLight);
  const blastLight = new THREE.PointLight(0xffb060, 0, 4.5);
  blastLight.position.set(0, TOP + 0.4, 0);
  scene.add(blastLight);

  // ---------- Dokular ve yardımcılar ----------
  const extraTextures = [];
  const maxAniso = Math.min(8, renderer.capabilities?.getMaxAnisotropy?.() || 4);
  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.78, ...extra });
  const canvasTex = (size, paint, repeat = 1) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    paint(c.getContext('2d'), size);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = maxAniso;
    extraTextures.push(t);
    return t;
  };
  const makeScreenPanel = (w, h, bg = '#0f1b17') => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    extraTextures.push(tex);
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    const draw = (title, value, accent = '#82f5b1', sub = '') => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 256, 128);
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 4;
      ctx.strokeRect(4, 4, 248, 120);
      ctx.fillStyle = 'rgba(220,245,232,0.72)';
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(title, 16, 30);
      ctx.fillStyle = accent;
      ctx.font = 'bold 42px ui-monospace, monospace';
      ctx.fillText(value, 16, 82);
      if (sub) {
        ctx.fillStyle = 'rgba(220,245,232,0.78)';
        ctx.font = '18px system-ui, sans-serif';
        ctx.fillText(sub, 16, 110);
      }
      tex.needsUpdate = true;
    };
    return { mesh, draw };
  };

  const SHELF_META = {
    su: { f: 'H₂O', n: 'Saf Su', band: '#2980b9' },
    asit: { f: 'HCl', n: 'Hidroklorik Asit', band: '#d32f2f', cap: 0xc62828 },
    baz: { f: 'NaOH', n: 'Sodyum Hidroksit', band: '#3949ab', cap: 0x283593 },
    fenolftalein: { f: 'Ind.', n: 'Fenolftalein', band: '#c2185b' },
    evrensel_indikator: { f: 'pH 1-14', n: 'Evrensel İndikatör', band: '#16a34a' },
    etanol: { f: 'C₂H₅OH', n: 'Etanol', band: '#00897b' },
    yag: { f: 'YAĞ', n: 'Zeytinyağı', band: '#d4a017' },
    permanganat: { f: 'KMnO₄', n: 'K. Permanganat', band: '#7b1fa2', amber: true },
    bakir_sulfat: { f: 'CuSO₄', n: 'Bakır(II) Sülfat', band: '#1976d2' },
    gumus_nitrat: { f: 'AgNO₃', n: 'Gümüş Nitrat', band: '#455a64', amber: true },
    potasyum_iyodur: { f: 'KI', n: 'Potasyum İyodür', band: '#ef6c00', amber: true },
    demir3_klorur: { f: 'FeCl₃', n: 'Demir(III) Klorür', band: '#d84315', amber: true },
    tiyosiyanat: { f: 'KSCN', n: 'P. Tiyosiyanat', band: '#b71c1c' },
    hidrojen_peroksit: { f: 'H₂O₂', n: 'H. Peroksit (%6)', band: '#0288d1', amber: true },
    sirke: { f: 'CH₃COOH', n: 'Asetik Asit', band: '#e65100', cap: 0xbf360c },
    amonyak: { f: 'NH₃', n: 'Amonyak (1 M)', band: '#1565c0', cap: 0x1565c0 },
    lityum_klorur: { f: 'LiCl', n: 'Lityum Klorür', band: '#e11d48' },
    toz: { f: 'C₁₂H₂₂O₁₁', n: 'Şeker Tozu', band: '#546e7a' },
    tuz: { f: 'NaCl', n: 'Sofra Tuzu', band: '#455a64' },
    efervesan: { f: 'NaHCO₃+', n: 'Efervesan Tablet', band: '#f9a825' },
    kabartma_tozu: { f: 'NaHCO₃', n: 'S. Bikarbonat', band: '#00838f' },
    kalsiyum_karbonat: { f: 'CaCO₃', n: 'Kireç Tozu', band: '#6d4c41' },
    cinko_toz: { f: 'Zn', n: 'Çinko Tozu', band: '#37474f' },
    kagit: { f: 'FİLTRE', n: 'Süzgeç Kağıdı', band: '#558b2f' },
    kibrit: { f: 'ATEŞ', n: 'Piezo Çakmak', band: '#c62828' },
    tripod: { f: 'ISITMA', n: 'Üçayak & Tel', band: '#546e7a' },
    termometre: { f: 'IR °C', n: 'Lazer Termometre', band: '#f59e0b' },
    tup: { f: 'CAM', n: 'Deney Tüpü', band: '#0277bd' },
    pipet: { f: '5 mL', n: 'Dereceli Pipet', band: '#00897b' },
    buret: { f: '1 mL', n: 'Titrasyon Büreti', band: '#00695c' },
    balon: { f: 'BALON', n: 'Cam Balon', band: '#2e7d32' },
    cimbiz: { f: 'MAŞA', n: 'Krozet Cımbızı', band: '#455a64' },
    radyasyon: { f: 'µSv/h', n: 'Geiger Ölçer', band: '#e65100' },
  };
  const chemMeta = key => {
    const s = SUBSTANCES[key] ?? {};
    const m = SHELF_META[key];
    if (m) return m;
    const f = s.formula && s.formula !== '—' ? s.formula.split(' ')[0] : 'ELM';
    return { f, n: (s.name || key).slice(0, 18), band: '#1b6b50' };
  };
  const plaqueTexCache = new Map();
  const makeShelfPlaqueTex = key => {
    if (plaqueTexCache.has(key)) return plaqueTexCache.get(key);
    const meta = chemMeta(key);
    const s = SUBSTANCES[key] ?? {};
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#13221c';
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = '#315948';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 508, 92);
    ctx.fillStyle = meta.band || '#1b6b50';
    ctx.fillRect(6, 6, 12, 84);
    const dotHex = `#${((s.color ?? 0x82f5b1) >>> 0).toString(16).padStart(6, '0')}`;
    ctx.fillStyle = dotHex;
    ctx.beginPath();
    ctx.arc(38, 48, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#8ef5c0';
    ctx.font = 'bold 28px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(meta.f, 58, 39);
    ctx.fillStyle = '#f4fbf7';
    ctx.font = '700 25px system-ui, sans-serif';
    ctx.fillText(meta.n, 58, 76);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    extraTextures.push(tex);
    plaqueTexCache.set(key, tex);
    return tex;
  };
  const bottleLabelCache = new Map();
  const makeBottleLabelTex = key => {
    if (bottleLabelCache.has(key)) return bottleLabelCache.get(key);
    const meta = chemMeta(key);
    const s = SUBSTANCES[key] ?? {};
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#f8faf8';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = meta.band || '#1b6b50';
    ctx.fillRect(0, 0, 256, 22);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OKULUM REAKTİF', 128, 16);
    ctx.strokeStyle = '#22332c';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 252, 124);
    ctx.fillStyle = '#12221b';
    ctx.font = 'bold 34px ui-monospace, monospace';
    ctx.fillText(meta.f, 128, 62);
    ctx.fillStyle = '#2c4239';
    ctx.font = '600 18px system-ui, sans-serif';
    ctx.fillText(meta.n.slice(0, 20), 128, 92);
    ctx.fillStyle = '#5c7066';
    ctx.font = '13px system-ui, sans-serif';
    const conc = s.formula && s.formula !== '—' ? s.formula : (s.kind === 'solid' ? 'Katı Reaktif' : 'Çözelti');
    ctx.fillText(conc.slice(0, 24), 128, 114);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAniso;
    extraTextures.push(tex);
    bottleLabelCache.set(key, tex);
    return tex;
  };

  const woodTex = canvasTex(512, (g, s) => {
    g.fillStyle = '#a87449';
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 220; i += 1) {
      g.strokeStyle = `rgba(75,40,16,${0.06 + Math.random() * 0.1})`;
      g.lineWidth = 0.7 + Math.random() * 1.5;
      const y = Math.random() * s;
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(s * 0.3, y + (Math.random() - 0.5) * 14, s * 0.7, y + (Math.random() - 0.5) * 14, s, y);
      g.stroke();
    }
  });
  const tileTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#e7e5df';
    g.fillRect(0, 0, s, s);
    g.strokeStyle = '#c5bfb4';
    g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, s - 3, s - 3);
    g.fillStyle = 'rgba(27,107,80,0.035)';
    g.fillRect(6, 6, s / 2 - 8, s / 2 - 8);
  }, 6);
  const backsplashTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#e2ede7';
    g.fillRect(0, 0, s, s);
    g.strokeStyle = '#b9ccc2';
    g.lineWidth = 3;
    for (let y = 0; y < s; y += 64) {
      for (let x = 0; x < s; x += 128) {
        const ox = ((y / 64) % 2) * 64;
        g.strokeRect((x + ox) % s, y, 128, 64);
      }
    }
  }, 5);
  const plasterTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#edf2ef';
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < s * 1.5; i += 1) { g.fillStyle = `rgba(70,90,80,${Math.random() * 0.03})`; g.fillRect(Math.random() * s, Math.random() * s, 2, 2); }
  }, 3);
  const epoxyTex = canvasTex(256, (g, s) => {
    g.fillStyle = '#243036';
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 400; i += 1) {
      g.fillStyle = i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
      g.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
  }, 2);
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.52 });
  const plasterMat = new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.94 });
  const floorMat = new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.34 });
  const epoxyMat = new THREE.MeshStandardMaterial({ map: epoxyTex, roughness: 0.28, metalness: 0.08 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xb6c2c9, metalness: 0.78, roughness: 0.26 });
  const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x313c42, metalness: 0.65, roughness: 0.38 });
  const labWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f7f5, roughness: 0.36, metalness: 0.06 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a449, metalness: 0.82, roughness: 0.28 });
  const roundedBox = (w, h, d) => new RoundedBoxGeometry(w, h, d, 3, Math.min(0.02, Math.min(w, h, d) / 3));
  const addMesh = (geo, mat, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const addBox = (w, h, d, x, y, z, mat, parent = scene) => addMesh(roundedBox(w, h, d), typeof mat === 'number' ? std(mat) : mat, x, y, z, parent);
  const lathe = pts => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.04, transparent: true, opacity: 0.26, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false });
  const amberGlassMat = new THREE.MeshPhysicalMaterial({ color: 0xc27722, roughness: 0.08, transparent: true, opacity: 0.56, clearcoat: 1, clearcoatRoughness: 0.08, side: THREE.DoubleSide, depthWrite: false });

  // Dinamik elde tutulan alet referansları (lazer termometre ekran/namlu, cımbız örneği, pipet/büret sıvısı)
  let heldThermoScreen = null;
  let heldThermoMuzzle = null;
  let heldGeigerScreen = null;
  let heldTongsSampleMesh = null;
  let heldDispenseFill = null;

  // ---------- Eşya modelleri (raf, el ve elde tutulan) ----------
  const itemModel = (key, forHand = false) => {
    const s = SUBSTANCES[key] ?? {};
    const meta = chemMeta(key);
    const g = new THREE.Group();
    if (!s.tool && s.kind === 'liquid') {
      const bottleGlass = meta.amber ? amberGlassMat : glassMat;
      g.add(new THREE.Mesh(lathe([[0, -0.12], [0.065, -0.12], [0.07, -0.1], [0.07, 0.035], [0, 0.035]]), new THREE.MeshPhysicalMaterial({ color: s.color, roughness: 0.14, transparent: true, opacity: 0.86 })));
      g.add(new THREE.Mesh(lathe([[0, -0.13], [0.07, -0.13], [0.078, -0.115], [0.078, 0.055], [0.036, 0.088], [0.03, 0.12], [0.03, 0.14], [0, 0.14]]), bottleGlass));
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.035, 0.012, 20), std(meta.cap ?? 0x263238, { roughness: 0.4 }));
      collar.position.y = 0.135;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.042, 20), std(meta.cap ?? 0x263238, { roughness: 0.42 }));
      cap.position.y = 0.162;
      const lbl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0805, 0.0805, 0.11, 24, 1, true, -0.95, 1.9),
        new THREE.MeshStandardMaterial({ map: makeBottleLabelTex(key), roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
      );
      lbl.position.y = -0.032;
      g.add(collar, cap, lbl);
      return g;
    }
    if (!s.tool && key !== 'kagit') {
      // Geniş ağızlı cam katı reaktif kavanozu + görünür toz/kristal + kapak + ön etiket
      const jarGlass = glassMat;
      addMesh(new THREE.CylinderGeometry(0.052, 0.052, 0.078, 20), std(s.color ?? 0xe8e8e8, { roughness: 0.72 }), 0, 0.045, 0, g);
      g.add(new THREE.Mesh(lathe([[0, 0], [0.054, 0], [0.06, 0.012], [0.06, 0.11], [0.048, 0.128], [0.048, 0.145], [0, 0.145]]), jarGlass));
      addMesh(new THREE.CylinderGeometry(0.051, 0.051, 0.032, 20), darkMetalMat, 0, 0.156, 0, g);
      const jLbl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.062, 0.062, 0.082, 20, 1, true, -0.9, 1.8),
        new THREE.MeshStandardMaterial({ map: makeBottleLabelTex(key), roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
      );
      jLbl.position.y = 0.062;
      g.add(jLbl);
      return g;
    }
    const metal = new THREE.MeshStandardMaterial({ color: 0x7b8891, metalness: 0.75, roughness: 0.34 });
    switch (key) {
      case 'kagit': {
        addMesh(roundedBox(0.15, 0.042, 0.12), std(0xf2f5f3, { roughness: 0.5 }), 0, 0.021, 0, g);
        addMesh(roundedBox(0.152, 0.01, 0.122), std(0x1b6b50, { roughness: 0.45 }), 0, 0.042, 0, g);
        addMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.006, 24), std(0xffffff, { roughness: 0.85 }), 0, 0.05, 0, g);
        break;
      }
      case 'kibrit': {
        // Piezo uzun namlulu laboratuvar ateşleyici
        addMesh(roundedBox(0.042, 0.036, 0.15), std(0xc62828, { roughness: 0.42 }), 0, 0.024, 0.04, g);
        addMesh(roundedBox(0.026, 0.024, 0.04), darkMetalMat, 0, 0.016, 0.01, g);
        addMesh(new THREE.CylinderGeometry(0.009, 0.011, 0.15, 12), steelMat, 0, 0.028, -0.09, g).rotation.x = Math.PI / 2;
        addMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 12), brassMat, 0, 0.028, -0.165, g).rotation.x = Math.PI / 2;
        break;
      }
      case 'tripod': {
        for (let k = 0; k < 3; k += 1) {
          const a = (k / 3) * Math.PI * 2;
          const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), metal);
          leg.position.set(Math.cos(a) * 0.2, 0.25, Math.sin(a) * 0.2);
          leg.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18);
          g.add(leg);
        }
        const r = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.01, 8, 36), metal);
        r.rotation.x = Math.PI / 2;
        r.position.y = 0.5;
        const gz = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44, 12, 12), new THREE.MeshBasicMaterial({ color: 0x8e8e8e, wireframe: true }));
        gz.rotation.x = -Math.PI / 2;
        gz.position.y = 0.5;
        g.add(r, gz);
        break;
      }
      case 'termometre': {
        // Ergonomik tabanca tipi Kızılötesi Lazer Termometre (9 parça + arka OLED ekran + namlu işaretçisi)
        const gunGroup = new THREE.Group();
        const bodyYellow = std(0xf59e0b, { roughness: 0.36, metalness: 0.12 });
        const gripRubber = std(0x1f2a30, { roughness: 0.72 });
        const triggerRed = std(0xe53935, { roughness: 0.4 });
        // Taban / tutamak (hafif açılı)
        const handle = addMesh(roundedBox(0.042, 0.135, 0.052), gripRubber, 0, 0.068, 0.025, gunGroup);
        handle.rotation.x = 0.24;
        addMesh(roundedBox(0.046, 0.016, 0.058), darkMetalMat, 0, 0.008, 0.042, gunGroup);
        // Tetik
        const trig = addMesh(roundedBox(0.016, 0.038, 0.024), triggerRed, 0, 0.105, -0.018, gunGroup);
        trig.rotation.x = 0.3;
        // Üst gövde & sarı koruyucu kapak
        addMesh(roundedBox(0.062, 0.062, 0.155), bodyYellow, 0, 0.158, -0.022, gunGroup);
        addMesh(roundedBox(0.054, 0.032, 0.12), darkMetalMat, 0, 0.142, -0.024, gunGroup);
        // Ön optik namlu, IR Fresnel lens ve lazer diyotu
        addMesh(new THREE.CylinderGeometry(0.026, 0.028, 0.024, 18), darkMetalMat, 0, 0.162, -0.108, gunGroup).rotation.x = Math.PI / 2;
        addMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 16), std(0x4fc3f7, { roughness: 0.1, metalness: 0.4 }), 0, 0.156, -0.121, gunGroup).rotation.x = Math.PI / 2;
        addMesh(new THREE.SphereGeometry(0.006, 10, 10), new THREE.MeshBasicMaterial({ color: 0xff2b2b }), 0, 0.178, -0.121, gunGroup);
        // Arka eğimli dijital OLED ekran
        addMesh(roundedBox(0.064, 0.052, 0.018), darkMetalMat, 0, 0.164, 0.062, gunGroup).rotation.x = -0.32;
        const tScreen = makeScreenPanel(0.054, 0.038, '#081512');
        tScreen.draw('LAZER IR', '— °C', '#86f5bf', 'Nişan alın');
        tScreen.mesh.position.set(0, 0.166, 0.0725);
        tScreen.mesh.rotation.x = -0.32;
        gunGroup.add(tScreen.mesh);
        // Namlu ucu işaretçisi
        const muzzle = new THREE.Group();
        muzzle.position.set(0, 0.178, -0.125);
        gunGroup.add(muzzle);
        if (!forHand) gunGroup.rotation.y = 0.62;
        if (forHand) {
          heldThermoScreen = tScreen;
          heldThermoMuzzle = muzzle;
        }
        g.add(gunGroup);
        break;
      }
      case 'tup':
        g.add(new THREE.Mesh(lathe([[0, -0.2], [0.1, -0.2], [0.126, -0.19], [0.13, -0.17], [0.13, 0.19], [0.136, 0.2], [0.138, 0.21]]), glassMat));
        break;
      case 'cimbiz': {
        // Krozet maşası / paslanmaz çelik cımbız
        const c1 = addMesh(roundedBox(0.011, 0.012, 0.25), steelMat, -0.014, 0.02, -0.02, g);
        c1.rotation.y = -0.06;
        const c2 = addMesh(roundedBox(0.011, 0.012, 0.25), steelMat, 0.014, 0.02, -0.02, g);
        c2.rotation.y = 0.06;
        addMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), brassMat, 0, 0.02, 0.02, g);
        const h1 = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 8, 18), steelMat);
        h1.rotation.x = Math.PI / 2; h1.position.set(-0.022, 0.02, 0.11);
        const h2 = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 8, 18), steelMat);
        h2.rotation.x = Math.PI / 2; h2.position.set(0.022, 0.02, 0.11);
        g.add(h1, h2);
        if (forHand) {
          const sampleCube = addMesh(roundedBox(0.036, 0.036, 0.036), std(0xffd600, { emissive: 0x554400 }), 0, 0.02, -0.145, g);
          sampleCube.visible = Boolean(tongsSample);
          heldTongsSampleMesh = sampleCube;
        }
        break;
      }
      case 'radyasyon': {
        // Geiger-Müller Sayaç + LCD Ekran + Trefoil Rozet + El Probu
        addMesh(roundedBox(0.15, 0.068, 0.115), std(0xf59e0b, { roughness: 0.42 }), 0, 0.036, 0.01, g);
        addMesh(roundedBox(0.158, 0.022, 0.122), darkMetalMat, 0, 0.012, 0.01, g);
        const gScreen = makeScreenPanel(0.105, 0.048, '#0b1812');
        gScreen.draw('GEIGER', '0.12 µSv', '#ffe066', 'İzleniyor');
        gScreen.mesh.position.set(-0.015, 0.072, 0.012);
        gScreen.mesh.rotation.x = -Math.PI / 2 + 0.12;
        g.add(gScreen.mesh);
        addMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.01, 16), std(0xffd600), 0.052, 0.071, 0.03, g);
        addMesh(new THREE.CylinderGeometry(0.013, 0.015, 0.16, 12), darkMetalMat, 0.095, 0.042, -0.02, g).rotation.x = Math.PI / 2;
        addMesh(new THREE.CylinderGeometry(0.017, 0.017, 0.03, 14), steelMat, 0.095, 0.042, -0.105, g).rotation.x = Math.PI / 2;
        if (forHand) heldGeigerScreen = gScreen;
        break;
      }
      case 'tarti': {
        addMesh(roundedBox(0.22, 0.028, 0.18), labWhiteMat, 0, 0.014, 0, g);
        addMesh(roundedBox(0.14, 0.008, 0.11), steelMat, 0, 0.03, -0.015, g);
        addMesh(roundedBox(0.11, 0.012, 0.036), darkMetalMat, 0, 0.028, 0.062, g);
        break;
      }
      case 'pipet': {
        addMesh(new THREE.CylinderGeometry(0.012, 0.005, 0.30, 12), glassMat, 0, 0.16, 0, g);
        addMesh(new THREE.SphereGeometry(0.024, 14, 14), std(0x1e88e5, { roughness: 0.45 }), 0, 0.33, 0, g);
        addMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.018, 12), darkMetalMat, 0, 0.305, 0, g);
        for (let t = 0; t < 4; t += 1) {
          addMesh(new THREE.BoxGeometry(0.016, 0.002, 0.002), new THREE.MeshBasicMaterial({ color: 0xe3f2fd }), 0.009, 0.11 + t * 0.042, 0, g);
        }
        const pFill = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0085, 0.004, 0.16, 10),
          new THREE.MeshPhysicalMaterial({ color: 0x4a90e2, roughness: 0.15, transparent: true, opacity: 0.85 })
        );
        pFill.position.y = 0.11;
        pFill.visible = false;
        g.add(pFill);
        if (forHand) heldDispenseFill = pFill;
        break;
      }
      case 'buret': {
        addMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 14), glassMat, 0, 0.2, 0, g);
        addMesh(new THREE.CylinderGeometry(0.019, 0.014, 0.024, 12), std(0x00897b, { roughness: 0.38 }), 0, 0.06, 0, g);
        addMesh(roundedBox(0.045, 0.01, 0.01), std(0x00897b), 0.012, 0.06, 0.014, g);
        addMesh(new THREE.CylinderGeometry(0.004, 0.0025, 0.06, 8), glassMat, 0, 0.02, 0, g);
        for (let t = 0; t < 6; t += 1) {
          addMesh(new THREE.BoxGeometry(0.018, 0.002, 0.002), new THREE.MeshBasicMaterial({ color: 0xcfd8dc }), 0.011, 0.1 + t * 0.044, 0, g);
        }
        const bFill = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0105, 0.0105, 0.22, 10),
          new THREE.MeshPhysicalMaterial({ color: 0x4a90e2, roughness: 0.15, transparent: true, opacity: 0.85 })
        );
        bFill.position.y = 0.19;
        bFill.visible = false;
        g.add(bFill);
        if (forHand) heldDispenseFill = bFill;
        break;
      }
      case 'balon':
        g.add(new THREE.Mesh(lathe([[0, -0.2], [0.12, -0.2], [0.16, -0.1], [0.17, 0], [0.08, 0.08], [0.07, 0.2], [0.075, 0.22]]), glassMat));
        break;
      default:
        addMesh(roundedBox(0.12, 0.06, 0.08), std(s.color ?? 0xcccccc), 0, 0.03, 0, g);
    }
    return g;
  };

  // ---------- Mimari Laboratuvar Odası (16.4 × 14.4 m ferah laboratuvar) ----------
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16.8, 14.8), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1.2);
  floor.receiveShadow = true;
  scene.add(floor);
  addBox(16.8, 4.25, 0.14, 0, 2.125, -6.05, plasterMat);
  addBox(0.14, 4.25, 14.8, -8.2, 2.125, 1.2, plasterMat);
  addBox(0.14, 4.25, 14.8, 8.2, 2.125, 1.2, plasterMat);
  addBox(16.8, 0.14, 14.8, 0, 4.25, 1.2, plasterMat);
  // Duvar süpürgelikleri
  addBox(16.6, 0.14, 0.04, 0, 0.07, -5.96, darkMetalMat);
  addBox(0.04, 0.14, 14.6, -8.11, 0.07, 1.2, darkMetalMat);
  addBox(0.04, 0.14, 14.6, 8.11, 0.07, 1.2, darkMetalMat);

  // Panoramik üst gün ışığı laboratuvar pencereleri (yan duvarların üst bandı)
  const buildLabWindow = (wx, wz, side) => {
    const wg = new THREE.Group();
    wg.position.set(wx, 3.12, wz);
    wg.rotation.y = side * Math.PI / 2;
    addBox(2.6, 1.28, 0.06, 0, 0, 0, darkMetalMat, wg);
    const skyCanvas = document.createElement('canvas');
    skyCanvas.width = 256;
    skyCanvas.height = 128;
    const sc = skyCanvas.getContext('2d');
    const grad = sc.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#a9daf7');
    grad.addColorStop(1, '#f0f8ff');
    sc.fillStyle = grad;
    sc.fillRect(0, 0, 256, 128);
    const skyTex = new THREE.CanvasTexture(skyCanvas);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    extraTextures.push(skyTex);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(2.44, 1.12), new THREE.MeshBasicMaterial({ map: skyTex }));
    pane.position.z = 0.035;
    wg.add(pane);
    [-0.8, 0, 0.8].forEach(mx => addBox(0.04, 1.14, 0.03, mx, 0, 0.04, darkMetalMat, wg));
    addBox(2.46, 0.04, 0.03, 0, 0.04, 0.04, darkMetalMat, wg);
    scene.add(wg);
  };
  buildLabWindow(-8.08, 4.35, 1);
  buildLabWindow(8.08, 4.35, -1);
  buildLabWindow(8.08, -3.55, -1);

  // Tavan LED armatürleri (geniş salon için homojen aydınlatma)
  [-4.6, 0, 4.6].forEach(lx => {
    [-2.3, 1.9].forEach(lz => {
      addBox(0.28, 0.04, 2.6, lx, 4.14, lz, darkMetalMat);
      addMesh(new THREE.PlaneGeometry(0.22, 2.5), new THREE.MeshBasicMaterial({ color: 0xf6fcf9 }), lx, 4.115, lz).rotation.x = Math.PI / 2;
    });
  });

  // Arka duvar fayans bandı, anlık saat + dijital kronometre, GHS güvenlik posteri & ilk yardım dolabı
  const backsplashMat = new THREE.MeshStandardMaterial({ map: backsplashTex, roughness: 0.24, metalness: 0.04 });
  addBox(12.2, 2.35, 0.03, 0, 1.65, -5.96, backsplashMat);
  // Alüminyum dikey raf dikmeleri
  [-5.35, -1.8, 1.8, 5.35].forEach(ux => {
    addBox(0.045, 2.0, 0.04, ux, 1.68, -5.93, steelMat);
  });

  // Göz hizasında 3 katlı reaktif rafları + bireysel yüksek DPI açılı plaka etiketleri + raf altı LED şeridi
  SHELF_Y.forEach((y, rowIdx) => {
    addBox(10.8, 0.055, 0.56, 0, y, SHELF_Z, woodMat);
    addBox(10.8, 0.018, 0.02, 0, y + 0.04, SHELF_Z + 0.26, steelMat);
    if (rowIdx > 0) {
      addMesh(new THREE.PlaneGeometry(10.4, 0.032), new THREE.MeshBasicMaterial({ color: 0xeafff4 }), 0, y - 0.03, SHELF_Z + 0.14).rotation.x = Math.PI / 2;
    }
    [-5.35, -1.8, 1.8, 5.35].forEach(ux => {
      addBox(0.035, 0.03, 0.52, ux, y - 0.042, SHELF_Z - 0.04, darkMetalMat);
    });
    for (let c = 0; c < SHELF_COLS; c += 1) {
      const k = SHELF_KEYS[rowIdx * SHELF_COLS + c];
      if (!k) continue;
      const plaqueHolder = new THREE.Group();
      plaqueHolder.position.set(SHELF_X[c], y - 0.014, SHELF_Z + 0.294);
      plaqueHolder.rotation.x = -0.18;
      addBox(0.86, 0.198, 0.014, 0, 0, -0.008, darkMetalMat, plaqueHolder);
      const face = new THREE.Mesh(
        new THREE.PlaneGeometry(0.84, 0.185),
        new THREE.MeshBasicMaterial({ map: makeShelfPlaqueTex(k), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
      );
      plaqueHolder.add(face);
      scene.add(plaqueHolder);
    }
  });

  // Gerçek zamanlı analog duvar saati & dijital laboratuvar kronometresi (arka duvar sağ üst)
  const clockCanvas = document.createElement('canvas');
  clockCanvas.width = 256;
  clockCanvas.height = 256;
  const clockCtx = clockCanvas.getContext('2d');
  const clockTex = new THREE.CanvasTexture(clockCanvas);
  clockTex.colorSpace = THREE.SRGBColorSpace;
  clockTex.anisotropy = maxAniso;
  extraTextures.push(clockTex);
  addMesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 32), darkMetalMat, 6.2, 2.95, -5.94).rotation.x = Math.PI / 2;
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.29, 32), new THREE.MeshBasicMaterial({ map: clockTex }));
  clockFace.position.set(6.2, 2.95, -5.915);
  scene.add(clockFace);
  const timerScreen = makeScreenPanel(0.56, 0.22, '#0a1713');
  timerScreen.draw('LAB SÜRESİ', '00:00', '#86f5bf', 'Aktif oturum');
  addBox(0.62, 0.26, 0.04, 6.2, 2.42, -5.94, darkMetalMat);
  timerScreen.mesh.position.set(6.2, 2.42, -5.915);
  scene.add(timerScreen.mesh);
  let lastClockSec = -1;
  const updateWallClock = () => {
    const d = new Date();
    const sec = d.getSeconds();
    if (sec === lastClockSec) return;
    lastClockSec = sec;
    const min = d.getMinutes() + sec / 60;
    const hr = (d.getHours() % 12) + min / 60;
    clockCtx.fillStyle = '#f8fbf9';
    clockCtx.fillRect(0, 0, 256, 256);
    clockCtx.strokeStyle = '#1b6b50';
    clockCtx.lineWidth = 6;
    clockCtx.beginPath(); clockCtx.arc(128, 128, 118, 0, Math.PI * 2); clockCtx.stroke();
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      clockCtx.strokeStyle = '#20322b';
      clockCtx.lineWidth = i % 3 === 0 ? 5 : 2.5;
      clockCtx.beginPath();
      clockCtx.moveTo(128 + Math.cos(a) * 94, 128 + Math.sin(a) * 94);
      clockCtx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
      clockCtx.stroke();
    }
    const drawHand = (ang, len, lw, col) => {
      clockCtx.strokeStyle = col;
      clockCtx.lineWidth = lw;
      clockCtx.lineCap = 'round';
      clockCtx.beginPath();
      clockCtx.moveTo(128, 128);
      clockCtx.lineTo(128 + Math.cos(ang) * len, 128 + Math.sin(ang) * len);
      clockCtx.stroke();
    };
    drawHand((hr / 12) * Math.PI * 2 - Math.PI / 2, 62, 7, '#182420');
    drawHand((min / 60) * Math.PI * 2 - Math.PI / 2, 88, 5, '#1b6b50');
    drawHand((sec / 60) * Math.PI * 2 - Math.PI / 2, 98, 2.5, '#d32f2f');
    clockTex.needsUpdate = true;
    const elapsed = Math.floor(time);
    const mm = String(Math.floor(elapsed / 60)).padStart(2, '0');
    const ss = String(elapsed % 60).padStart(2, '0');
    timerScreen.draw('LAB SÜRESİ', `${mm}:${ss}`, '#86f5bf', 'Çekirdek oturum');
  };

  // Yüksek DPI GHS Güvenlik Posteri & İlk Yardım / Göz Duşu Dolabı
  const posterCanvas = document.createElement('canvas');
  posterCanvas.width = 512;
  posterCanvas.height = 640;
  const pctx = posterCanvas.getContext('2d');
  pctx.fillStyle = '#ffffff';
  pctx.fillRect(0, 0, 512, 640);
  pctx.fillStyle = '#1b6b50';
  pctx.fillRect(0, 0, 512, 86);
  pctx.fillStyle = '#ffffff';
  pctx.font = 'bold 28px system-ui, sans-serif';
  pctx.textAlign = 'center';
  pctx.fillText('LABORATUVAR GÜVENLİK KURALLARI', 256, 52);
  const rules = [
    ['1. KKD Giyin', 'Gözlük, nitril eldiven ve önlük takılı olmadan deney yapmayın.', '#1e88e5'],
    ['2. Asit Seyreltme', 'Her zaman asidi yavaşça suyun üzerine dökün; tersini yapmayın.', '#d32f2f'],
    ['3. Isıtma & Alev', 'Üçayak ve amyant teli kurulu olmadan brülörü çalıştırmayın.', '#ef6c00'],
    ['4. Çeker Aspiratör', 'Gaz, duman veya buhar çıkışında aspiratörü açın.', '#00897b'],
    ['5. Radyoaktif Örnek', 'Radyoaktif kaplara yalnızca krozet cımbızı ile dokunun.', '#f9a825'],
  ];
  rules.forEach(([t, d, col], idx) => {
    const ry = 128 + idx * 96;
    pctx.fillStyle = '#f2f7f4';
    pctx.fillRect(24, ry - 26, 464, 78);
    pctx.fillStyle = col;
    pctx.fillRect(24, ry - 26, 10, 78);
    pctx.fillStyle = '#162720';
    pctx.font = 'bold 22px system-ui, sans-serif';
    pctx.textAlign = 'left';
    pctx.fillText(t, 48, ry + 4);
    pctx.fillStyle = '#486056';
    pctx.font = '16px system-ui, sans-serif';
    pctx.fillText(d.slice(0, 50), 48, ry + 32);
  });
  const posterTex = new THREE.CanvasTexture(posterCanvas);
  posterTex.colorSpace = THREE.SRGBColorSpace;
  posterTex.anisotropy = maxAniso;
  extraTextures.push(posterTex);
  addBox(1.16, 1.44, 0.03, 8.09, 2.05, 2.05, darkMetalMat);
  const posterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 1.35), new THREE.MeshBasicMaterial({ map: posterTex }));
  posterMesh.position.set(8.068, 2.05, 2.05);
  posterMesh.rotation.y = -Math.PI / 2;
  scene.add(posterMesh);

  // Acil İlk Yardım / Göz Duşu Dolabı (Evye üstü)
  addBox(0.58, 0.68, 0.22, SINK_POS[0], 1.78, -5.85, labWhiteMat);
  addBox(0.08, 0.26, 0.02, SINK_POS[0], 1.78, -5.73, std(0x1b6b50));
  addBox(0.26, 0.08, 0.02, SINK_POS[0], 1.78, -5.73, std(0x1b6b50));

  // Ana deney masası: geniş epoksi tezgah + silikon tepkime matı + meşe alt dolaplar + çekmece kulpları
  const buildBench = (cx, cz, hx, hz, cabinets = 3) => {
    addBox(hx * 2, 0.07, hz * 2, cx, TOP - 0.035, cz, epoxyMat);
    addBox(hx * 2 + 0.02, 0.03, hz * 2 + 0.02, cx, TOP - 0.075, cz, woodMat);
    const bodyW = hx * 2 - 0.16;
    const bodyD = hz * 2 - 0.14;
    addBox(bodyW, TOP - 0.14, bodyD, cx, (TOP - 0.14) / 2 + 0.04, cz, woodMat);
    addBox(bodyW - 0.04, 0.06, bodyD - 0.04, cx, 0.03, cz, darkMetalMat);
    const doorW = bodyW / cabinets - 0.04;
    for (let i = 0; i < cabinets; i += 1) {
      const dx = cx - bodyW / 2 + (i + 0.5) * (bodyW / cabinets);
      addBox(doorW, TOP - 0.24, 0.02, dx, (TOP - 0.14) / 2 + 0.04, cz + bodyD / 2 + 0.01, std(0x8d633d, { roughness: 0.55 }));
      addBox(0.12, 0.018, 0.02, dx, TOP - 0.22, cz + bodyD / 2 + 0.026, steelMat);
    }
  };
  buildBench(0, 0, TABLE.hx, TABLE.hz, 6);
  buildBench(LEFT_BENCH.x, LEFT_BENCH.z, LEFT_BENCH.hx, LEFT_BENCH.hz, 4);
  buildBench(RIGHT_BENCH.x, RIGHT_BENCH.z, RIGHT_BENCH.hx, RIGHT_BENCH.hz, 4);

  // Merkez tezgah üstü metrik silikon çalışma matı & gaz vanası tareti
  const matCanvas = document.createElement('canvas');
  matCanvas.width = 1024;
  matCanvas.height = 384;
  const mctx = matCanvas.getContext('2d');
  mctx.fillStyle = '#1d2b30';
  mctx.fillRect(0, 0, 1024, 384);
  mctx.strokeStyle = 'rgba(130, 245, 177, 0.25)';
  mctx.lineWidth = 4;
  mctx.strokeRect(10, 10, 1004, 364);
  mctx.strokeStyle = 'rgba(255, 152, 0, 0.45)';
  mctx.lineWidth = 3;
  mctx.beginPath(); mctx.arc(512, 192, 68, 0, Math.PI * 2); mctx.stroke();
  mctx.fillStyle = 'rgba(220, 242, 232, 0.42)';
  mctx.font = 'bold 18px system-ui, sans-serif';
  mctx.textAlign = 'center';
  mctx.fillText('ISITMA VE TEPKİME ALANI', 512, 342);
  for (let gx = 40; gx <= 984; gx += 32) {
    mctx.fillStyle = gx % 128 === 0 ? 'rgba(130,245,177,0.45)' : 'rgba(130,245,177,0.2)';
    mctx.fillRect(gx, 360, 2, gx % 128 === 0 ? 16 : 8);
  }
  const benchMatTex = new THREE.CanvasTexture(matCanvas);
  benchMatTex.colorSpace = THREE.SRGBColorSpace;
  benchMatTex.anisotropy = maxAniso;
  extraTextures.push(benchMatTex);
  const workMat = new THREE.Mesh(
    new THREE.PlaneGeometry(3.85, 1.15),
    new THREE.MeshStandardMaterial({ map: benchMatTex, roughness: 0.72, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  );
  workMat.rotation.x = -Math.PI / 2;
  workMat.position.set(0, TOP + 0.002, 0);
  workMat.receiveShadow = true;
  scene.add(workMat);

  // Pirinç gaz vanası tareti & brülör bağlantı hortumu
  addMesh(new THREE.CylinderGeometry(0.036, 0.042, 0.14, 16), steelMat, 0.34, TOP + 0.07, -0.32);
  addMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 10), brassMat, 0.34, TOP + 0.14, -0.32);
  addMesh(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 10), std(0x1f262a, { roughness: 0.75 }), 0.22, TOP + 0.04, -0.14).rotation.set(0.18, -0.58, Math.PI / 2);

  // Paslanmaz tüp standı (ana masadaki tüpler için)
  const tubeRackGroup = new THREE.Group();
  tubeRackGroup.position.set(0, TOP, -0.52);
  addBox(0.72, 0.025, 0.22, 0, 0.012, 0, steelMat, tubeRackGroup);
  addBox(0.025, 0.24, 0.025, -0.33, 0.12, 0, steelMat, tubeRackGroup);
  addBox(0.025, 0.24, 0.025, 0.33, 0.12, 0, steelMat, tubeRackGroup);
  addBox(0.72, 0.015, 0.20, 0, 0.23, 0, steelMat, tubeRackGroup);
  scene.add(tubeRackGroup);

  // Evye ve Kuğu Boyunlu Musluk (soğutma / yıkama istasyonu)
  const sinkGroup = new THREE.Group();
  sinkGroup.position.set(SINK_POS[0], 0, SINK_POS[1]);
  addBox(0.85, TOP - 0.06, 0.65, 0, (TOP - 0.06) / 2, 0, woodMat, sinkGroup);
  addBox(0.88, 0.05, 0.68, 0, TOP - 0.025, 0, epoxyMat, sinkGroup);
  addBox(0.52, 0.14, 0.4, 0, TOP - 0.04, 0.02, steelMat, sinkGroup);
  addMesh(new THREE.CylinderGeometry(0.016, 0.02, 0.28, 12), steelMat, 0, TOP + 0.14, -0.22, sinkGroup);
  addMesh(new THREE.TorusGeometry(0.09, 0.014, 10, 20, Math.PI), steelMat, 0, TOP + 0.28, -0.13, sinkGroup).rotation.y = Math.PI / 2;
  addMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 12), std(0x1e88e5), -0.1, TOP + 0.015, -0.22, sinkGroup);
  addMesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 12), std(0xe53935), 0.1, TOP + 0.015, -0.22, sinkGroup);
  sinkGroup.traverse(o => { o.userData = { kind: 'sink' }; });
  sinkGroup.userData = { kind: 'sink' };
  scene.add(sinkGroup);

  // ---------- Periyodik tablo (sol duvarda, 118 element) ----------
  const TILE = 64;
  const TITLE = 64;
  const GAP = 32;
  const BOARD_W = 18 * TILE;
  const BOARD_H = TITLE + 7 * TILE + GAP + 2 * TILE;
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = BOARD_W;
  boardCanvas.height = BOARD_H;
  const bctx = boardCanvas.getContext('2d');
  const CATEGORY_COLOR = { a: '#ffd7c2', e: '#ffe9c2', t: '#dfe9f7', p: '#e4ece8', m: '#e8e2c8', n: '#e8f7ee', h: '#d4f3ea', g: '#eadcff', l: '#e3f3c8', c: '#ffd2d2' };
  bctx.fillStyle = '#fbfcfb';
  bctx.fillRect(0, 0, BOARD_W, BOARD_H);
  bctx.fillStyle = '#1b6b50';
  bctx.font = '600 34px system-ui, sans-serif';
  bctx.textAlign = 'center';
  bctx.fillText('Periyodik Tablo — tıklayıp element alın (kırmızı: radyoaktif)', BOARD_W / 2, 44);
  const tilePos = e => {
    const l = elementLayout(e);
    if (l.row === 'main') return { x: (l.group - 1) * TILE, y: TITLE + (l.period - 1) * TILE };
    if (l.row === 'lan') return { x: (2 + l.col) * TILE, y: TITLE + 7 * TILE + GAP };
    return { x: (2 + l.col) * TILE, y: TITLE + 7 * TILE + GAP + TILE };
  };
  ELEMENTS.forEach(e => {
    const { x, y } = tilePos(e);
    bctx.fillStyle = CATEGORY_COLOR[e.cat] ?? '#eeeeee';
    bctx.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
    if (e.radioactive) {
      bctx.strokeStyle = '#d32f2f';
      bctx.lineWidth = 3;
      bctx.strokeRect(x + 3, y + 3, TILE - 6, TILE - 6);
    }
    bctx.fillStyle = '#17352b';
    bctx.font = '600 22px system-ui, sans-serif';
    bctx.textAlign = 'left';
    bctx.fillText(e.symbol, x + 6, y + 26);
    bctx.font = '11px system-ui, sans-serif';
    bctx.fillText(String(e.z), x + 6, y + 44);
    bctx.fillText(e.mass.toFixed(1), x + 6, y + 58);
  });
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  boardTex.anisotropy = Math.min(8, renderer.capabilities?.getMaxAnisotropy?.() || 4);
  extraTextures.push(boardTex);
  const boardH = 6.2 * (BOARD_H / BOARD_W);
  const boardFrame = addBox(0.04, boardH + 0.18, 6.38, -8.09, 1.88, -0.3, darkMetalMat);
  boardFrame.castShadow = false;
  boardFrame.receiveShadow = false;
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(6.2, boardH),
    new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.58, metalness: 0.02, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  );
  board.position.set(-8.03, 1.88, -0.3);
  board.rotation.y = Math.PI / 2;
  board.castShadow = false;
  board.receiveShadow = false;
  board.userData = { kind: 'board' };
  scene.add(board);

  const elementAtUv = uv => {
    const px = uv.x * BOARD_W;
    const py = (1 - uv.y) * BOARD_H;
    const col = Math.floor(px / TILE);
    if (py < TITLE) return null;
    if (py < TITLE + 7 * TILE) {
      const period = Math.floor((py - TITLE) / TILE) + 1;
      return ELEMENTS.find(e => {
        const l = elementLayout(e);
        return l.row === 'main' && l.period === period && l.group === col + 1;
      }) ?? null;
    }
    const lanTop = TITLE + 7 * TILE + GAP;
    if (py >= lanTop && py < lanTop + TILE) return ELEMENTS.find(e => elementLayout(e).row === 'lan' && elementLayout(e).col === col - 2) ?? null;
    if (py >= lanTop + TILE && py < lanTop + 2 * TILE) return ELEMENTS.find(e => elementLayout(e).row === 'act' && elementLayout(e).col === col - 2) ?? null;
    return null;
  };

  // ---------- Raftaki malzemeler (3 sıra × 11 sütun, göz hizasında) ----------
  const bottles = [];
  SHELF_KEYS.forEach((key, i) => {
    const row = Math.floor(i / SHELF_COLS);
    const col = i % SHELF_COLS;
    const s = SUBSTANCES[key];
    const group = itemModel(key);
    const yOff = (key === 'tup' || key === 'balon') ? 0.228 : (!s.tool && s.kind === 'liquid') ? 0.156 : 0.03;
    group.position.set(SHELF_X[col], SHELF_Y[row] + yOff, SHELF_Z);
    group.userData = { kind: 'bottle', key };
    scene.add(group);
    bottles.push(group);
  });

  // ---------- Dijital tartı (masada) ----------
  const balance = new THREE.Group();
  addMesh(roundedBox(0.32, 0.036, 0.26), labWhiteMat, 0, 0.018, 0, balance);
  addMesh(roundedBox(0.24, 0.012, 0.19), steelMat, 0, 0.042, -0.01, balance);
  const balanceScreen = makeScreenPanel(0.15, 0.045);
  balanceScreen.draw('TARTI', '0.00 g', '#82f5b1', 'Hazır');
  balanceScreen.mesh.position.set(0, 0.039, 0.102);
  balanceScreen.mesh.rotation.x = -0.35;
  balance.add(balanceScreen.mesh);
  balance.position.set(-2.05, TOP, 0.42);
  balance.userData = { kind: 'balance' };
  scene.add(balance);

  // ---------- YENİ MAKİNE 1: Manyetik Karıştırıcı & Isıtıcı Tabla ----------
  const stirrer = new THREE.Group();
  stirrer.position.set(STIRRER_POS[0], TOP, STIRRER_POS[1]);
  addMesh(roundedBox(0.34, 0.065, 0.32), labWhiteMat, 0, 0.032, 0, stirrer);
  addMesh(roundedBox(0.34, 0.03, 0.1), darkMetalMat, 0, 0.02, 0.14, stirrer);
  const hotplateMat = new THREE.MeshStandardMaterial({ color: 0xeaeff2, roughness: 0.22, metalness: 0.15, emissive: 0xff4500, emissiveIntensity: 0 });
  const hotplate = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.125, 0.014, 28), hotplateMat);
  hotplate.position.set(0, 0.072, -0.02);
  stirrer.add(hotplate);
  const stirScreen = makeScreenPanel(0.13, 0.038);
  stirScreen.draw('KARIŞTIRICI', 'KAPALI', '#89e8c3', 'Tüp koy / tıkla');
  stirScreen.mesh.position.set(0, 0.039, 0.172);
  stirScreen.mesh.rotation.x = -0.45;
  stirrer.add(stirScreen.mesh);
  addMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 16), std(0x26a69a, { roughness: 0.3 }), -0.1, 0.035, 0.165, stirrer).rotation.x = Math.PI / 2;
  addMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 16), std(0xef6c00, { roughness: 0.3 }), 0.1, 0.035, 0.165, stirrer).rotation.x = Math.PI / 2;
  // Manyetik balık (tüpün içinde döner)
  const stirMagnet = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.075, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2 }));
  stirMagnet.rotation.z = Math.PI / 2;
  stirMagnet.position.set(0, 0.092, -0.02);
  stirMagnet.visible = false;
  stirrer.add(stirMagnet);
  stirrer.traverse(o => { o.userData = { kind: 'stirrer' }; });
  stirrer.userData = { kind: 'stirrer' };
  scene.add(stirrer);

  // ---------- YENİ MAKİNE 2: Dijital pH Metre & İletkenlik İstasyonu ----------
  const phMeter = new THREE.Group();
  phMeter.position.set(PH_POS[0], TOP, PH_POS[1]);
  addMesh(roundedBox(0.28, 0.055, 0.26), labWhiteMat, 0, 0.027, 0.02, phMeter);
  addMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.012, 24), darkMetalMat, -0.03, 0.06, -0.02, phMeter);
  // İletkenlik + pH ekranı
  const phScreen = makeScreenPanel(0.18, 0.065);
  phScreen.draw('pH / İLETKENLİK', 'pH 7.00', '#7ddcb4', 'Hazır');
  phScreen.mesh.position.set(0.03, 0.068, 0.118);
  phScreen.mesh.rotation.x = -0.55;
  phMeter.add(phScreen.mesh);
  // Elektrot kolu ve cam prob
  addMesh(new THREE.CylinderGeometry(0.012, 0.014, 0.44, 12), steelMat, 0.1, 0.24, -0.06, phMeter);
  const phArm = new THREE.Group();
  phArm.position.set(0.1, 0.42, -0.06);
  addMesh(roundedBox(0.15, 0.024, 0.026), darkMetalMat, -0.065, 0, 0.02, phArm);
  addMesh(new THREE.CylinderGeometry(0.01, 0.01, 0.22, 12), std(0x1e88e5, { roughness: 0.25 }), -0.13, -0.1, 0.04, phArm);
  addMesh(new THREE.SphereGeometry(0.013, 12, 12), glassMat, -0.13, -0.22, 0.04, phArm);
  phMeter.add(phArm);
  phMeter.traverse(o => { o.userData = { kind: 'phmeter' }; });
  phMeter.userData = { kind: 'phmeter' };
  scene.add(phMeter);

  // ---------- YENİ MAKİNE 3: Benchtop Santrifüj (Sağ Tezgah) ----------
  const centrifuge = new THREE.Group();
  centrifuge.position.set(CENTRIFUGE_POS[0], TOP, CENTRIFUGE_POS[1]);
  centrifuge.rotation.y = -Math.PI / 2;
  addMesh(new THREE.CylinderGeometry(0.24, 0.27, 0.22, 32), labWhiteMat, 0, 0.11, 0, centrifuge);
  addMesh(new THREE.CylinderGeometry(0.20, 0.20, 0.02, 28), darkMetalMat, 0, 0.22, 0, centrifuge);
  // İç döner rotor + 6 açılandırılmış tüp yuvası
  const centrifugeRotor = new THREE.Group();
  centrifugeRotor.position.set(0, 0.21, 0);
  addMesh(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 24), steelMat, 0, 0, 0, centrifugeRotor);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const slot = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.09, 12), std(0x1b6b50));
    slot.position.set(Math.cos(a) * 0.1, 0.02, Math.sin(a) * 0.1);
    slot.rotation.z = -Math.cos(a) * 0.45;
    slot.rotation.x = Math.sin(a) * 0.45;
    centrifugeRotor.add(slot);
  }
  centrifuge.add(centrifugeRotor);
  // Menteşeli şeffaf kapak
  const centrifugeLid = new THREE.Group();
  centrifugeLid.position.set(0, 0.23, -0.21);
  const lidDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.024, 30), glassMat);
  lidDisc.position.set(0, 0.012, 0.21);
  centrifugeLid.add(lidDisc);
  addMesh(new THREE.TorusGeometry(0.22, 0.012, 8, 32), darkMetalMat, 0, 0.012, 0.21, centrifugeLid).rotation.x = Math.PI / 2;
  centrifuge.add(centrifugeLid);
  // Ön dijital panel
  addMesh(roundedBox(0.22, 0.09, 0.08), darkMetalMat, 0, 0.075, 0.24, centrifuge);
  const centScreen = makeScreenPanel(0.18, 0.062);
  centScreen.draw('SANTRİFÜJ', '0 RPM', '#90caf9', 'Boş · Tıkla aç');
  centScreen.mesh.position.set(0, 0.082, 0.282);
  centrifuge.add(centScreen.mesh);
  centrifuge.traverse(o => { o.userData = { kind: 'centrifuge' }; });
  centrifuge.userData = { kind: 'centrifuge' };
  scene.add(centrifuge);

  // ---------- YENİ MAKİNE 4: UV-Vis Spektrofotometre (Sağ Tezgah) ----------
  const spectro = new THREE.Group();
  spectro.position.set(SPECTRO_POS[0], TOP, SPECTRO_POS[1]);
  spectro.rotation.y = -Math.PI / 2;
  addMesh(roundedBox(0.46, 0.19, 0.34), darkMetalMat, 0, 0.095, 0, spectro);
  addMesh(roundedBox(0.44, 0.06, 0.32), labWhiteMat, 0, 0.03, 0, spectro);
  const spectroDoor = new THREE.Group();
  spectroDoor.position.set(0.08, 0.19, -0.1);
  addMesh(roundedBox(0.18, 0.025, 0.16), steelMat, 0, 0.012, 0.08, spectroDoor);
  spectro.add(spectroDoor);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x00e5ff, transparent: true, opacity: 0.25 });
  const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.15, 10), beamMat);
  beamMesh.rotation.z = Math.PI / 2;
  beamMesh.position.set(0.08, 0.165, -0.02);
  spectro.add(beamMesh);
  const spectroScreen = makeScreenPanel(0.19, 0.075);
  spectroScreen.draw('UV-Vis', 'λ — nm', '#7be3ff', 'Analiz hazır');
  spectroScreen.mesh.position.set(-0.11, 0.135, 0.172);
  spectroScreen.mesh.rotation.x = -0.22;
  spectro.add(spectroScreen.mesh);
  spectro.traverse(o => { o.userData = { kind: 'spectro' }; });
  spectro.userData = { kind: 'spectro' };
  scene.add(spectro);

  // ---------- YENİ MAKİNE 5: Damıtma & Soğutucu Ünitesi (Sol Tezgah) ----------
  const distiller = new THREE.Group();
  distiller.position.set(DISTILLER_POS[0], TOP, DISTILLER_POS[1]);
  distiller.rotation.y = Math.PI / 2;
  addMesh(roundedBox(0.68, 0.03, 0.36), darkMetalMat, 0, 0.015, 0, distiller);
  // Isıtıcı manto & kaynama balonu
  const mantleMat = new THREE.MeshStandardMaterial({ color: 0x37474f, roughness: 0.4, emissive: 0xff5500, emissiveIntensity: 0 });
  addMesh(new THREE.CylinderGeometry(0.11, 0.125, 0.11, 24), mantleMat, -0.2, 0.08, 0, distiller);
  const boilFlask = new THREE.Mesh(lathe([[0, -0.08], [0.095, -0.06], [0.105, 0.01], [0.032, 0.075], [0.03, 0.18], [0.035, 0.19]]), glassMat);
  boilFlask.position.set(-0.2, 0.17, 0);
  distiller.add(boilFlask);
  const boilLiquidMat = new THREE.MeshPhysicalMaterial({ color: 0x4a90e2, roughness: 0.15, transparent: true, opacity: 0.85 });
  const boilLiquid = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), boilLiquidMat);
  boilLiquid.position.set(-0.2, 0.155, 0);
  boilLiquid.scale.y = 0.72;
  boilLiquid.visible = false;
  distiller.add(boilLiquid);
  // Liebig soğutucu borusu (eğimli cam ceket + mavi iç soğutma suyu)
  const condenserOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.36, 18), glassMat);
  condenserOuter.position.set(0.02, 0.28, 0);
  condenserOuter.rotation.z = -1.18;
  const condenserInner = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.4, 12), std(0x81d4fa, { roughness: 0.2, transparent: true, opacity: 0.7 }));
  condenserInner.position.set(0.02, 0.28, 0);
  condenserInner.rotation.z = -1.18;
  distiller.add(condenserOuter, condenserInner);
  // Toplama erlenmayeri
  const recvFlask = new THREE.Mesh(lathe([[0, -0.08], [0.085, -0.08], [0.09, -0.05], [0.032, 0.06], [0.032, 0.13]]), glassMat);
  recvFlask.position.set(0.22, 0.11, 0);
  distiller.add(recvFlask);
  const distLiquidMat = new THREE.MeshPhysicalMaterial({ color: 0xbde4ff, roughness: 0.1, transparent: true, opacity: 0.85 });
  const distLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.078, 0.07, 18), distLiquidMat);
  distLiquid.position.set(0.22, 0.065, 0);
  distLiquid.visible = false;
  distiller.add(distLiquid);
  const distScreen = makeScreenPanel(0.16, 0.058);
  distScreen.draw('DAMITMA', '20.0 °C', '#ffb74d', 'Tüp yükle / çalıştır');
  distScreen.mesh.position.set(0.01, 0.065, 0.155);
  distScreen.mesh.rotation.x = -0.3;
  distiller.add(distScreen.mesh);
  distiller.traverse(o => { o.userData = { kind: 'distiller' }; });
  distiller.userData = { kind: 'distiller' };
  scene.add(distiller);

  // ---------- YENİ MAKİNE 6: Çeker Aspiratör Ünitesi (Sol Tezgah) ----------
  const extractor = new THREE.Group();
  extractor.position.set(EXTRACTOR_POS[0], TOP, EXTRACTOR_POS[1]);
  extractor.rotation.y = Math.PI / 2;
  addMesh(roundedBox(0.22, 0.05, 0.22), darkMetalMat, 0, 0.025, 0, extractor);
  addMesh(new THREE.CylinderGeometry(0.035, 0.04, 0.36, 14), steelMat, 0, 0.2, -0.04, extractor);
  const hoodHead = new THREE.Group();
  hoodHead.position.set(0, 0.39, 0.04);
  hoodHead.rotation.x = 0.45;
  addMesh(new THREE.CylinderGeometry(0.15, 0.055, 0.14, 24), labWhiteMat, 0, 0, 0, hoodHead);
  const fanGroup = new THREE.Group();
  fanGroup.position.set(0, -0.03, 0);
  for (let b = 0; b < 5; b += 1) {
    const blade = new THREE.Mesh(roundedBox(0.1, 0.008, 0.03), std(0x26a69a));
    blade.rotation.y = (b / 5) * Math.PI * 2;
    blade.rotation.z = 0.35;
    fanGroup.add(blade);
  }
  hoodHead.add(fanGroup);
  const extRingMat = new THREE.MeshBasicMaterial({ color: 0x607d8b });
  const extRing = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.008, 8, 28), extRingMat);
  extRing.rotation.x = Math.PI / 2;
  extRing.position.y = -0.068;
  hoodHead.add(extRing);
  extractor.add(hoodHead);
  extractor.traverse(o => { o.userData = { kind: 'extractor' }; });
  extractor.userData = { kind: 'extractor' };
  scene.add(extractor);

  // ---------- Koruyucu ekipman askısı (sağ duvar, gerçekçi 3D ekipman) ----------
  const rack = new THREE.Group();
  rack.position.set(8.04, 1.48, -0.3);
  rack.rotation.y = -Math.PI / 2;
  scene.add(rack);
  addBox(2.3, 0.08, 0.24, 0, 0.62, 0, 0x8d6e63, rack);
  [-0.72, 0, 0.72].forEach(px => addMesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 12), steelMat, px, 0.62, 0.11, rack).rotation.x = Math.PI / 2);
  const ppeItems = {};

  // Gerçekçi nitril eldiven çifti (manşet, avuç, başparmak ve 4 parmak)
  const gloves = new THREE.Group();
  const nitrileBlue = new THREE.MeshStandardMaterial({ color: 0x2b8be6, roughness: 0.42, metalness: 0.05 });
  [-0.12, 0.12].forEach((gx, idx) => {
    const gSide = idx === 0 ? -1 : 1;
    const gOne = new THREE.Group();
    gOne.position.set(gx, 0, 0);
    addMesh(new THREE.CylinderGeometry(0.044, 0.048, 0.075, 16), nitrileBlue, 0, 0.08, 0, gOne);
    addMesh(roundedBox(0.088, 0.11, 0.026), nitrileBlue, 0, 0, 0, gOne);
    for (let f = 0; f < 4; f += 1) {
      addMesh(new THREE.CylinderGeometry(0.0085, 0.0095, 0.068 - Math.abs(f - 1.5) * 0.008, 10), nitrileBlue, (f - 1.5) * 0.021, -0.082, 0, gOne);
    }
    const thumb = addMesh(new THREE.CylinderGeometry(0.009, 0.0105, 0.055, 10), nitrileBlue, -0.048 * gSide, -0.02, 0, gOne);
    thumb.rotation.z = 0.55 * gSide;
    gloves.add(gOne);
  });
  gloves.position.set(-0.72, 0.96, 0.08);
  gloves.userData.restPos = [-0.72, 0.96, 0.08];
  rack.add(gloves);
  ppeItems.eldiven = gloves;

  // Gerçekçi koruyucu gözlük (çevreleyen çerçeve, yan kalkan, şeffaf polikarbonat lens & elastik bant)
  const goggleModel = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x1e2b33, roughness: 0.36, metalness: 0.25 });
  const goggleLensMat = new THREE.MeshPhysicalMaterial({ color: 0xaee6ff, transparent: true, opacity: 0.42, roughness: 0.06, clearcoat: 1 });
  addBox(0.24, 0.018, 0.032, 0, 0.046, 0.01, frameMat, goggleModel);
  addBox(0.04, 0.014, 0.026, 0, 0.022, 0.016, frameMat, goggleModel);
  [-0.062, 0.062].forEach(x => {
    addMesh(roundedBox(0.105, 0.062, 0.018), frameMat, x, 0.008, 0.005, goggleModel);
    addMesh(roundedBox(0.092, 0.05, 0.01), goggleLensMat, x, 0.008, 0.015, goggleModel);
  });
  [-0.12, 0.12].forEach(sx => addBox(0.016, 0.046, 0.095, sx, 0.014, -0.04, frameMat, goggleModel));
  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.008, 8, 28, Math.PI), std(0x1b6b50, { roughness: 0.6 }));
  strap.rotation.x = Math.PI / 2;
  strap.rotation.z = Math.PI;
  strap.position.set(0, 0.014, -0.08);
  goggleModel.add(strap);
  goggleModel.position.set(0, 0.98, 0.08);
  goggleModel.userData.restPos = [0, 0.98, 0.08];
  rack.add(goggleModel);
  ppeItems.gozluk = goggleModel;

  // Gerçekçi laboratuvar önlüğü (yaka, yakalık, cep ve kollar)
  const coatModel = new THREE.Group();
  const coatFab = new THREE.MeshStandardMaterial({ color: 0xf7faf8, roughness: 0.65 });
  addBox(0.46, 0.68, 0.045, 0, 0, 0, coatFab, coatModel);
  addBox(0.08, 0.18, 0.055, -0.06, 0.25, 0.006, 0xe3ece7, coatModel).rotation.z = 0.24;
  addBox(0.08, 0.18, 0.055, 0.06, 0.25, 0.006, 0xe3ece7, coatModel).rotation.z = -0.24;
  [-0.12, 0.12].forEach(px => addBox(0.12, 0.13, 0.016, px, -0.14, 0.024, 0xeef3f0, coatModel));
  [-0.27, 0.27].forEach(sx => addBox(0.11, 0.44, 0.042, sx, 0.07, 0, coatFab, coatModel).rotation.z = sx < 0 ? 0.12 : -0.12);
  addBox(0.32, 0.016, 0.016, 0, 0.36, 0, woodMat, coatModel);
  coatModel.position.set(0.72, 0.92, 0.06);
  coatModel.userData.restPos = [0.72, 0.92, 0.06];
  rack.add(coatModel);
  ppeItems.onluk = coatModel;

  PPE_KEYS.forEach(k => {
    const rest = ppeItems[k].userData.restPos;
    ppeItems[k].traverse(o => { o.userData = { kind: 'ppe', key: k }; });
    ppeItems[k].userData = { kind: 'ppe', key: k, restPos: rest };
  });
  const ppeHitList = () => PPE_KEYS.map(k => ppeItems[k]);

  // ---------- Radyoaktif kutu (masada) ----------
  const box = new THREE.Group();
  box.position.set(BOX_POS[0], TOP, BOX_POS[1]);
  addBox(0.46, 0.17, 0.32, 0, 0.085, 0, 0x37474f, box);
  const lid = new THREE.Group();
  addBox(0.48, 0.04, 0.34, 0, 0.02, 0, 0x455a64, lid);
  addBox(0.08, 0.03, 0.08, 0, 0.05, 0, 0xffb300, lid);
  lid.position.set(0, 0.17, -0.16);
  box.add(lid);
  const sign = new THREE.Mesh(new THREE.CircleGeometry(0.048, 3), new THREE.MeshBasicMaterial({ color: 0xffd600 }));
  sign.position.set(0, 0.09, 0.162);
  box.add(sign);
  box.userData = { kind: 'box' };
  lid.userData = { kind: 'box' };
  scene.add(box);
  let boxOpen = false;
  let boxItems = [...BOX_ITEMS];
  const boxPos = new THREE.Vector3(BOX_POS[0], TOP + 0.1, BOX_POS[1]);
  const tableSamples = [];
  const placeSample = (sym, p) => {
    const mesh = addMesh(roundedBox(0.05, 0.05, 0.05), std(0xffd600, { emissive: 0x332b00 }), p.x, TOP + 0.03, p.z);
    mesh.userData = { kind: 'rsample', sym };
    tableSamples.push({ sym, mesh });
  };
  const takeSample = mesh => {
    const i = tableSamples.findIndex(s => s.mesh === mesh);
    if (i < 0) return null;
    const [s] = tableSamples.splice(i, 1);
    scene.remove(s.mesh);
    s.mesh.geometry.dispose();
    return s.sym;
  };

  // ---------- Tüpler ----------
  const TUBE_GLASS = [[0, -0.2], [0.1, -0.2], [0.126, -0.19], [0.13, -0.17], [0.13, 0.19], [0.136, 0.2], [0.138, 0.21]];
  const TUBE_INNER = [[0, 0], [0.104, 0], [0.113, 0.012], [0.116, 0.03], [0.116, 1], [0, 1]];
  const FLASK_GLASS = [[0, -0.2], [0.12, -0.2], [0.16, -0.1], [0.17, 0], [0.08, 0.08], [0.07, 0.2], [0.075, 0.22]];
  const createTube = (x, z, shape = 'tube') => {
    const root = new THREE.Group();
    const glass = new THREE.Mesh(lathe(shape === 'flask' ? FLASK_GLASS : TUBE_GLASS), glassMat);
    glass.castShadow = true;
    const content = new THREE.Mesh(lathe(TUBE_INNER), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.12, transparent: true, opacity: 0.9, clearcoat: 0.6 }));
    content.visible = false;
    content.position.y = -0.18;
    const precipitate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.104, 0.11, 0.026, 20),
      new THREE.MeshStandardMaterial({ color: 0xf5f7fa, roughness: 0.72 })
    );
    precipitate.position.y = -0.175;
    precipitate.visible = false;
    const topLayer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.113, 0.113, 0.036, 20),
      new THREE.MeshPhysicalMaterial({ color: 0xe6c35c, roughness: 0.14, transparent: true, opacity: 0.88 })
    );
    topLayer.position.y = -0.05;
    topLayer.visible = false;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(shape === 'flask' ? 0.072 : 0.132, 0.006, 8, 28), glassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = shape === 'flask' ? 0.22 : 0.21;
    root.add(glass, content, precipitate, topLayer, rim);
    [0.05, 0.1, 0.15, 0.19].forEach((y, i) => {
      const mark = new THREE.Mesh(new THREE.BoxGeometry(i % 2 ? 0.03 : 0.05, 0.003, 0.003), new THREE.MeshBasicMaterial({ color: 0xcfd8dc }));
      mark.position.set(0.14, y - 0.05, 0);
      root.add(mark);
    });
    root.position.set(x, TOP + 0.22, z);
    root.userData = {
      kind: 'tube', content, precipitate, topLayer, contents: [], amounts: {}, capacity: shape === 'flask' ? CAPACITY_ML.flask : CAPACITY_ML.tube, lastAdded: null, reacted: new Set(), reactionColor: null,
      target: new THREE.Color(0xffffff), fx: [], emitAcc: {}, temp: 20, volume: 1, home: [x, z], added: {}, shape, onMachine: null,
    };
    scene.add(root);
    return root;
  };
  const tubes = TUBE_START.map(([x, z]) => createTube(x, z));
  const spawnTube = (x, z, shape = 'tube') => {
    const t = createTube(x, z, shape);
    tubes.push(t);
    return t;
  };
  const removeExtraTubes = () => {
    while (tubes.length > TUBE_START.length) {
      const t = tubes.pop();
      scene.remove(t);
      t.children.forEach(c => { c.geometry?.dispose(); c.material?.dispose(); });
    }
  };

  // ---------- İspirto / Bunsen ocağı, üçayak, amyant teli ----------
  const burner = new THREE.Group();
  addMesh(new THREE.CylinderGeometry(0.16, 0.21, 0.08, 24), darkMetalMat, 0, 0.04, 0, burner);
  addMesh(new THREE.CylinderGeometry(0.12, 0.155, 0.045, 24), steelMat, 0, 0.10, 0, burner);
  addMesh(new THREE.CylinderGeometry(0.055, 0.08, 0.045, 20), brassMat, 0, 0.14, 0, burner);
  addMesh(new THREE.CylinderGeometry(0.032, 0.032, 0.025, 16), darkMetalMat, 0, 0.165, 0, burner);
  addMesh(new THREE.CylinderGeometry(0.026, 0.03, 0.055, 16), brassMat, 0, 0.195, 0, burner);
  addMesh(new THREE.CylinderGeometry(0.014, 0.014, 0.04, 12), std(0xd32f2f), 0.13, 0.075, 0.08, burner).rotation.z = Math.PI / 2;
  const flame = new THREE.Group();
  const outerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.26, 16), new THREE.MeshStandardMaterial({ color: 0xff7a1a, emissive: 0xff5500, emissiveIntensity: 0.9, transparent: true, opacity: 0.85 }));
  outerFlame.position.y = 0.15;
  const innerFlame = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.16, 14), new THREE.MeshStandardMaterial({ color: 0x64d8ff, emissive: 0x29b6f6, emissiveIntensity: 1 }));
  innerFlame.position.y = 0.095;
  flame.add(outerFlame, innerFlame);
  flame.position.y = 0.22;
  flame.visible = false;
  burner.add(flame);
  burner.position.set(BURNER_POS[0], TOP, BURNER_POS[1]);
  burner.userData = { kind: 'burner' };
  scene.add(burner);

  const tripod = new THREE.Group();
  const iron = new THREE.MeshStandardMaterial({ color: 0x5c666e, metalness: 0.72, roughness: 0.38 });
  for (let k = 0; k < 3; k += 1) {
    const a = (k / 3) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 8), iron);
    leg.position.set(Math.cos(a) * 0.2, 0.25, Math.sin(a) * 0.2);
    leg.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18);
    leg.castShadow = true;
    tripod.add(leg);
  }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.01, 8, 36), iron);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.5;
  const gauze = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.44, 12, 12), new THREE.MeshBasicMaterial({ color: 0x90a4ae, wireframe: true }));
  gauze.rotation.x = -Math.PI / 2;
  gauze.position.y = 0.5;
  tripod.add(ring, gauze);
  tripod.position.set(BURNER_POS[0], TOP, BURNER_POS[1]);
  tripod.visible = false;
  tripod.userData = { kind: 'tripod' };
  scene.add(tripod);

  // ---------- Parçacıklar ----------
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(MAX_PARTICLES * 3);
  const pCol = new Float32Array(MAX_PARTICLES * 3);
  const pVel = new Float32Array(MAX_PARTICLES * 3);
  const pLife = new Float32Array(MAX_PARTICLES);
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  for (let i = 0; i < MAX_PARTICLES; i++) pPos[i * 3 + 1] = -100;
  scene.add(new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.09, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })));
  let cursor = 0;
  const tmpColor = new THREE.Color();
  const spawn = (x, y, z, color, vy, spread, life) => {
    const i = cursor;
    cursor = (cursor + 1) % MAX_PARTICLES;
    pPos.set([x, y, z], i * 3);
    pVel.set([(Math.random() - 0.5) * spread, vy, (Math.random() - 0.5) * spread], i * 3);
    tmpColor.set(color);
    pCol.set([tmpColor.r, tmpColor.g, tmpColor.b], i * 3);
    pLife[i] = life;
  };
  const blast = tube => {
    for (let i = 0; i < 90; i += 1) {
      const hot = Math.random() < 0.5;
      spawn(tube.position.x, TOP + 0.3, tube.position.z, hot ? 0xffa040 : 0xffffff, 0.8 + Math.random() * 1.6, 1.8, 1.1);
    }
  };

  // ---------- Eklemli 3D Eller, Hareketli Parmaklar ve Tutma/Giyme Animasyonu ----------
  const arms = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c7a2, roughness: 0.62 });
  const nailMat = new THREE.MeshStandardMaterial({ color: 0xf8dfd0, roughness: 0.35 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: 0x2b8be6, roughness: 0.42, metalness: 0.05 });
  const coatSleeveMat = new THREE.MeshStandardMaterial({ color: 0xf6faf8, roughness: 0.62 });

  const makeHand = mirror => {
    const root = new THREE.Group();
    const sx = mirror ? -1 : 1;

    // Önkol & laboratuvar önlüğü kolu (önlük giyildiğinde görünür)
    const forearm = addMesh(new THREE.CylinderGeometry(0.036, 0.044, 0.28, 16), skinMat, 0, -0.055, 0.145, root);
    forearm.rotation.x = Math.PI / 2 - 0.18;
    const coatCuff = addMesh(new THREE.CylinderGeometry(0.046, 0.053, 0.22, 16), coatSleeveMat, 0, -0.06, 0.17, root);
    coatCuff.rotation.x = Math.PI / 2 - 0.18;
    coatCuff.visible = false;

    const wrist = new THREE.Group();
    wrist.position.set(0, 0, 0.015);
    root.add(wrist);

    // Avuç içi & parmak eklemleri
    const palm = addMesh(roundedBox(0.092, 0.026, 0.098), skinMat, 0, 0, -0.044, wrist);
    addMesh(roundedBox(0.084, 0.022, 0.035), skinMat, 0, -0.004, -0.015, wrist);

    // 4 eklemli parmak (proksimal + distal falanks)
    const fingerSpecs = [
      { x: -0.033 * sx, len1: 0.038, len2: 0.030, r: 0.0085 },
      { x: -0.011 * sx, len1: 0.044, len2: 0.034, r: 0.0090 },
      { x: 0.011 * sx, len1: 0.041, len2: 0.031, r: 0.0085 },
      { x: 0.033 * sx, len1: 0.033, len2: 0.025, r: 0.0075 },
    ];
    const fingers = fingerSpecs.map(sp => {
      const base = new THREE.Group();
      base.position.set(sp.x, 0.003, -0.092);
      const p1 = addMesh(new THREE.CylinderGeometry(sp.r * 0.92, sp.r, sp.len1, 10), skinMat, 0, 0, -sp.len1 * 0.5, base);
      p1.rotation.x = Math.PI / 2;
      const knuckle = addMesh(new THREE.SphereGeometry(sp.r * 0.95, 10, 8), skinMat, 0, 0, -sp.len1, base);
      knuckle.scale.setScalar(0.95);
      const distal = new THREE.Group();
      distal.position.set(0, 0, -sp.len1);
      const p2 = addMesh(new THREE.CylinderGeometry(sp.r * 0.78, sp.r * 0.9, sp.len2, 10), skinMat, 0, 0, -sp.len2 * 0.5, distal);
      p2.rotation.x = Math.PI / 2;
      addMesh(new THREE.SphereGeometry(sp.r * 0.8, 10, 8), skinMat, 0, 0, -sp.len2, distal);
      addMesh(roundedBox(sp.r * 1.1, 0.004, 0.012), nailMat, 0, sp.r * 0.75, -sp.len2 + 0.006, distal);
      base.add(distal);
      wrist.add(base);
      return { base, distal };
    });

    // Eklemli başparmak
    const thumbBase = new THREE.Group();
    thumbBase.position.set(-0.048 * sx, -0.004, -0.032);
    thumbBase.rotation.y = 0.52 * sx;
    const tp1 = addMesh(new THREE.CylinderGeometry(0.0095, 0.011, 0.034, 10), skinMat, 0, 0, -0.017, thumbBase);
    tp1.rotation.x = Math.PI / 2;
    const thumbDistal = new THREE.Group();
    thumbDistal.position.set(0, 0, -0.034);
    const tp2 = addMesh(new THREE.CylinderGeometry(0.008, 0.0095, 0.028, 10), skinMat, 0, 0, -0.014, thumbDistal);
    tp2.rotation.x = Math.PI / 2;
    addMesh(new THREE.SphereGeometry(0.0082, 10, 8), skinMat, 0, 0, -0.028, thumbDistal);
    thumbBase.add(thumbDistal);
    wrist.add(thumbBase);

    const skinMeshes = [];
    root.traverse(o => { if (o.isMesh && o.material === skinMat) skinMeshes.push(o); });
    return { root, wrist, palm, fingers, thumb: { base: thumbBase, distal: thumbDistal }, coatCuff, skinMeshes };
  };

  const rightRig = makeHand(false);
  const leftRig = makeHand(true);
  const rightHand = rightRig.root;
  const leftHand = leftRig.root;
  rightHand.position.set(0.28, -0.32, -0.46);
  leftHand.position.set(-0.28, -0.32, -0.46);
  arms.add(rightHand, leftHand);
  camera.add(arms);

  const setGlovesWorn = on => {
    [rightRig, leftRig].forEach(rig => {
      rig.skinMeshes.forEach(m => { m.material = on ? gloveMat : skinMat; });
    });
  };
  const setCoatWorn = on => {
    rightRig.coatCuff.visible = on;
    leftRig.coatCuff.visible = on;
    coatOverlay.visible = on;
  };
  const applyFingerPose = (rig, curl, spread = 0.04, thumbCurl = curl * 0.85) => {
    rig.fingers.forEach((f, idx) => {
      const wave = idx * 0.06;
      f.base.rotation.x = -(curl * 1.05 + wave);
      f.base.rotation.z = (idx - 1.5) * spread * (rig === leftRig ? -1 : 1);
      f.distal.rotation.x = -(curl * 1.2 + wave * 0.6);
    });
    rig.thumb.base.rotation.x = -thumbCurl * 0.65;
    rig.thumb.base.rotation.z = (rig === leftRig ? 1 : -1) * (0.25 + thumbCurl * 0.45);
    rig.thumb.distal.rotation.x = -thumbCurl * 0.85;
  };

  // Lazerli termometre aktif nişan ışını & lazer noktası
  const laserBeamGroup = new THREE.Group();
  const laserBeamCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0022, 0.0022, 1, 8),
    new THREE.MeshBasicMaterial({ color: 0xff2b2b, transparent: true, opacity: 0.85 })
  );
  laserBeamCyl.rotation.x = Math.PI / 2;
  laserBeamGroup.add(laserBeamCyl);
  laserBeamGroup.visible = false;
  scene.add(laserBeamGroup);
  const laserDot = new THREE.Group();
  laserDot.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.019, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff3b30 })
  ));
  laserDot.add(new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xff1744, transparent: true, opacity: 0.34 })
  ));
  laserDot.visible = false;
  scene.add(laserDot);

  let heldShown = null;
  let heldObj = null;
  let heldEquipProgress = 1;
  const syncHeld = () => {
    if (heldKey === heldShown) return;
    if (heldObj) { rightRig.wrist.remove(heldObj); heldObj.traverse(o => o.geometry?.dispose()); }
    heldObj = null;
    heldThermoScreen = null;
    heldThermoMuzzle = null;
    heldGeigerScreen = null;
    heldTongsSampleMesh = null;
    heldDispenseFill = null;
    heldShown = heldKey;
    if (heldKey) {
      heldObj = itemModel(heldKey, true);
      if (heldKey === 'termometre') {
        heldObj.position.set(-0.018, 0.028, -0.088);
        heldObj.rotation.set(0.16, 0.06, 0.04);
        heldObj.scale.setScalar(0.84);
      } else if (heldKey === 'radyasyon') {
        heldObj.position.set(-0.015, 0.045, -0.09);
        heldObj.rotation.set(-0.22, 0.08, 0.05);
        heldObj.scale.setScalar(0.82);
      } else {
        heldObj.position.set(-0.015, 0.04, -0.075);
        heldObj.rotation.set(-0.42, 0.15, 0.08);
        heldObj.scale.setScalar(0.76);
      }
      rightRig.wrist.add(heldObj);
      heldEquipProgress = 0;
    }
  };
  const coatOverlay = new THREE.Group();
  addBox(0.08, 0.22, 0.02, -0.44, -0.34, -0.46, 0xf6faf8, coatOverlay);
  addBox(0.08, 0.22, 0.02, 0.44, -0.34, -0.46, 0xf6faf8, coatOverlay);
  coatOverlay.visible = false;
  camera.add(coatOverlay);
  const goggleView = new THREE.Group();
  const visorMat = new THREE.MeshStandardMaterial({ color: 0x1e2b33, roughness: 0.4 });
  addBox(0.32, 0.012, 0.01, 0, 0.125, 0, visorMat, goggleView);
  [-0.155, 0.155].forEach(gx => addBox(0.012, 0.2, 0.01, gx, 0.02, 0, visorMat, goggleView));
  addMesh(new THREE.PlaneGeometry(0.32, 0.22), new THREE.MeshBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: 0.06 }), 0, 0.02, -0.004, goggleView);
  goggleView.position.set(0, 0, -0.22);
  goggleView.visible = false;
  camera.add(goggleView);

  // ---------- Oyuncu & Seçim Listesi ----------
  const player = { x: 0, z: 3.75, yaw: 0, pitch: -0.11 };
  let camTween = null;
  const pickables = () => [
    ...bottles, ...tubes, burner, tripod, board, box, balance,
    stirrer, phMeter, centrifuge, spectro, distiller, extractor, sinkGroup,
    ...ppeHitList(), ...tableSamples.map(s => s.mesh),
  ];

  // ---------- Durum & El Animasyon Denetleyicisi ----------
  let heldKey = null;
  let tongsSample = null;
  let carried = null;
  let lit = false;
  let tripodOn = false;
  const worn = new Set();
  const equipTweens = [];
  const handAnim = { phase: 'idle', t: 0, dur: 0.42, key: null };
  const triggerHandAnim = (phase, dur = 0.42, key = null) => {
    handAnim.phase = phase;
    handAnim.t = 0;
    handAnim.dur = dur;
    handAnim.key = key;
  };
  let moving = false;
  let shake = 0;
  let loadedKey = null;
  let evaporatedOnce = false;
  let disposed = false;
  let time = 0;
  let dragging = false;
  let press = null;

  // Makine durumları
  let stirrerMode = 0; // 0: kapalı, 1: karıştırma, 2: karıştırma + ısıtma
  let stirrerTube = null;
  let phReading = null; // { pH, cond, label }
  let phArmDip = 0;
  let phTube = null;
  let centState = 'idle'; // idle | spinning | done
  let centLidOpen = false;
  let centRpm = 0;
  let centTimer = 0;
  let centTube = null;
  let spectroScanTimer = 0;
  let spectroResult = null;
  let distRunning = false;
  let distTimer = 0;
  let distTemp = 20;
  let distSource = null;
  let distOutput = '';
  let extractorOn = false;

  // Ön-tahsisli vektörler (kare başına GC yok)
  const _vEye = new THREE.Vector3();
  const _vFwd = new THREE.Vector3();
  const _vGoal = new THREE.Vector3();
  const _vLerp = new THREE.Vector3();
  const _vInHand = new THREE.Vector3();
  const _vLaserStart = new THREE.Vector3();
  const _vLaserEnd = new THREE.Vector3();

  const itemName = key => (key && SUBSTANCES[key] ? SUBSTANCES[key].name : key);
  const hottest = () => Math.round(Math.max(...tubes.map(t => t.userData.temp), distTemp));
  const heldLabel = () => {
    if (carried) return 'Elinizde: tüp';
    if (heldKey === 'cimbiz') return tongsSample ? `Cımbız: ${tongsSample} örneği` : 'Elinizde: cımbız';
    if (heldKey) return `Elinizde: ${itemName(heldKey)}`;
    return '';
  };
  const tubeInfo = tube => {
    const d = tube.userData;
    const mix = amountsMixture(d.amounts);
    const contents = d.contents.length ? d.contents.map(itemName).join(' + ') : 'boş';
    return `${d.shape === 'flask' ? 'Balon' : 'Tüp'}: ${d.temp.toFixed(1)}°C · ${mix.volumeMl} / ${d.capacity} mL · ${mix.massG} g · yoğunluk ${mix.densityGmL} g/mL · ${contents}`;
  };
  const machineSnapshot = () => ({
    stirrerMode,
    phValue: phReading ? phReading.pH : null,
    centState,
    centRpm: Math.round(centRpm),
    spectroPeak: spectroResult ? spectroResult.peak : null,
    distRunning,
    distTemp: Number(distTemp.toFixed(1)),
    extractorOn,
  });
  const emit = (message, tone, info) => {
    if (disposed) return;
    heldEl.textContent = heldLabel();
    const activeTube = activeSampleTube();
    onStatus({
      hottest: hottest(), selected: heldKey, carrying: Boolean(carried), burnerOn: lit, message, tone, info, worn: [...worn],
      machines: machineSnapshot(),
      rxnSummary: activeTube ? latestReactionSummary(activeTube.userData.reacted, activeTube.userData.contents) : null,
      spectrum: spectroResult,
      snapshot: { worn: [...worn], lit, tripodOn, evaporated: evaporatedOnce, tubes: tubes.map(t => ({ contents: [...t.userData.contents], amounts: { ...t.userData.amounts }, temp: t.userData.temp })) },
    });
  };
  const say = (message, tone = 'info') => {
    if (disposed) return;
    msgEl.textContent = message;
    msgEl.dataset.tone = tone;
    emit(message, tone);
  };
  const requirePpe = (action, label) => {
    const missing = missingPpe([...worn], requiredPpe(action));
    if (!missing.length) return true;
    const names = { gozluk: 'koruyucu gözlük', eldiven: 'eldiven', onluk: 'önlük' };
    say(`${label} için önce ${missing.map(k => names[k]).join(', ')} giyin.`, 'warn');
    return false;
  };

  // ---------- Kimyasal hesap yardımcıları (pH + Spektro + Damıtma) ----------
  const computePhAndCond = tube => {
    const d = tube.userData;
    if (!d.contents.length) return { pH: 7.0, cond: 0.05, label: 'Boş kap (referans)' };
    const has = k => d.contents.includes(k);
    if (has('asit') && has('baz')) {
      const st = titrationState({ acidMl: d.amounts.asit ?? 20, acidM: 2, baseMl: d.amounts.baz ?? 20, baseM: 1 });
      const label = st.pH < 6.5 ? 'Asidik karışım' : st.pH > 7.5 ? 'Bazik karışım' : 'Nötrleşme noktası';
      return { pH: Number(st.pH.toFixed(2)), cond: 34.5, label };
    }
    if (has('asit')) return { pH: 1.15, cond: 52.4, label: 'Kuvvetli asit (HCl)' };
    if (has('baz')) return { pH: 13.05, cond: 41.8, label: 'Kuvvetli baz (NaOH)' };
    if (has('sirke') && has('baz')) return { pH: 8.72, cond: 18.4, label: 'Sodyum asetat tamponu' };
    if (has('sirke')) return { pH: 2.65, cond: 1.85, label: 'Zayıf organik asit (CH₃COOH)' };
    if (has('amonyak')) return { pH: 11.25, cond: 2.4, label: 'Zayıf baz (NH₃)' };
    if (has('demir3_klorur')) return { pH: 1.95, cond: 39.4, label: 'Asidik Fe³⁺ hidrolizi' };
    if (has('bakir_sulfat')) return { pH: 4.55, cond: 19.2, label: 'Asidik tuz çözeltisi' };
    if (has('gumus_nitrat')) return { pH: 5.65, cond: 16.4, label: 'Gümüş nitrat çözeltisi' };
    if (has('lityum_klorur')) return { pH: 6.92, cond: 28.4, label: 'Lityum klorür (LiCl)' };
    if (has('potasyum_iyodur')) return { pH: 6.95, cond: 18.2, label: 'Potasyum iyodür çözeltisi' };
    if (has('tiyosiyanat')) return { pH: 6.85, cond: 22.1, label: 'Tiyosiyanat çözeltisi' };
    if (has('hidrojen_peroksit')) return { pH: 5.2, cond: 0.35, label: 'Hidrojen peroksit (%6)' };
    if (has('kabartma_tozu')) return { pH: 8.4, cond: 14.5, label: 'Bikarbonat çözeltisi' };
    if (has('efervesan')) return { pH: 5.75, cond: 24.6, label: 'Karbonatlı çözelti' };
    if (has('kalsiyum_karbonat')) return { pH: 8.35, cond: 6.4, label: 'Zayıf bazik süspansiyon' };
    if (has('tuz')) return { pH: 7.02, cond: 46.5, label: 'İyonik tuzlu su' };
    if (has('permanganat')) return { pH: 6.95, cond: 14.8, label: 'Permanganat çözeltisi' };
    if (has('evrensel_indikator')) return { pH: 7.0, cond: 0.4, label: 'Evrensel indikatör (pH 7)' };
    if (has('etanol') || has('yag')) return { pH: 7.0, cond: 0.02, label: 'İletken olmayan organik sıvı' };
    return { pH: 7.0, cond: 0.12, label: 'Saf / nötr çözelti' };
  };

  const computeSpectrum = tube => {
    const d = tube.userData;
    if (!d.contents.length) return { peak: '—', peakNm: 0, abs: '0.00', absVal: 0, color: 0x90a4ae, note: 'Tüp boş, ışık tam geçti.' };
    const has = k => d.contents.includes(k);
    if (has('demir3_klorur') && has('tiyosiyanat')) return { peak: '447 nm', peakNm: 447, abs: '1.65 A', absVal: 1.65, color: 0xc62828, note: 'Kan kırmızısı [Fe(SCN)]²⁺ kompleksi şiddetli soğurma.' };
    if (has('bakir_sulfat') && has('amonyak')) return { peak: '610 nm', peakNm: 610, abs: '1.34 A', absVal: 1.34, color: 0x3949ab, note: 'Derin lacivert [Cu(NH₃)₄]²⁺ koordinasyon kompleksi.' };
    if (has('gumus_nitrat') && has('potasyum_iyodur')) return { peak: '425 nm', peakNm: 425, abs: '1.12 A', absVal: 1.12, color: 0xfdd835, note: 'Sarı AgI koloidal çökelti saçılımı.' };
    if (has('permanganat')) return { peak: '525 nm', peakNm: 525, abs: '1.42 A', absVal: 1.42, color: 0xab47bc, note: 'MnO₄⁻ iyonu yeşil bölgede güçlü soğurma (mor renk).' };
    if ((has('baz') || has('amonyak')) && has('fenolftalein') && !d.reacted.has('renk_kaybi')) return { peak: '553 nm', peakNm: 553, abs: '1.18 A', absVal: 1.18, color: 0xff4fa3, note: 'Bazik fenolftalein kromoforu (pembe pik).' };
    if (has('evrensel_indikator') && (has('asit') || has('sirke'))) return { peak: '518 nm', peakNm: 518, abs: '1.25 A', absVal: 1.25, color: 0xef4444, note: 'Asidik evrensel indikatör soğurma bandı (kırmızı/turuncu).' };
    if (has('evrensel_indikator') && (has('baz') || has('amonyak'))) return { peak: '582 nm', peakNm: 582, abs: '1.32 A', absVal: 1.32, color: 0x6366f1, note: 'Bazik evrensel indikatör soğurma bandı (indigo-mor).' };
    if (has('evrensel_indikator')) return { peak: '620 nm', peakNm: 620, abs: '0.72 A', absVal: 0.72, color: 0x10b981, note: 'Nötr evrensel indikatör (zümrüt yeşil).' };
    if (has('bakir_sulfat') && !d.reacted.has('bakir_cokme')) return { peak: '810 nm', peakNm: 810, abs: '0.88 A', absVal: 0.88, color: 0x29b6f6, note: '[Cu(H₂O)₆]²⁺ kompleksi kırmızı-NIR soğurması (mavi çözelti).' };
    if (has('demir3_klorur')) return { peak: '395 nm', peakNm: 395, abs: '0.76 A', absVal: 0.76, color: 0xfb8c00, note: 'Fe³⁺ sulu iyonu mavi-mor sınırda soğurma (kehribar renk).' };
    if (has('yag')) return { peak: '412 nm', peakNm: 412, abs: '0.54 A', absVal: 0.54, color: 0xffca28, note: 'Karotenoid / bitkisel yağ soğurma bandı.' };
    if (has('lityum_klorur')) return { peak: '671 nm', peakNm: 671, abs: '0.62 A', absVal: 0.62, color: 0xf43f5e, note: 'Li⁺ karakteristik emisyon/soğurma referansı (671 nm).' };
    return { peak: '215 nm (UV)', peakNm: 215, abs: '0.08 A', absVal: 0.08, color: 0x80deea, note: 'Görünür bölgede saydam çözelti (düşük absorbans).' };
  };

  // ---------- Tepkimeler ----------
  const averageColor = d => {
    const sum = new THREE.Color(0, 0, 0);
    d.contents.forEach(k => sum.add(tmpColor.set(SUBSTANCES[k]?.color ?? 0xffffff)));
    return d.contents.length ? sum.multiplyScalar(1 / d.contents.length) : new THREE.Color(0xffffff);
  };
  const checkReactions = tube => {
    const d = tube.userData;
    const events = applicableReactions({ contents: d.contents, temp: d.temp, lastAdded: d.lastAdded, reacted: d.reacted });
    for (const r of events) {
      d.reacted.add(r.id);
      d.reactionColor = new THREE.Color(r.color);
      if (r.heat) d.temp += r.heat;
      if (r.fx && !d.fx.some(f => f.type === r.fx.type)) d.fx.push(r.fx);
      if (r.explosion) { blast(tube); shake = 1; blastLight.intensity = 6; }
      const products = productsFor(d.contents);
      say(`${r.name}: ${r.desc}${products.length ? ` Ürünler: ${products.join(', ')}.` : ''}`, r.tone);
    }
  };
  const pour = (tube, key) => {
    const d = tube.userData;
    const s = SUBSTANCES[key];
    if (s.radioactive) return say('Radyoaktif örnek tüpe dökülmez; örneği kutuya geri koyun.', 'warn');
    const action = (key === 'asit' || key === 'baz') ? 'pour_acid_base' : 'pour';
    if (!requirePpe(action, 'Dökme')) return null;
    if (d.contents.includes(key)) return say(`${s.name} bu tüpte zaten var.`, 'warn');
    if (d.contents.length >= MAX_CONTENTS) return say('Tüp dolu: en fazla üç malzeme karıştırılabilir.', 'warn');
    d.contents.push(key);
    d.amounts[key] = (d.amounts[key] ?? 0) + (SUBSTANCES[key]?.kind === 'liquid' ? POUR_AMOUNT.liquid : POUR_AMOUNT.solid);
    d.lastAdded = key;
    d.target.copy(d.reactionColor ?? averageColor(d));
    heldKey = null;
    say(`${s.name} tüpe döküldü.`, 'info');
    checkReactions(tube);
    return null;
  };

  const dispenseFromTool = (tube, tool) => {
    const d = tube.userData;
    const spec = SUBSTANCES[tool];
    const key = loadedKey;
    const action = (key === 'asit' || key === 'baz') ? 'pour_acid_base' : 'pour';
    if (!requirePpe(action, 'Dökme')) return null;
    if (!d.contents.includes(key)) {
      if (d.contents.length >= MAX_CONTENTS) return say('Tüp dolu: en fazla üç malzeme karıştırılabilir.', 'warn');
      d.contents.push(key);
    }
    d.lastAdded = key;
    d.added[key] = (d.added[key] ?? 0) + spec.dispense;
    d.amounts[key] = (d.amounts[key] ?? 0) + spec.dispense;
    d.target.copy(d.reactionColor ?? averageColor(d));
    checkReactions(tube);
    if (key === 'baz' && d.contents.includes('asit')) {
      const st = titrationState({ acidMl: d.added.asit ?? 20, acidM: 2, baseMl: d.added.baz, baseM: 1 });
      return say(`${spec.dispense} mL baz eklendi (toplam ${d.added.baz} mL). pH ≈ ${st.pH}. ${st.note}${st.phenolphthaleinPink ? ' Fenolftalein pembe.' : ''}`, st.endpointReached ? 'ok' : 'info');
    }
    return say(`${spec.dispense} mL ${itemName(key)} tüpe eklendi (toplam ${d.added[key]} mL).`, 'info');
  };

  // ---------- Giyme animasyonu ----------
  const unequip = key => {
    if (!worn.has(key)) return say(`${itemName(key)} zaten çıkarılmış.`, 'info');
    worn.delete(key);
    if (key === 'eldiven') setGlovesWorn(false);
    if (key === 'onluk') setCoatWorn(false);
    if (key === 'gozluk') goggleView.visible = false;
    const rest = ppeItems[key].userData.restPos;
    if (rest) ppeItems[key].position.set(rest[0], rest[1], rest[2]);
    ppeItems[key].visible = true;
    triggerHandAnim('place', 0.36, key);
    return say(`${itemName(key)} çıkarıldı ve askıya asıldı.`, 'info');
  };
  const equip = key => {
    if (worn.has(key)) return say(`${itemName(key)} zaten giyili. Çıkarmak için sekmedeki düğmeye tekrar tıklayın.`, 'info');
    const mesh = ppeItems[key];
    const from = mesh.getWorldPosition(new THREE.Vector3());
    equipTweens.push({ key, mesh, from, t: 0 });
    triggerHandAnim('wear', 0.72, key);
    return say(`${itemName(key)} alınıyor…`, 'info');
  };
  const finishEquip = key => {
    worn.add(key);
    if (key === 'eldiven') setGlovesWorn(true);
    if (key === 'onluk') setCoatWorn(true);
    if (key === 'gozluk') goggleView.visible = true;
    say(`${itemName(key)} giyildi.`, 'ok');
  };

  // ---------- Ses (ocak çıtırtısı + santrifüj motoru) ----------
  let audioCtx = null;
  let flameNode = null;
  let centAudioNode = null;
  const ensureAudio = () => {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  };
  const startFlameSound = () => {
    if (disposed) return;
    try {
      const ctx = ensureAudio();
      if (flameNode) return;
      const len = ctx.sampleRate * 2;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * 0.5;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 1400;
      const gain = ctx.createGain();
      gain.gain.value = 0.04;
      src.connect(band).connect(gain).connect(ctx.destination);
      src.start();
      flameNode = { src, gain };
    } catch { /* ses desteklenmiyorsa sessiz devam */ }
  };
  const stopFlameSound = () => {
    if (!flameNode) return;
    try { flameNode.src.stop(); } catch { /* zaten durmuş */ }
    flameNode = null;
  };
  const startCentSound = () => {
    if (disposed) return;
    try {
      const ctx = ensureAudio();
      if (centAudioNode) return;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = 90;
      const gain = ctx.createGain();
      gain.gain.value = 0.025;
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      centAudioNode = { osc, gain };
    } catch { /* sessiz devam */ }
  };
  const stopCentSound = () => {
    if (!centAudioNode) return;
    try { centAudioNode.osc.stop(); } catch { /* zaten durmuş */ }
    centAudioNode = null;
  };

  // ---------- Makine Etkileşimleri ----------
  const activeSampleTube = () => carried || phTube || stirrerTube || tubes.find(t => t.userData.contents.length > 0) || tubes[0];

  const handleStirrer = () => {
    if (carried) {
      if (stirrerTube && stirrerTube !== carried) {
        const [hx, hz] = stirrerTube.userData.home;
        stirrerTube.position.set(hx, TOP + 0.22, hz);
        stirrerTube.userData.onMachine = null;
      }
      stirrerTube = carried;
      carried.userData.onMachine = 'stirrer';
      carried.position.set(STIRRER_POS[0], TOP + 0.28, STIRRER_POS[1] - 0.02);
      carried = null;
      if (stirrerMode === 0) stirrerMode = 1;
      stirScreen.draw('KARIŞTIRICI', stirrerMode === 2 ? '900 RPM · 85°C' : '600 RPM', stirrerMode === 2 ? '#ffb74d' : '#82f5b1', 'Çalışıyor');
      return say(`Tüp manyetik karıştırıcıya yerleştirildi (${stirrerMode === 2 ? '900 RPM + ısıtma' : '600 RPM'}).`, 'ok');
    }
    stirrerMode = (stirrerMode + 1) % 3;
    const labels = ['KAPALI', '600 RPM', '900 RPM+85°C'];
    stirScreen.draw('KARIŞTIRICI', labels[stirrerMode], stirrerMode === 2 ? '#ffb74d' : stirrerMode === 1 ? '#82f5b1' : '#90a4ae', stirrerMode ? 'Aktif' : 'Beklemede');
    return say(stirrerMode === 0 ? 'Manyetik karıştırıcı kapatıldı.' : stirrerMode === 1 ? 'Manyetik karıştırıcı 600 RPM hızla çalışıyor.' : 'Manyetik karıştırıcı + 85°C ısıtma tabla devrede!', 'ok');
  };

  const handlePhMeter = () => {
    const t = carried || phTube || activeSampleTube();
    if (carried) {
      if (phTube && phTube !== carried) {
        const [hx, hz] = phTube.userData.home;
        phTube.position.set(hx, TOP + 0.22, hz);
        phTube.userData.onMachine = null;
      }
      phTube = carried;
      carried.userData.onMachine = 'ph';
      carried.position.set(PH_POS[0] - 0.03, TOP + 0.26, PH_POS[1] - 0.02);
      carried = null;
    }
    if (!t || !t.userData.contents.length) {
      phArmDip = 0;
      phScreen.draw('pH / İLETKENLİK', 'pH —', '#90a4ae', 'Önce sıvılı tüp koyun');
      return say('Ölçüm için pH metrenin tablasına içi dolu bir tüp yerleştirin.', 'info');
    }
    phArmDip = 1;
    phReading = computePhAndCond(t);
    const toneColor = phReading.pH < 5.5 ? '#ff8a65' : phReading.pH > 8.5 ? '#80deea' : '#82f5b1';
    phScreen.draw('pH / İLETKENLİK', `pH ${phReading.pH.toFixed(2)}`, toneColor, `${phReading.cond.toFixed(1)} mS/cm`);
    return say(`pH Ölçümü: pH ${phReading.pH.toFixed(2)} (${phReading.label}) · İletkenlik: ${phReading.cond.toFixed(1)} mS/cm`, 'ok');
  };

  const handleCentrifuge = () => {
    if (centState === 'spinning') return say(`Santrifüj dönüyor (${Math.round(centRpm)} RPM) — lütfen bitmesini bekleyin.`, 'warn');
    if (carried) {
      if (centTube) return say('Santrifüj haznesinde zaten bir tüp var. Önce çıkarın.', 'warn');
      centTube = carried;
      carried.userData.onMachine = 'centrifuge';
      carried.visible = false;
      carried = null;
      centLidOpen = false;
      centState = 'spinning';
      centTimer = 3.6;
      startCentSound();
      centScreen.draw('SANTRİFÜJ', 'HIZLANIYOR', '#82f5b1', 'Kapak kilitli');
      return say('Tüp santrifüje yüklendi, kapak kilitlendi ve 4000 RPM döndürme başlatıldı!', 'ok');
    }
    if (centTube && centState === 'done') {
      const t = centTube;
      centTube = null;
      t.userData.onMachine = null;
      t.visible = true;
      const [hx, hz] = t.userData.home;
      t.position.set(hx, TOP + 0.22, hz);
      centState = 'idle';
      centLidOpen = false;
      centScreen.draw('SANTRİFÜJ', '0 RPM', '#90caf9', 'Boş · Tıkla aç');
      return say('Santrifüjden tüp çıkarılıp ana tezgaha geri yerleştirildi.', 'info');
    }
    if (!centTube) {
      const candidate = tubes.find(t => t.userData.contents.length > 0);
      if (centLidOpen || !candidate) {
        centLidOpen = !centLidOpen;
        centScreen.draw('SANTRİFÜJ', '0 RPM', '#90caf9', centLidOpen ? 'Kapak açık · Tüp koy' : 'Kapak kapalı');
        return say(centLidOpen ? 'Santrifüj kapağı açıldı. Elinizde tüp varken tıklayarak yükleyin.' : 'Santrifüj kapağı kapatıldı.', 'info');
      }
      centTube = candidate;
      centTube.userData.onMachine = 'centrifuge';
      centTube.visible = false;
      centLidOpen = false;
      centState = 'spinning';
      centTimer = 3.6;
      startCentSound();
      centScreen.draw('SANTRİFÜJ', 'HIZLANIYOR', '#82f5b1', 'Kapak kilitli');
      return say('Dolu tüp santrifüje alındı; 4000 RPM santrifüj işlemi başladı!', 'ok');
    }
    return null;
  };

  const handleSpectro = () => {
    const t = carried || activeSampleTube();
    if (carried) dropCarried();
    if (!t || !t.userData.contents.length) {
      spectroScreen.draw('UV-Vis', 'λ — nm', '#90a4ae', 'Boş tüp');
      return say('Spektrofotometrede ölçüm için içinde çözelti bulunan bir tüp seçin.', 'info');
    }
    spectroScanTimer = 1.4;
    spectroResult = computeSpectrum(t);
    beamMat.color.set(spectroResult.color);
    spectroScreen.draw('UV-Vis', spectroResult.peak, '#7be3ff', `Abs: ${spectroResult.abs}`);
    return say(`UV-Vis Analizi: λmax = ${spectroResult.peak}, Absorbans = ${spectroResult.abs}. ${spectroResult.note}`, 'ok');
  };

  const handleDistiller = () => {
    if (carried) {
      if (!carried.userData.contents.length) return say('Damıtma için içi sıvı dolu bir tüp getirin.', 'warn');
      distSource = carried;
      const d = carried.userData;
      const hasEthanol = d.contents.includes('etanol');
      const hasWater = d.contents.includes('su');
      if (!hasEthanol && !hasWater) return say('Bu karışımda damıtılabilecek uçucu sıvı (su/etanol) bulunamadı.', 'warn');
      distOutput = hasEthanol ? 'Saf Etanol (78.4 °C)' : 'Saf Damıtık Su (100.0 °C)';
      boilLiquidMat.color.copy(d.reactionColor ?? averageColor(d));
      boilLiquid.visible = true;
      distLiquid.visible = false;
      dropCarried();
      distRunning = true;
      distTimer = 4.5;
      distTemp = 24;
      distScreen.draw('DAMITMA', 'ISINIYOR', '#ffb74d', distOutput);
      return say(`Karışım damıtma balonuna aktarıldı; Liebig soğutucusu ile ${distOutput} damıtılıyor…`, 'ok');
    }
    if (distRunning) {
      distRunning = false;
      distScreen.draw('DAMITMA', `${distTemp.toFixed(1)} °C`, '#90a4ae', 'Durduruldu');
      return say('Damıtma ünitesi durduruldu.', 'info');
    }
    const candidate = tubes.find(t => t.userData.contents.includes('su') || t.userData.contents.includes('etanol'));
    if (!candidate) {
      distScreen.draw('DAMITMA', '20.0 °C', '#90a4ae', 'Sıvı yok');
      return say('Damıtma için su veya etanol içeren bir tüp taşıyıp cihaza tıklayın.', 'info');
    }
    distSource = candidate;
    distOutput = candidate.userData.contents.includes('etanol') ? 'Saf Etanol (78.4 °C)' : 'Saf Damıtık Su (100.0 °C)';
    boilLiquidMat.color.copy(candidate.userData.reactionColor ?? averageColor(candidate.userData));
    boilLiquid.visible = true;
    distLiquid.visible = false;
    distRunning = true;
    distTimer = 4.5;
    distTemp = 24;
    distScreen.draw('DAMITMA', 'ISINIYOR', '#ffb74d', distOutput);
    return say(`Damıtma ünitesi başlatıldı: ${distOutput} ayrıştırılıyor…`, 'ok');
  };

  const handleExtractor = () => {
    extractorOn = !extractorOn;
    extRingMat.color.set(extractorOn ? 0x26e6a6 : 0x607d8b);
    return say(extractorOn ? 'Çeker aspiratör fanı çalıştırıldı — duman ve buhar hızla temizleniyor.' : 'Çeker aspiratör fanı kapatıldı.', extractorOn ? 'ok' : 'info');
  };

  const handleSink = () => {
    if (carried) {
      const d = carried.userData;
      d.temp = 20;
      d.contents = [];
      d.amounts = {};
      d.added = {};
      d.fx = [];
      d.reacted.clear();
      d.reactionColor = null;
      d.content.visible = false;
      if (d.precipitate) d.precipitate.visible = false;
      if (d.topLayer) d.topLayer.visible = false;
      for (let i = 0; i < 14; i += 1) spawn(SINK_POS[0], TOP + 0.16, SINK_POS[1], 0x81d4fa, 0.25, 0.18, 0.6);
      return say('Tüp muslukta durulandı ve 20 °C oda sıcaklığına soğutuldu.', 'ok');
    }
    for (let i = 0; i < 12; i += 1) spawn(SINK_POS[0], TOP + 0.18, SINK_POS[1], 0x81d4fa, 0.2, 0.12, 0.55);
    return say('Musluk açıldı. Elinizde tüp varken tıklarsanız tüpü yıkayıp soğutabilirsiniz.', 'info');
  };

  const swirlTube = () => {
    const t = carried || stirrerTube || tubes.find(x => x.userData.contents.length > 0);
    if (!t) return say('Çalkalamak için bir tüpü alın veya önce içine malzeme koyun.', 'info');
    triggerHandAnim('swirl', 0.65);
    const d = t.userData;
    if (d.contents.length > 0) {
      d.content.material.color.lerp(d.reactionColor ?? averageColor(d), 0.72);
      checkReactions(t);
      return say('Tüp çalkalandı ve çözelti homojenleştirildi.', 'ok');
    }
    return say('Boş tüp çalkalandı.', 'info');
  };

  // ---------- Girdi ----------
  const onKeyDown = e => {
    if (e.target?.closest?.('input, textarea, select, [contenteditable="true"]')) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.key.toLowerCase() === 'q' && !e.repeat) { dropAll(); return; }
    if (e.key.toLowerCase() === 'r' && !e.repeat) { swirlTube(); return; }
    if (e.key === 'Enter' && !e.repeat && !e.target?.closest?.('button, a, [role=tab]')) { interact(); return; }
    keys.add(e.key.toLowerCase());
  };
  const onKeyUp = e => keys.delete(e.key.toLowerCase());
  const clearKeys = () => keys.clear();
  const onVisibility = () => { if (document.hidden) keys.clear(); };
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', clearKeys);
  document.addEventListener('visibilitychange', onVisibility);

  const ndcCenter = new THREE.Vector2(0, 0);
  const ray = new THREE.Raycaster();
  const tablePlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -TOP);
  const hitPoint = new THREE.Vector3();
  const rootOf = obj => {
    let o = obj;
    while (o && !o.userData?.kind) o = o.parent;
    return o;
  };
  const hitCenter = () => {
    ray.setFromCamera(ndcCenter, camera);
    return ray.intersectObjects(pickables(), true).find(h => {
      const r = rootOf(h.object);
      return r?.userData.kind !== 'tripod' || tripodOn;
    }) ?? null;
  };
  const tableTarget = () => {
    ray.setFromCamera(ndcCenter, camera);
    if (!ray.ray.intersectPlane(tablePlane, hitPoint)) return null;
    if (Math.abs(hitPoint.x) > TABLE.hx - 0.15 || Math.abs(hitPoint.z) > TABLE.hz - 0.15) return null;
    return hitPoint.clone();
  };

  const dropCarried = () => {
    if (!carried) return false;
    const p = tableTarget();
    const [hx, hz] = carried.userData.home;
    const x = THREE.MathUtils.clamp(p ? p.x : hx, -TABLE.hx + 0.2, TABLE.hx - 0.2);
    const z = THREE.MathUtils.clamp(p ? p.z : hz, -TABLE.hz + 0.2, TABLE.hz - 0.2);
    carried.userData.onMachine = null;
    if (stirrerTube === carried) stirrerTube = null;
    if (phTube === carried) { phTube = null; phArmDip = 0; }
    carried.userData.placeTarget = { x, y: TOP + 0.22, z, t: 0, sx: carried.position.x, sy: carried.position.y, sz: carried.position.z };
    carried.userData.home = [x, z];
    carried = null;
    triggerHandAnim('place', 0.42);
    return true;
  };
  const dropAll = () => {
    if (dropCarried()) return say('Tüpü bıraktınız.', 'info');
    if (heldKey === 'cimbiz' && tongsSample) {
      const p = tableTarget();
      if (p) { const sym = tongsSample; placeSample(sym, p); tongsSample = null; triggerHandAnim('place', 0.38); return say(`${sym} örneği masaya bırakıldı.`, 'warn'); }
      return say('Örneği bırakmak için masaya bakın ya da kutuya tıklayın.', 'warn');
    }
    if (heldKey) { heldKey = null; triggerHandAnim('place', 0.36); return say('Elinizdekini bıraktınız.', 'info'); }
    return say('Elinizde bir şey yok.', 'info');
  };

  const sourcesNear = () => {
    camera.getWorldPosition(_vEye);
    const sources = [];
    if (boxItems.length) {
      const d = _vEye.distanceTo(boxPos);
      boxItems.forEach(sym => sources.push({ symbol: sym, distance: d }));
    }
    if (tongsSample) sources.push({ symbol: tongsSample, distance: 0.6 });
    tableSamples.forEach(s => sources.push({ symbol: s.sym, distance: _vEye.distanceTo(s.mesh.position) }));
    return sources;
  };

  const interact = () => {
    const hit = hitCenter();
    const target = hit ? rootOf(hit.object) : null;
    const kind = target?.userData.kind;

    // Yeni makineler, evye ve tartı (elde tüp varsa doğrudan makineye yükleyebilir veya tartabilir!)
    if (kind === 'stirrer') { triggerHandAnim('place', 0.42); return handleStirrer(); }
    if (kind === 'phmeter') { triggerHandAnim('place', 0.42); return handlePhMeter(); }
    if (kind === 'centrifuge') { triggerHandAnim('place', 0.42); return handleCentrifuge(); }
    if (kind === 'spectro') { triggerHandAnim('place', 0.42); return handleSpectro(); }
    if (kind === 'distiller') { triggerHandAnim('place', 0.42); return handleDistiller(); }
    if (kind === 'extractor') { triggerHandAnim('grab', 0.32); return handleExtractor(); }
    if (kind === 'sink') { triggerHandAnim('place', 0.42); return handleSink(); }
    if (kind === 'balance' && carried) {
      triggerHandAnim('place', 0.38);
      const mix = amountsMixture(carried.userData.amounts);
      balanceScreen.draw('TARTI', `${mix.massG.toFixed(2)} g`, '#82f5b1', `${mix.volumeMl.toFixed(1)} mL karışım`);
      return say(`Karışımlı tüp tartıldı: ${mix.massG.toFixed(2)} g (${mix.volumeMl} mL)`, 'ok');
    }

    // Elde tüp: boş masaya tıklama bırakır
    if (carried) { dropCarried(); return say('Tüp bırakıldı.', 'info'); }

    // Koruyucu ekipman
    if (kind === 'ppe') return worn.has(target.userData.key) ? unequip(target.userData.key) : equip(target.userData.key);

    // Kutu
    if (kind === 'box') {
      if (heldKey === 'cimbiz') {
        if (!requirePpe('radioactive', 'Radyoaktif madde')) return null;
        if (!boxOpen) { boxOpen = true; lid.rotation.x = -1.4; triggerHandAnim('grab', 0.35); return say('Kutu açıldı. Cımbızla bir örnek alabilirsiniz.', 'info'); }
        if (tongsSample) {
          boxItems.push(tongsSample);
          const back = tongsSample;
          tongsSample = null;
          triggerHandAnim('place', 0.38);
          return say(`${back} örneği kutuya geri kondu.`, 'ok');
        }
        if (!boxItems.length) return say('Kutu boş.', 'info');
        tongsSample = boxItems.pop();
        triggerHandAnim('grab', 0.38);
        return say(`${tongsSample} örneği cımbızla alındı. Radyasyon ölçerle doz kontrol edin.`, 'warn');
      }
      if (heldKey) return say('Kutuya dokunmak için önce cımbız alın.', 'warn');
      triggerHandAnim('grab', 0.34);
      if (!boxOpen) { boxOpen = true; lid.rotation.x = -1.4; return say('Kutu açıldı. Cımbız ile çalışın.', 'info'); }
      boxOpen = false;
      lid.rotation.x = 0;
      return say('Kutu kapatıldı.', 'info');
    }

    if (kind === 'rsample') {
      if (heldKey !== 'cimbiz') return say('Radyoaktif örneği yalnızca cımbızla alabilirsiniz.', 'warn');
      if (!requirePpe('radioactive', 'Radyoaktif madde')) return null;
      if (tongsSample) return say('Cımbızda zaten bir örnek var.', 'warn');
      tongsSample = takeSample(target);
      triggerHandAnim('grab', 0.38);
      return say(`${tongsSample} örneği masadan cımbızla alındı.`, 'warn');
    }

    if (heldKey === 'cimbiz') {
      if (tongsSample) {
        if (!requirePpe('radioactive', 'Radyoaktif madde')) return null;
        if (kind === 'tube') return say('Radyoaktif örnek tüpe konmaz; masaya bırakın.', 'warn');
        const p = tableTarget();
        if (!p) return say('Örneği bırakmak için masaya bakın (ya da kutuya tıklayın).', 'warn');
        placeSample(tongsSample, p);
        const sym = tongsSample;
        tongsSample = null;
        triggerHandAnim('place', 0.38);
        return say(`${sym} örneği masaya bırakıldı. Radyasyon ölçerle doza bakın.`, 'warn');
      }
      heldKey = null;
      triggerHandAnim('place', 0.35);
      return say('Cımbızı bıraktınız.', 'info');
    }

    if (kind === 'balance') {
      if (!heldKey) return say('Tartı boş: önce bir madde alın, sonra tartıya tıklayın.', 'info');
      const m = itemMass(heldKey);
      if (m === null) return say('Bu alet tartılamaz.', 'warn');
      triggerHandAnim('place', 0.38);
      balanceScreen.draw('TARTI', `${m.toFixed(2)} g`, '#82f5b1', itemName(heldKey).slice(0, 18));
      return say(`${itemName(heldKey)} tartıldı: ${m} g`, 'ok');
    }

    if (kind === 'board') {
      const e = elementAtUv(hit.uv);
      if (!e) return say('Bu alan periyodik tablo dışında.', 'info');
      const info = elementInfo(e.symbol);
      if (e.radioactive) return say(`${info.name} (${info.symbol}) radyoaktif: yalnızca kutudan cımbızla alınır.`, 'warn');
      if (heldKey) return say('Önce elinizdekini bırakın.', 'warn');
      if (!requirePpe('pour', 'Element alma')) return null;
      ensureElementSubstance(e.symbol);
      heldKey = info.item;
      triggerHandAnim('grab', 0.44);
      return say(`${info.name} (${info.symbol}) alındı. Tüpe dökün ya da tabloya dönüp bırakın.`, 'ok');
    }

    if (heldKey === 'tup' || heldKey === 'balon') {
      const p = tableTarget();
      if (!p || kind === 'tube') return say('Masanın boş bir yerine tıklayarak koyun.', 'warn');
      if (tubes.length >= MAX_TUBES) return say(`En fazla ${MAX_TUBES} kap olabilir.`, 'warn');
      const isFlask = heldKey === 'balon';
      spawnTube(THREE.MathUtils.clamp(p.x, -TABLE.hx + 0.2, TABLE.hx - 0.2), THREE.MathUtils.clamp(p.z, -TABLE.hz + 0.2, TABLE.hz - 0.2), isFlask ? 'flask' : 'tube');
      heldKey = null;
      triggerHandAnim('place', 0.42);
      return say(`${isFlask ? 'Cam balon' : 'Yeni tüp'} masaya kondu (${tubes.length}/${MAX_TUBES}).`, 'ok');
    }

    if (heldKey === 'pipet' || heldKey === 'buret') {
      if (kind === 'bottle') {
        const k = target.userData.key;
        if (SUBSTANCES[k]?.kind !== 'liquid') return say('Pipet ve büret yalnızca sıvılarla doldurulur.', 'warn');
        loadedKey = k;
        triggerHandAnim('grab', 0.4);
        return say(`${itemName(heldKey)} ${itemName(k)} ile dolduruldu. Tüpe tıklayarak dökün.`, 'ok');
      }
      if (kind === 'tube') {
        if (!loadedKey) return say('Önce bir sıvı şişesine tıklayarak doldurun.', 'warn');
        triggerHandAnim('pour', 0.45);
        return dispenseFromTool(target, heldKey);
      }
      heldKey = null;
      loadedKey = null;
      triggerHandAnim('place', 0.36);
      return say('Pipet/büret bırakıldı.', 'info');
    }

    if (heldKey) {
      const s = SUBSTANCES[heldKey];
      if (kind === 'bottle') {
        if (target.userData.key === heldKey) { heldKey = null; triggerHandAnim('place', 0.36); return say('Bıraktınız.', 'info'); }
        heldKey = target.userData.key;
        triggerHandAnim('grab', 0.42);
        return say(`${itemName(heldKey)} elinizde. Bir tüpe ya da ocağa tıklayın.`, 'info');
      }
      if (kind === 'tube') {
        if (heldKey === 'termometre') { triggerHandAnim('grab', 0.36); return say(`Sıcaklık: ${target.userData.temp.toFixed(1)} °C`, 'info'); }
        if (s.tool) { heldKey = null; triggerHandAnim('place', 0.36); return say(`${s.name} tüpe kullanılmaz; bıraktınız.`, 'warn'); }
        triggerHandAnim('pour', 0.48);
        return pour(target, heldKey);
      }
      if (kind === 'burner') {
        if (heldKey === 'kibrit') {
          if (!requirePpe('light', 'Ocağı yakma')) return null;
          lit = true; heldKey = null; startFlameSound();
          triggerHandAnim('place', 0.4);
          return say(tripodOn ? 'Ocak yandı. Tüpü amyant telinin üstüne koyun.' : 'Ocak yandı. Önce üç ayaklıyı ocağın üstüne koyun.', 'ok');
        }
        if (heldKey === 'tripod') {
          if (tripodOn) return say('Üç ayaklı zaten ocağın üstünde.', 'warn');
          tripodOn = true; heldKey = null;
          triggerHandAnim('place', 0.42);
          return say('Üç ayaklı kuruldu. Tüpü amyant telinin üstüne koyup ısıtın.', 'ok');
        }
        heldKey = null;
        triggerHandAnim('place', 0.36);
        return say(`${s.name} ocakta kullanılmaz; bıraktınız.`, 'warn');
      }
      if (kind === 'tripod') return say('Üç ayaklı ocağın üstünde; ocağa tıklayın.', 'info');
      heldKey = null;
      triggerHandAnim('place', 0.36);
      return say(`${s.name} bırakıldı.`, 'info');
    }

    if (kind === 'bottle') {
      heldKey = target.userData.key;
      triggerHandAnim('grab', 0.44);
      return say(`${itemName(heldKey)} elinizde. Bir tüpe ya da ocağa tıklayın.`, 'info');
    }
    if (kind === 'tube') {
      if (stirrerTube === target) stirrerTube = null;
      if (phTube === target) { phTube = null; phArmDip = 0; }
      target.userData.onMachine = null;
      carried = target;
      triggerHandAnim('grab', 0.42);
      return say('Tüpü aldınız. Masaya veya bir makineye tıklayın ya da Q ile bırakın.', 'info');
    }
    if (kind === 'tripod') {
      tripodOn = false;
      heldKey = 'tripod';
      triggerHandAnim('grab', 0.42);
      return say('Üç ayaklıyı aldınız. Bırakmak için tıklayın ya da Q.', 'info');
    }
    if (kind === 'burner') {
      triggerHandAnim('grab', 0.32);
      lit = !lit;
      if (lit) startFlameSound(); else stopFlameSound();
      const note = lit && !tripodOn ? ' Üç ayaklıyı koymayı unutmayın.' : '';
      return say(lit ? `Ocak yandı.${note}` : 'Ocak söndü.', 'info');
    }
    return null;
  };

  const onContextMenu = e => e.preventDefault();
  renderer.domElement.addEventListener('contextmenu', onContextMenu);
  const onPointerDown = e => {
    press = { x: e.clientX, y: e.clientY, moved: false, lx: e.clientX, ly: e.clientY, button: e.button };
    renderer.domElement.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = e => {
    if (!press) return;
    if (!press.moved && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 6) { press.moved = true; dragging = true; camTween = null; }
    if (dragging) {
      player.yaw -= (e.clientX - press.lx) * 0.005;
      player.pitch = THREE.MathUtils.clamp(player.pitch - (e.clientY - press.ly) * 0.004, -1.2, 1.2);
    }
    press.lx = e.clientX;
    press.ly = e.clientY;
  };
  const onPointerUp = e => {
    if (!press) return;
    if (!press.moved && press.button === 0) { interact(); }
    press = null;
    dragging = false;
    renderer.domElement.releasePointerCapture?.(e.pointerId);
  };
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointercancel', onPointerUp);

  // ---------- Her karede ----------
  const collidesTable = (x, z) => {
    if (Math.abs(x) < TABLE.hx + 0.22 && Math.abs(z) < TABLE.hz + 0.22) return true;
    if (Math.abs(x - LEFT_BENCH.x) < LEFT_BENCH.hx + 0.2 && Math.abs(z - LEFT_BENCH.z) < LEFT_BENCH.hz + 0.2) return true;
    if (Math.abs(x - RIGHT_BENCH.x) < RIGHT_BENCH.hx + 0.2 && Math.abs(z - RIGHT_BENCH.z) < RIGHT_BENCH.hz + 0.2) return true;
    return false;
  };
  const lookWithKeys = dt => {
    const turn = (keys.has('l') ? 1 : 0) - (keys.has('j') ? 1 : 0);
    const tilt = (keys.has('i') ? 1 : 0) - (keys.has('k') ? 1 : 0);
    if (turn || tilt) camTween = null;
    if (turn) player.yaw -= turn * 1.8 * dt;
    if (tilt) player.pitch = THREE.MathUtils.clamp(player.pitch + tilt * 1.2 * dt, -1.2, 1.2);
  };
  const movePlayer = dt => {
    lookWithKeys(dt);
    const forward = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const strafe = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    moving = Boolean(forward || strafe);
    if (!moving) return;
    camTween = null;
    const sin = Math.sin(player.yaw);
    const cos = Math.cos(player.yaw);
    let dx = -sin * forward + cos * strafe;
    let dz = -cos * forward - sin * strafe;
    const len = Math.hypot(dx, dz) || 1;
    dx = (dx / len) * PLAYER_SPEED * dt;
    dz = (dz / len) * PLAYER_SPEED * dt;
    const nx = THREE.MathUtils.clamp(player.x + dx, ROOM.minX, ROOM.maxX);
    const nz = THREE.MathUtils.clamp(player.z + dz, ROOM.minZ, ROOM.maxZ);
    if (!collidesTable(nx, player.z)) player.x = nx;
    if (!collidesTable(player.x, nz)) player.z = nz;
  };

  const step = dt => {
    time += dt;
    movePlayer(dt);
    if (camTween) {
      camTween.t = Math.min(1, camTween.t + dt * 3.6);
      const k = 1 - (1 - camTween.t) ** 3;
      player.x = THREE.MathUtils.lerp(camTween.sx, camTween.gx, k);
      player.z = THREE.MathUtils.lerp(camTween.sz, camTween.gz, k);
      player.yaw = THREE.MathUtils.lerp(camTween.sy, camTween.gy, k);
      player.pitch = THREE.MathUtils.lerp(camTween.sp, camTween.gp, k);
      if (camTween.t >= 1) camTween = null;
    }
    camera.position.set(player.x, 1.45, player.z);
    camera.rotation.set(player.pitch, player.yaw, 0);
    if (shake > 0) {
      shake = Math.max(0, shake - dt * 2.2);
      camera.position.x += (Math.random() - 0.5) * shake * 0.08;
      camera.position.y += (Math.random() - 0.5) * shake * 0.08;
    }
    blastLight.intensity = Math.max(0, blastLight.intensity - dt * 8);

    // Giyme animasyonu
    for (let i = equipTweens.length - 1; i >= 0; i -= 1) {
      const tw = equipTweens[i];
      tw.t = Math.min(1, tw.t + dt / 0.72);
      camera.getWorldPosition(_vEye);
      _vFwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
      _vGoal.copy(_vEye).add(_vFwd.multiplyScalar(0.38));
      const arc = Math.sin(tw.t * Math.PI) * 0.14;
      _vLerp.copy(tw.from).lerp(_vGoal, 1 - (1 - tw.t) ** 2);
      _vLerp.y += arc;
      if (tw.mesh.parent === rack) tw.mesh.position.copy(rack.worldToLocal(_vLerp));
      tw.mesh.visible = tw.t < 1;
      if (tw.t >= 1) { finishEquip(tw.key); equipTweens.splice(i, 1); tw.mesh.visible = false; }
    }

    // Eklemli el, bilek ve parmak kinematiği
    if (handAnim.phase !== 'idle') {
      handAnim.t += dt / handAnim.dur;
      if (handAnim.t >= 1) { handAnim.phase = 'idle'; handAnim.t = 0; handAnim.key = null; }
    }
    const p = Math.min(1, handAnim.t);
    const arc = Math.sin(p * Math.PI);
    const bob = moving ? Math.sin(time * 9) * 0.012 : Math.sin(time * 1.6) * 0.003;
    const isHolding = Boolean(heldKey || carried);

    let rX = 0.28, rY = -0.32 + bob, rZ = -0.46;
    let rRotX = 0, rRotY = 0, rRotZ = 0;
    let lX = -0.28, lY = -0.32 + bob, lZ = -0.46;
    let lRotX = 0, lRotY = 0, lRotZ = 0;
    let rCurl = isHolding ? 0.86 : 0.26;
    let lCurl = 0.26;
    let rSpread = isHolding ? 0.01 : 0.05;
    let lSpread = 0.05;

    if (handAnim.phase === 'grab') {
      rZ = -0.46 - arc * 0.24;
      rY = -0.32 + bob + arc * 0.09;
      rX = 0.28 - arc * 0.08;
      rRotX = -arc * 0.32;
      rCurl = p < 0.45 ? THREE.MathUtils.lerp(0.18, 0.04, p / 0.45) : THREE.MathUtils.lerp(0.04, isHolding ? 0.88 : 0.35, (p - 0.45) / 0.55);
      rSpread = p < 0.45 ? 0.14 : 0.02;
    } else if (handAnim.phase === 'pour') {
      rZ = -0.46 - arc * 0.28;
      rY = -0.32 + bob + arc * 0.16;
      rX = 0.28 - arc * 0.14;
      rRotX = -arc * 0.42;
      rRotZ = arc * 0.92;
      rCurl = 0.82;
    } else if (handAnim.phase === 'swirl') {
      const ang = p * Math.PI * 6;
      rX = 0.28 + Math.cos(ang) * 0.032 * arc;
      rY = -0.30 + bob + Math.sin(ang) * 0.022 * arc;
      rRotZ = Math.sin(ang) * 0.26 * arc;
      rRotX = Math.cos(ang) * 0.14 * arc;
      rCurl = 0.84;
    } else if (handAnim.phase === 'place') {
      rZ = -0.46 - arc * 0.22;
      rY = -0.32 + bob + arc * 0.06;
      rX = 0.28 - arc * 0.08;
      rRotX = -arc * 0.26;
      rCurl = p < 0.55 ? THREE.MathUtils.lerp(0.75, 0.06, p / 0.55) : THREE.MathUtils.lerp(0.06, 0.26, (p - 0.55) / 0.45);
      rSpread = arc * 0.12 + 0.04;
    } else if (handAnim.phase === 'wear') {
      if (handAnim.key === 'gozluk') {
        rY = -0.32 + arc * 0.34; rZ = -0.46 + arc * 0.14; rX = 0.28 - arc * 0.09; rRotX = -arc * 0.6;
        lY = -0.32 + arc * 0.34; lZ = -0.46 + arc * 0.14; lX = -0.28 + arc * 0.09; lRotX = -arc * 0.6;
        rCurl = lCurl = 0.72;
      } else if (handAnim.key === 'eldiven') {
        rY = -0.32 + arc * 0.12; rZ = -0.46 - arc * 0.12; rRotY = -arc * 0.3;
        lY = -0.32 + arc * 0.12; lZ = -0.46 - arc * 0.12; lRotY = arc * 0.3;
        rCurl = lCurl = 0.18 + Math.sin(p * Math.PI * 3) * 0.35;
        rSpread = lSpread = 0.11;
      } else {
        rY = -0.32 + arc * 0.14; rX = 0.28 - arc * 0.12; rRotZ = arc * 0.45;
        lY = -0.32 + arc * 0.14; lX = -0.28 + arc * 0.12; lRotZ = -arc * 0.45;
        rCurl = lCurl = 0.64;
      }
    }

    rightHand.position.set(rX, rY, rZ);
    rightRig.wrist.rotation.set(rRotX, rRotY, rRotZ);
    leftHand.position.set(lX, lY, lZ);
    leftRig.wrist.rotation.set(lRotX, lRotY, lRotZ);
    applyFingerPose(rightRig, rCurl, rSpread);
    applyFingerPose(leftRig, lCurl, lSpread);

    if (heldObj && heldEquipProgress < 1) {
      heldEquipProgress = Math.min(1, heldEquipProgress + dt * 3.5);
      const targetScale = (heldKey === 'termometre' || heldKey === 'radyasyon') ? 0.83 : 0.76;
      const s = 0.45 + (targetScale - 0.45) * (1 - (1 - heldEquipProgress) ** 2);
      heldObj.scale.setScalar(s);
    }

    if (carried) {
      _vInHand.set(rX - 0.015, rY + 0.09, rZ - 0.08);
      carried.position.lerp(camera.localToWorld(_vInHand), Math.min(1, dt * 13));
    }

    let activeFlame = null;
    for (const tube of tubes) {
      const d = tube.userData;
      const inRange = Math.hypot(tube.position.x - BURNER_POS[0], tube.position.z - BURNER_POS[1]) < HEAT_RANGE;
      const onGauze = tripodOn && inRange && tube !== carried && !d.onMachine;
      if (lit && onGauze && d.temp >= 65) {
        const em = flameEmissionFor(d.contents);
        if (em) activeFlame = em;
      }
    }
    flame.visible = lit;
    tripod.visible = tripodOn;
    if (lit) {
      flame.scale.set(1 + Math.sin(time * 18) * 0.08, 1 + Math.sin(time * 23) * 0.12, 1 + Math.sin(time * 18) * 0.08);
      const cLerp = Math.min(1, dt * 6);
      outerFlame.material.color?.lerp?.(tmpColor.set(activeFlame ? activeFlame.color : 0xff7a1a), cLerp);
      outerFlame.material.emissive?.lerp?.(tmpColor.set(activeFlame ? activeFlame.color : 0xff5500), cLerp);
      innerFlame.material.color?.lerp?.(tmpColor.set(activeFlame ? activeFlame.color : 0x64d8ff), cLerp);
      flameLight.color?.lerp?.(tmpColor.set(activeFlame ? activeFlame.color : 0xff8a2b), cLerp);
    }
    flameLight.position.set(BURNER_POS[0], TOP + 0.34, BURNER_POS[1]);
    flameLight.intensity = lit ? 1.2 + Math.sin(time * 15) * 0.15 : 0;

    // Makine animasyonları
    // 1. Manyetik karıştırıcı
    hotplateMat.emissiveIntensity = THREE.MathUtils.lerp(hotplateMat.emissiveIntensity, stirrerMode === 2 ? 0.55 : 0, Math.min(1, dt * 3));
    stirMagnet.visible = Boolean(stirrerTube && stirrerTube.userData.contents.length > 0);
    if (stirrerMode > 0 && stirMagnet.visible) {
      stirMagnet.rotation.y += dt * (stirrerMode === 2 ? 26 : 16);
      if (Math.random() < dt * 7) {
        spawn(STIRRER_POS[0] + (Math.random() - 0.5) * 0.05, TOP + 0.24, STIRRER_POS[1] - 0.02, 0xdcf5ff, 0.35, 0.05, 0.55);
      }
    }

    // 2. pH Metre kolu
    const targetArmRot = phArmDip ? 0.35 : 0;
    phArm.rotation.z = THREE.MathUtils.lerp(phArm.rotation.z, targetArmRot, Math.min(1, dt * 6));

    // 3. Santrifüj
    const targetLidRot = centLidOpen ? -1.25 : 0;
    centrifugeLid.rotation.x = THREE.MathUtils.lerp(centrifugeLid.rotation.x, targetLidRot, Math.min(1, dt * 7));
    if (centState === 'spinning') {
      centTimer -= dt;
      centRpm = THREE.MathUtils.lerp(centRpm, centTimer > 0.7 ? 4000 : 0, Math.min(1, dt * 4));
      centrifugeRotor.rotation.y += (centRpm / 60) * Math.PI * 2 * dt * 0.2;
      if (centAudioNode) centAudioNode.osc.frequency.value = 85 + (centRpm / 4000) * 240;
      if (centTimer <= 0) {
        centState = 'done';
        centRpm = 0;
        centLidOpen = true;
        stopCentSound();
        centScreen.draw('SANTRİFÜJ', 'TAMAMLANDI', '#82f5b1', 'Kapak açık · Tıkla al');
        if (centTube) {
          const c = centTube.userData.contents;
          const resultNote = c.includes('yag') && c.includes('su')
            ? 'Yağ ve su katmanları keskin biçimde ayrıştırıldı.'
            : c.includes('cinko_toz') || c.includes('kalsiyum_karbonat')
              ? 'Katı çökelti tüp dibinde sıkı pelet olarak toplandı.'
              : 'Çözelti santrifüj edilip berraklaştırıldı.';
          say(`Santrifüj tamamlandı! ${resultNote} Tüpü almak için tekrar tıklayın.`, 'ok');
        }
      }
    } else if (centRpm > 5) {
      centRpm = THREE.MathUtils.lerp(centRpm, 0, Math.min(1, dt * 4));
      centrifugeRotor.rotation.y += (centRpm / 60) * Math.PI * 2 * dt * 0.2;
    }

    // 4. Spektrofotometre
    if (spectroScanTimer > 0) {
      spectroScanTimer -= dt;
      spectroDoor.rotation.x = THREE.MathUtils.lerp(spectroDoor.rotation.x, -0.75, Math.min(1, dt * 10));
      beamMat.opacity = 0.85;
    } else {
      spectroDoor.rotation.x = THREE.MathUtils.lerp(spectroDoor.rotation.x, 0, Math.min(1, dt * 7));
      beamMat.opacity = 0.22;
    }

    // 5. Damıtma ünitesi
    mantleMat.emissiveIntensity = THREE.MathUtils.lerp(mantleMat.emissiveIntensity, distRunning ? 0.65 : 0, Math.min(1, dt * 3));
    if (distRunning) {
      distTimer -= dt;
      const goalTemp = distOutput.includes('Etanol') ? 78.4 : 100.0;
      distTemp = THREE.MathUtils.lerp(distTemp, goalTemp, Math.min(1, dt * 1.4));
      if (Math.random() < dt * 8) {
        spawn(DISTILLER_POS[0], TOP + 0.26, DISTILLER_POS[1] + 0.2, 0xffffff, 0.45, 0.04, 0.7);
      }
      if (distTimer <= 1.8) distLiquid.visible = true;
      if (distTimer <= 0) {
        distRunning = false;
        distLiquid.visible = true;
        distScreen.draw('DAMITMA', `${goalTemp.toFixed(1)} °C`, '#82f5b1', 'Tamamlandı ✓');
        if (distSource && distSource.userData.contents.length > 1) {
          distSource.userData.temp = Math.min(90, distTemp);
        }
        say(`Damıtma tamamlandı: ${distOutput} toplama balonunda saflaştırıldı!`, 'ok');
      }
    } else {
      distTemp = THREE.MathUtils.lerp(distTemp, 20, Math.min(1, dt * 0.4));
    }

    // 6. Çeker aspiratör fanı
    if (extractorOn) {
      fanGroup.rotation.y += dt * 16;
    }

    // Isınma ve tüp fiziği
    for (const tube of tubes) {
      const d = tube.userData;
      const inRange = Math.hypot(tube.position.x - BURNER_POS[0], tube.position.z - BURNER_POS[1]) < HEAT_RANGE;
      const onGauze = tripodOn && inRange && tube !== carried && !d.onMachine;
      const onHotStirrer = d.onMachine === 'stirrer' && stirrerMode === 2;
      const heating = (lit && onGauze) || (onHotStirrer && d.temp < 85);
      if (d.placeTarget) {
        d.placeTarget.t = Math.min(1, d.placeTarget.t + dt / 0.34);
        const k = 1 - (1 - d.placeTarget.t) ** 3;
        const arcY = Math.sin(d.placeTarget.t * Math.PI) * 0.12;
        tube.position.x = THREE.MathUtils.lerp(d.placeTarget.sx, d.placeTarget.x, k);
        tube.position.y = THREE.MathUtils.lerp(d.placeTarget.sy, d.placeTarget.y, k) + arcY;
        tube.position.z = THREE.MathUtils.lerp(d.placeTarget.sz, d.placeTarget.z, k);
        if (d.placeTarget.t >= 1) d.placeTarget = null;
      } else if (tube !== carried && !d.onMachine) {
        const yGoal = onGauze ? TOP + 0.72 : TOP + 0.22;
        tube.position.y += (yGoal - tube.position.y) * Math.min(1, dt * 8);
      }
      const r = stepTemperature(d.temp, d.amounts, dt, heating);
      d.temp = r.temp;
      if (r.evaporatedMl > 0 && d.contents.includes('su')) {
        d.amounts.su = Math.max(0, (d.amounts.su ?? 0) - r.evaporatedMl);
        if (d.amounts.su <= 0.5) {
          delete d.amounts.su;
          d.contents = d.contents.filter(k => k !== 'su');
          d.reacted.delete('kaynama');
          d.fx = d.fx.filter(f => f.type !== 'steam');
          evaporatedOnce = true;
          say('Su tamamen buharlaştı ve havaya karıştı.', 'info');
        }
      }
      if (heating && d.contents.includes('su') && d.temp >= 99.5 && Math.random() < dt * 6) {
        spawn(tube.position.x + (Math.random() - 0.5) * 0.06, tube.position.y + 0.15, tube.position.z, 0xffffff, 0.9, 0.08, 2.0);
      }
      checkReactions(tube);

      const level = fillFraction(d.amounts, d.capacity);
      d.content.visible = level > 0.001;
      if (d.content.visible) {
        const h = Math.max(0.001, level * CONTENT_H);
        d.content.scale.y = h;
        d.content.position.y = -0.18;
        d.content.material.color.lerp(d.reactionColor ?? averageColor(d), Math.min(1, dt * (d.onMachine === 'stirrer' && stirrerMode > 0 ? 10 : 4)));
      }
      const pv = tubePhaseVisual(d.contents, d.reacted);
      if (d.precipitate) {
        d.precipitate.visible = Boolean(pv.precipitateColor);
        if (pv.precipitateColor) d.precipitate.material.color.set(pv.precipitateColor);
      }
      if (d.topLayer) {
        d.topLayer.visible = Boolean(pv.topLayerColor) && level > 0.08;
        if (d.topLayer.visible) {
          d.topLayer.material.color.set(pv.topLayerColor);
          d.topLayer.position.y = -0.18 + Math.max(0.04, level * CONTENT_H) - 0.018;
        }
      }
      const fxRateMul = extractorOn ? 0.4 : 1;
      for (const fx of d.fx) {
        if (d.temp < fx.minTemp) continue;
        const spec = FX[fx.type];
        d.emitAcc[fx.type] = (d.emitAcc[fx.type] || 0) + dt * spec.rate * fxRateMul;
        while (d.emitAcc[fx.type] >= 1) {
          d.emitAcc[fx.type] -= 1;
          spawn(tube.position.x, tube.position.y + spec.y - 0.22, tube.position.z, spec.color, spec.vy, spec.spread, extractorOn ? spec.life * 0.45 : spec.life);
        }
      }
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (pLife[i] <= 0) continue;
      pLife[i] -= dt * (extractorOn ? 2.4 : 1);
      if (pLife[i] <= 0) { pPos[i * 3 + 1] = -100; continue; }
      pPos[i * 3] += pVel[i * 3] * dt;
      pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
      pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
      pVel[i * 3 + 1] -= dt * 0.6;
    }
    pGeo.attributes.position.needsUpdate = true;
    pGeo.attributes.color.needsUpdate = true;

    // Elde tutulan alet & cihaz ekranı + lazer ışını + saat güncellemesi
    updateWallClock();
    syncHeld();
    if (heldTongsSampleMesh) heldTongsSampleMesh.visible = Boolean(tongsSample);
    if (heldDispenseFill) {
      heldDispenseFill.visible = Boolean(loadedKey);
      if (loadedKey && SUBSTANCES[loadedKey]) heldDispenseFill.material.color.set(SUBSTANCES[loadedKey].color);
    }
    const hit = hitCenter();
    const root = hit ? rootOf(hit.object) : null;
    const rKind = root?.userData.kind;

    // Lazerli termometre: gerçek kırmızı lazer ışını + hedef nokta + canlı el içi OLED
    if (heldKey === 'termometre' && heldThermoMuzzle) {
      camera.updateMatrixWorld?.(true);
      heldThermoMuzzle.getWorldPosition(_vLaserStart);
      if (hit?.point) {
        _vLaserEnd.copy(hit.point);
      } else {
        camera.getWorldPosition(_vEye);
        _vFwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
        _vLaserEnd.copy(_vEye).add(_vFwd.multiplyScalar(3.6));
      }
      const dx = _vLaserEnd.x - _vLaserStart.x;
      const dy = _vLaserEnd.y - _vLaserStart.y;
      const dz = _vLaserEnd.z - _vLaserStart.z;
      const dist = Math.max(0.05, Math.hypot(dx, dy, dz));
      laserBeamGroup.position.set((_vLaserStart.x + _vLaserEnd.x) * 0.5, (_vLaserStart.y + _vLaserEnd.y) * 0.5, (_vLaserStart.z + _vLaserEnd.z) * 0.5);
      laserBeamGroup.scale.set(1, 1, dist);
      laserBeamGroup.lookAt(_vLaserEnd);
      laserBeamGroup.visible = true;
      laserDot.position.copy(_vLaserEnd);
      laserDot.visible = Boolean(hit?.point);
    } else {
      laserBeamGroup.visible = false;
      laserDot.visible = false;
    }

    const measuring = heldKey === 'termometre' || heldKey === 'radyasyon' || rKind === 'balance' || rKind === 'phmeter' || rKind === 'spectro' || rKind === 'centrifuge' || rKind === 'distiller';
    lcd.hidden = !measuring;
    if (measuring) {
      if (heldKey === 'termometre') {
        lcdTitle.textContent = 'Kızılötesi Lazer Termometre';
        const t = rKind === 'tube' ? root : null;
        let surfaceTemp = null;
        if (t) {
          surfaceTemp = t.userData.temp;
        } else if (rKind === 'burner') {
          surfaceTemp = lit ? 420.0 : 22.4;
        } else if (rKind === 'distiller') {
          surfaceTemp = distTemp;
        } else if (rKind === 'stirrer') {
          surfaceTemp = stirrerMode === 2 ? 85.0 : stirrerMode === 1 ? 42.0 : 21.5;
        } else if (hit?.point) {
          const dBurner = Math.hypot(hit.point.x - BURNER_POS[0], hit.point.z - BURNER_POS[1]);
          surfaceTemp = lit && dBurner < 0.7 ? 21.2 + Math.max(0, 0.7 - dBurner) * 48 : 21.2;
        }
        lcdVal.textContent = surfaceTemp !== null ? `${surfaceTemp.toFixed(1)} °C` : '— °C';
        const flameEm = t ? flameEmissionFor(t.userData.contents) : null;
        lcdInfo.textContent = t
          ? `${tubeInfo(t)}${flameEm ? ` · Alev: ${flameEm.label} (${flameEm.wavelength} nm)` : ''}`
          : rKind === 'burner'
            ? (lit ? 'Brülör alev konisi aktif (~420 °C)' : 'Brülör kapalı (22.4 °C)')
            : rKind === 'distiller'
              ? `Damıtma kolonu (${distRunning ? 'ısıtıyor' : 'beklemede'})`
              : hit?.point
                ? 'Yüzey IR okuması (tüp veya brülöre doğrultun)'
                : 'Lazeri bir tüp veya cihaza doğrultun';
        if (heldThermoScreen) {
          const accent = surfaceTemp !== null && surfaceTemp >= 60 ? '#ff8a65' : '#86f5bf';
          const tag = t ? (flameEm ? `Alev: ${flameEm.element}` : 'Tüp okundu') : rKind === 'burner' ? 'Brülör' : hit?.point ? 'Yüzey IR' : 'Nişan al';
          heldThermoScreen.draw('LAZER IR', surfaceTemp !== null ? `${surfaceTemp.toFixed(1)}°C` : 'ODAK', accent, tag);
        }
      } else if (heldKey === 'radyasyon') {
        lcdTitle.textContent = 'Geiger Radyasyon Ölçer';
        const dose = doseRate(sourcesNear());
        lcdVal.textContent = `${dose} µSv/h`;
        lcdInfo.textContent = boxItems.length || tongsSample ? (dose > 5 ? 'Yüksek doz! Uzaklaşın.' : 'Doz izlenebilir düzeyde.') : 'Çevrede radyoaktif kaynak yok.';
        if (heldGeigerScreen) {
          heldGeigerScreen.draw('GEIGER', `${dose} µSv`, dose > 5 ? '#ff7043' : '#ffe066', dose > 5 ? 'Yüksek doz!' : 'İzleniyor');
        }
      } else if (rKind === 'phmeter') {
        lcdTitle.textContent = 'Dijital pH & İletkenlik';
        lcdVal.textContent = phReading ? `pH ${phReading.pH.toFixed(2)}` : 'pH —';
        lcdInfo.textContent = phReading ? `${phReading.label} · ${phReading.cond.toFixed(1)} mS/cm` : 'Tüp yerleştirin veya ölçmek için tıklayın';
      } else if (rKind === 'centrifuge') {
        lcdTitle.textContent = 'Santrifüj';
        lcdVal.textContent = `${Math.round(centRpm)} RPM`;
        lcdInfo.textContent = centState === 'spinning' ? 'Yüksek hızda ayrıştırma sürüyor…' : centTube ? 'Tüp hazır · Almak için tıklayın' : 'Tüp yükleyip tıklayın';
      } else if (rKind === 'spectro') {
        lcdTitle.textContent = 'UV-Vis Spektrofotometre';
        lcdVal.textContent = spectroResult ? spectroResult.peak : 'λ — nm';
        lcdInfo.textContent = spectroResult ? `Absorbans: ${spectroResult.abs}` : 'Analiz için tıklayın';
      } else if (rKind === 'distiller') {
        lcdTitle.textContent = 'Damıtma Ünitesi';
        lcdVal.textContent = `${distTemp.toFixed(1)} °C`;
        lcdInfo.textContent = distRunning ? `${distOutput} ayrıştırılıyor…` : 'Su/etanol karışımını damıtmak için tıklayın';
      } else {
        lcdTitle.textContent = 'Dijital tartı';
        if (carried) {
          const mix = amountsMixture(carried.userData.amounts);
          lcdVal.textContent = `${mix.massG.toFixed(2)} g`;
          lcdInfo.textContent = `${mix.volumeMl.toFixed(1)} mL tüp içeriği · Tartmak için tıklayın`;
        } else {
          const m = heldKey ? itemMass(heldKey) : null;
          lcdVal.textContent = m === null ? '0.00 g' : `${m.toFixed(2)} g`;
          lcdInfo.textContent = heldKey ? `${itemName(heldKey)} · Tıklayıp tartın` : 'Elinde maddeyle tartıya bakın';
        }
      }
    }

    let hint = '';
    let info = '';
    if (carried) {
      if (rKind === 'stirrer') hint = 'Tüpü manyetik karıştırıcıya yerleştir';
      else if (rKind === 'phmeter') hint = 'Tüpü pH metresiyle ölç';
      else if (rKind === 'centrifuge') hint = 'Tüpü santrifüje yükle';
      else if (rKind === 'spectro') hint = 'Çözeltiyi UV-Vis spektrofotometrede tara';
      else if (rKind === 'distiller') hint = 'Karışımı damıtma ünitesine aktar';
      else if (rKind === 'sink') hint = 'Tüpü muslukta yıka ve soğut';
      else hint = 'Tüp elinizde: masaya/makineye tıklayın, R çalkalar, Q bırakır';
    }
    else if (heldKey === 'cimbiz') hint = tongsSample ? `Cımbızda ${tongsSample}: kutuya tıklayarak geri koyun` : 'Cımbız: kutuya bakıp tıklayın';
    else if (heldKey === 'termometre') hint = 'Lazer termometre aktif: ışını tüp veya cihaza tutun';
    else if (heldKey === 'radyasyon') hint = 'Radyasyon ölçer elinizde: kutuya ya da örneğe yaklaşın';
    else if (heldKey === 'tup' || heldKey === 'balon') hint = 'Kap elinizde: masanın boş bir yerine tıklayın';
    else if (heldKey === 'pipet' || heldKey === 'buret') hint = loadedKey ? `${itemName(heldKey)} (${itemName(loadedKey)}): tüpe tıklayarak dökün` : 'Pipet/büret: önce bir sıvı şişesine tıklayın';
    else if (heldKey) hint = `Elinizde ${itemName(heldKey)}: tüpe/ocağa tıklayın, boşluğa tıklayın ya da Q`;
    else if (rKind === 'bottle') hint = `Al: ${itemName(root.userData.key)}`;
    else if (rKind === 'tube') { hint = 'Tüp: elinizde malzeme varsa dökün, yoksa alın (R: çalkala)'; info = tubeInfo(root); }
    else if (rKind === 'stirrer') hint = `Manyetik Karıştırıcı (${stirrerMode === 0 ? 'Kapalı' : stirrerMode === 1 ? '600 RPM' : '900 RPM + Isıtma'})`;
    else if (rKind === 'phmeter') hint = 'Dijital pH & İletkenlik Ölçer: ölçüm için tıklayın';
    else if (rKind === 'centrifuge') hint = centState === 'spinning' ? 'Santrifüj dönüyor…' : 'Santrifüj: kapak / başlat / tüp al';
    else if (rKind === 'spectro') hint = 'UV-Vis Spektrofotometre: çözeltiyi analiz et';
    else if (rKind === 'distiller') hint = distRunning ? 'Damıtma sürüyor (durdurmak için tıklayın)' : 'Damıtma Ünitesi: karışımı saflaştır';
    else if (rKind === 'extractor') hint = `Çeker Aspiratör (${extractorOn ? 'Açık' : 'Kapalı'})`;
    else if (rKind === 'sink') hint = 'Laboratuvar Evyesi & Musluk';
    else if (rKind === 'burner') hint = lit ? 'Ocağı söndür' : 'Ocağı yak (kibrit, gözlük ve üç ayaklı gerekir)';
    else if (rKind === 'tripod') hint = 'Üç ayaklıyı al';
    else if (rKind === 'ppe') hint = `Giy: ${itemName(root.userData.key)}`;
    else if (rKind === 'box') hint = boxOpen ? 'Kutu açık: cımbızla örnek alın' : 'Kutuyu aç (radyoaktif örnekler içinde)';
    else if (rKind === 'board') {
      const e = elementAtUv(hit.uv);
      if (e) { const i = elementInfo(e.symbol); hint = `${i.name} (${i.symbol}) · ${i.category} · ${i.mass} g/mol${i.radioactive ? ' · RADYOAKTİF' : ''}`; }
      else hint = 'Periyodik tablo';
    }
    else hint = 'W A S D ile gezin, sürükleyerek bakın';
    if (hint !== hintEl.textContent) hintEl.textContent = hint;
    onStatusInfo = info;
  };
  let onStatusInfo = '';

  // ---------- Boyut & WebGL Bağlam Koruması ----------
  const onResize = () => {
    camera.aspect = width() / height();
    camera.updateProjectionMatrix();
    renderer.setSize(width(), height());
  };
  const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  resizeObserver?.observe(container);
  const onContextLost = e => { e.preventDefault?.(); say('WebGL bağlamı geçici olarak duraklatıldı, yeniden bağlanıyor…', 'warn'); };
  const onContextRestored = () => { say('3D grafik bağlamı yenilendi.', 'ok'); };
  renderer.domElement.addEventListener?.('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener?.('webglcontextrestored', onContextRestored);

  // ---------- Temizlik ----------
  let frameId = 0;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    resizeObserver?.disconnect();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('pointermove', onPointerMove);
    renderer.domElement.removeEventListener('pointerup', onPointerUp);
    renderer.domElement.removeEventListener('pointercancel', onPointerUp);
    renderer.domElement.removeEventListener('contextmenu', onContextMenu);
    renderer.domElement.removeEventListener?.('webglcontextlost', onContextLost);
    renderer.domElement.removeEventListener?.('webglcontextrestored', onContextRestored);
    window.removeEventListener('blur', clearKeys);
    document.removeEventListener('visibilitychange', onVisibility);
    scene.traverse(obj => {
      obj.geometry?.dispose();
      if (obj.material) (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach(m => m.dispose());
    });
    extraTextures.forEach(t => t.dispose());
    padKeys.forEach((h, btn) => { btn.removeEventListener('pointerdown', h.down); btn.removeEventListener('pointerup', h.up); });
    stopFlameSound();
    stopCentSound();
    audioCtx?.close?.().catch?.(() => {});
    renderer.dispose();
    renderer.domElement.remove();
    hud.remove();
  };

  // ---------- Ana döngü ----------
  let last = performance.now();
  let heartbeat = 0;
  const loop = now => {
    if (disposed) return;
    if (!container.isConnected) { dispose(); return; }
    frameId = requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    step(dt);
    renderer.render(scene, camera);
    heartbeat += dt;
    if (heartbeat > 0.2) { heartbeat = 0; emit(undefined, undefined, onStatusInfo); }
  };
  frameId = requestAnimationFrame(loop);

  // ---------- Dış arayüz ----------
  return {
    isAlive: () => !disposed && container.isConnected,
    dispose,
    select(key) {
      if (PPE_KEYS.includes(key)) return worn.has(key) ? unequip(key) : equip(key);
      if (carried) dropCarried();
      heldKey = heldKey === key ? null : key;
      triggerHandAnim(heldKey ? 'grab' : 'place', heldKey ? 0.44 : 0.36);
      say(heldKey ? `${itemName(heldKey)} elinizde. Bir tüpe ya da ocağa tıklayın.` : 'Malzeme bırakıldı.', 'info');
      return heldKey;
    },
    toggleBurner() {
      if (!lit && !requirePpe('light', 'Ocağı yakma')) return lit;
      lit = !lit;
      triggerHandAnim('grab', 0.32);
      if (lit) startFlameSound(); else stopFlameSound();
      say(lit ? 'Ocak yandı.' : 'Ocak söndü.', 'info');
      return lit;
    },
    swirl: swirlTube,
    focusView(presetKey) {
      const p = CAM_PRESETS[presetKey];
      if (!p) return false;
      camTween = { sx: player.x, sz: player.z, sy: player.yaw, sp: player.pitch, gx: p.x, gz: p.z, gy: p.yaw, gp: p.pitch, t: 0 };
      say(`Kamera: ${p.label}`, 'info');
      return true;
    },
    useMachine(machineKey) {
      triggerHandAnim('place', 0.4);
      if (machineKey === 'stirrer') return handleStirrer();
      if (machineKey === 'phmeter') return handlePhMeter();
      if (machineKey === 'centrifuge') return handleCentrifuge();
      if (machineKey === 'spectro') return handleSpectro();
      if (machineKey === 'distiller') return handleDistiller();
      if (machineKey === 'extractor') return handleExtractor();
      return null;
    },
    reset() {
      carried = null;
      removeExtraTubes();
      tubes.forEach((tube, i) => {
        const d = tube.userData;
        Object.assign(d, { contents: [], amounts: {}, lastAdded: null, reactionColor: null, fx: [], emitAcc: {}, temp: 20, volume: 1, home: [TUBE_START[i][0], TUBE_START[i][1]], added: {}, onMachine: null });
        d.reacted.clear();
        d.content.visible = false;
        if (d.precipitate) d.precipitate.visible = false;
        if (d.topLayer) d.topLayer.visible = false;
        d.target.set(0xffffff);
        tube.visible = true;
        tube.position.set(TUBE_START[i][0], TOP + 0.22, TUBE_START[i][1]);
      });
      pLife.fill(0);
      for (let i = 0; i < MAX_PARTICLES; i++) pPos[i * 3 + 1] = -100;
      evaporatedOnce = false;
      loadedKey = null;
      lit = false;
      tripodOn = false;
      heldKey = null;
      tongsSample = null;
      handAnim.phase = 'idle';
      handAnim.t = 0;
      boxOpen = false;
      lid.rotation.x = 0;
      boxItems = [...BOX_ITEMS];
      stirrerMode = 0; stirrerTube = null;
      stirScreen.draw('KARIŞTIRICI', 'KAPALI', '#89e8c3', 'Tüp koy / tıkla');
      phReading = null; phArmDip = 0; phTube = null;
      phScreen.draw('pH / İLETKENLİK', 'pH 7.00', '#7ddcb4', 'Hazır');
      centState = 'idle'; centLidOpen = false; centRpm = 0; centTimer = 0; centTube = null; stopCentSound();
      centScreen.draw('SANTRİFÜJ', '0 RPM', '#90caf9', 'Boş · Tıkla aç');
      spectroScanTimer = 0; spectroResult = null;
      spectroScreen.draw('UV-Vis', 'λ — nm', '#7be3ff', 'Analiz hazır');
      distRunning = false; distTimer = 0; distTemp = 20; distSource = null; distOutput = ''; boilLiquid.visible = false; distLiquid.visible = false;
      distScreen.draw('DAMITMA', '20.0 °C', '#ffb74d', 'Tüp yükle / çalıştır');
      extractorOn = false; extRingMat.color.set(0x607d8b);
      balanceScreen.draw('TARTI', '0.00 g', '#82f5b1', 'Hazır');
      camTween = null;
      player.x = 0; player.z = 3.75; player.yaw = 0; player.pitch = -0.11;
      say('Laboratuvar sıfırlandı. Koruyucu ekipmanınızı giymeyi unutmayın.', 'info');
    },
  };
}
