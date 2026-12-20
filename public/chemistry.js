// Kimya laboratuvarı: maddeler, ısınma fiziği, periyodik tablo (118 element), radyasyon.
// Saf JavaScript (tarayıcı bağımlılığı yok): test edilebilir.

// Maddeler. ml: sıvı hacmi; g: katı kütlesi; cp: özgül ısı (J/g·K); density: g/mL.
export const SUBSTANCES = {
  su: { name: 'Su', formula: 'H₂O', density: 1.0, cp: 4.18, kind: 'liquid', ml: 50, color: 0x4a90e2, fill: 0.5 },
  asit: { name: 'Hidroklorik asit', formula: 'HCl (2 M)', density: 1.08, cp: 3.6, kind: 'liquid', ml: 20, color: 0xe6fff2, fill: 0.4 },
  baz: { name: 'Sodyum hidroksit', formula: 'NaOH (1 M)', density: 1.04, cp: 3.7, kind: 'liquid', ml: 20, color: 0xf4f4ff, fill: 0.4 },
  fenolftalein: { name: 'Fenolftalein (indikatör)', formula: 'C₂₀H₁₄O₄', density: 1.0, cp: 2.0, kind: 'liquid', ml: 2, color: 0xfbf3ff, fill: 0.08 },
  toz: { name: 'Beyaz toz (şeker)', formula: 'C₁₂H₂₂O₁₁', density: 1.59, cp: 1.2, kind: 'solid', g: 10, color: 0xf2f2f2, fill: 0.22 },
  tuz: { name: 'Sofra tuzu', formula: 'NaCl', density: 2.16, cp: 0.86, kind: 'solid', g: 10, color: 0xf5fbff, fill: 0.22 },
  efervesan: { name: 'Efervesan tablet', formula: 'NaHCO₃ + asit', density: 1.5, cp: 1.2, kind: 'solid', g: 4, color: 0xffd966, fill: 0.18 },
  kagit: { name: 'Kağıt', formula: 'C₆H₁₀O₅', density: 0.8, cp: 1.3, kind: 'solid', g: 1, color: 0xfffdf5, fill: 0.16 },
  sodyum: { name: 'Sodyum (metal)', formula: 'Na', density: 0.97, cp: 1.23, kind: 'solid', g: 1, color: 0xdfe3e8, fill: 0.06 },
  magnezyum: { name: 'Magnezyum şerit', formula: 'Mg', density: 1.74, cp: 1.02, kind: 'solid', g: 1, color: 0xc9ccd1, fill: 0.06 },
  etanol: { name: 'Etanol (ispirto)', formula: 'C₂H₅OH', density: 0.79, cp: 2.44, kind: 'liquid', ml: 20, color: 0xf7f9ff, fill: 0.4, flammable: true },
  yag: { name: 'Zeytinyağı', formula: 'Yağ asitleri', density: 0.92, cp: 2.0, kind: 'liquid', ml: 15, color: 0xe6c35c, fill: 0.3 },
  permanganat: { name: 'Potasyum permanganat çözeltisi', formula: 'KMnO₄', density: 1.05, cp: 3.9, kind: 'liquid', ml: 10, color: 0x6a1b9a, fill: 0.2 },
  bakir_sulfat: { name: 'Bakır(II) sülfat çözeltisi', formula: 'CuSO₄', density: 1.1, cp: 3.8, kind: 'liquid', ml: 15, color: 0x3f7fd9, fill: 0.25 },
  cinko_toz: { name: 'Çinko tozu', formula: 'Zn', density: 7.1, cp: 0.39, kind: 'solid', g: 3, color: 0x9aa3ad, fill: 0.08 },
  kalsiyum_karbonat: { name: 'Kalsiyum karbonat (kireç tozu)', formula: 'CaCO₃', density: 2.7, cp: 0.82, kind: 'solid', g: 8, color: 0xf5f1e6, fill: 0.2 },
  gumus_nitrat: { name: 'Gümüş nitrat çözeltisi', formula: 'AgNO₃ (0.1 M)', density: 1.02, cp: 3.9, kind: 'liquid', ml: 15, color: 0xedf4ff, fill: 0.25 },
  potasyum_iyodur: { name: 'Potasyum iyodür çözeltisi', formula: 'KI (0.1 M)', density: 1.02, cp: 3.9, kind: 'liquid', ml: 15, color: 0xf8f6e4, fill: 0.25 },
  demir3_klorur: { name: 'Demir(III) klorür', formula: 'FeCl₃ (0.5 M)', density: 1.06, cp: 3.8, kind: 'liquid', ml: 15, color: 0xe3a835, fill: 0.25 },
  tiyosiyanat: { name: 'Potasyum tiyosiyanat', formula: 'KSCN (0.5 M)', density: 1.02, cp: 3.9, kind: 'liquid', ml: 10, color: 0xf5f9ff, fill: 0.2 },
  hidrojen_peroksit: { name: 'Hidrojen peroksit', formula: 'H₂O₂ (%6)', density: 1.02, cp: 4.0, kind: 'liquid', ml: 20, color: 0xe6f8ff, fill: 0.35 },
  kabartma_tozu: { name: 'Sodyum bikarbonat', formula: 'NaHCO₃', density: 2.2, cp: 0.87, kind: 'solid', g: 6, color: 0xffffff, fill: 0.16 },
  sirke: { name: 'Asetik asit (sirke)', formula: 'CH₃COOH', density: 1.01, cp: 3.8, kind: 'liquid', ml: 20, color: 0xfcf9e8, fill: 0.35 },
  amonyak: { name: 'Amonyak çözeltisi', formula: 'NH₃ (1 M)', density: 0.96, cp: 4.1, kind: 'liquid', ml: 20, color: 0xeef5ff, fill: 0.35 },
  lityum_klorur: { name: 'Lityum klorür', formula: 'LiCl (1 M)', density: 1.04, cp: 3.8, kind: 'liquid', ml: 15, color: 0xf4f9ff, fill: 0.25 },
  evrensel_indikator: { name: 'Evrensel indikatör', formula: 'pH Ind.', density: 0.95, cp: 3.2, kind: 'liquid', ml: 2, color: 0x2e7d32, fill: 0.08 },
  kibrit: { name: 'Kibrit', formula: '—', tool: true, color: 0xd32f2f },
  tripod: { name: 'Üç ayaklı + amyant teli', formula: '—', tool: true, color: 0x7a7a7a },
  termometre: { name: 'Lazerli termometre', formula: '—', tool: true, color: 0xe53935 },
  tup: { name: 'Yeni deney tüpü', formula: '—', tool: true, color: 0xdfe9ef },
  pipet: { name: 'Pipet (5 mL)', formula: '—', tool: true, color: 0xe3f2fd, dispense: 5 },
  buret: { name: 'Büret (1 mL damla)', formula: '—', tool: true, color: 0x90a4ae, dispense: 1 },
  balon: { name: 'Cam balon', formula: '—', tool: true, color: 0xe8f5e9 },
  cimbiz: { name: 'Cımbız', formula: '—', tool: true, color: 0xb0bec5 },
  tarti: { name: 'Dijital tartı', formula: '—', tool: true, color: 0x607d8b },
  radyasyon: { name: 'Radyasyon ölçer', formula: '—', tool: true, color: 0x424242 },
  eldiven: { name: 'Eldiven', formula: '—', tool: true, color: 0x42a5f5, ppe: true },
  gozluk: { name: 'Koruyucu gözlük', formula: '—', tool: true, color: 0x90caf9, ppe: true },
  onluk: { name: 'Laboratuvar önlüğü', formula: '—', tool: true, color: 0xf5f5f5, ppe: true },
};

// 118 elementin sembolleri, atom numarasına göre (Z = dizi indeksi + 1)
export const SYMBOLS = ['H','He','Li','Be','B','C','N','O','F','Ne','Na','Mg','Al','Si','P','S','Cl','Ar','K','Ca','Sc','Ti','V','Cr','Mn','Fe','Co','Ni','Cu','Zn','Ga','Ge','As','Se','Br','Kr','Rb','Sr','Y','Zr','Nb','Mo','Tc','Ru','Rh','Pd','Ag','Cd','In','Sn','Sb','Te','I','Xe','Cs','Ba','La','Ce','Pr','Nd','Pm','Sm','Eu','Gd','Tb','Dy','Ho','Er','Tm','Yb','Lu','Hf','Ta','W','Re','Os','Ir','Pt','Au','Hg','Tl','Pb','Bi','Po','At','Rn','Fr','Ra','Ac','Th','Pa','U','Np','Pu','Am','Cm','Bk','Cf','Es','Fm','Md','No','Lr','Rf','Db','Sg','Bh','Hs','Mt','Ds','Rg','Cn','Nh','Fl','Mc','Lv','Ts','Og'];

// Türkçe adlar (aynı sırada)
export const NAMES = ['Hidrojen','Helyum','Lityum','Berilyum','Bor','Karbon','Azot','Oksijen','Flor','Neon','Sodyum','Magnezyum','Alüminyum','Silisyum','Fosfor','Kükürt','Klor','Argon','Potasyum','Kalsiyum','Skandiyum','Titan','Vanadyum','Krom','Mangan','Demir','Kobalt','Nikel','Bakır','Çinko','Galyum','Germanyum','Arsenik','Selenyum','Brom','Kripton','Rubidyum','Stronsiyum','İtriyum','Zirkonyum','Niyobyum','Molibden','Teknesyum','Rutenyum','Rodyum','Paladyum','Gümüş','Kadmiyum','İndiyum','Kalay','Antimon','Tellür','İyot','Ksenon','Sezyum','Baryum','Lantan','Seryum','Praseodim','Neodim','Prometyum','Samaryum','Evropiyum','Gadolinyum','Terbiyum','Disprozyum','Holmiyum','Erbiyum','Tulyum','İterbiyum','Lutesyum','Hafniyum','Tantal','Tungsten','Renyum','Osmiyum','İridyum','Platin','Altın','Cıva','Talyum','Kurşun','Bizmut','Polonyum','Astatin','Radon','Fransiyum','Radyum','Aktinyum','Toryum','Protaktinyum','Uranyum','Neptünyum','Plütonyum','Amerikyum','Küriyum','Berkelyum','Kaliforniyum','Einsteinyum','Fermiyum','Mendelevyum','Nobelyum','Lavrensiyum','Rutherfordyum','Dubniyum','Seaborgiyum','Bohriyum','Hassiyum','Meitneriyum','Darmstadtiyum','Röntgenyum','Kopernikyum','Nihonyum','Flerovyum','Moskovyum','Livermoryum','Tennessin','Oganesson'];

// Kütle (g/mol) ve kategori, Z sırasıyla.
// Kategori: a alkali, e toprak alkali, t geçiş, p diğer metal, m yarı metal, n ametal, h halojen, g soygaz, l lantanit, c aktinit.
const MASS = [1.008,4.0026,6.94,9.012,10.81,12.011,14.007,15.999,18.998,20.180,22.990,24.305,26.982,28.085,30.974,32.06,35.45,39.948,39.098,40.078,44.956,47.867,50.942,51.996,54.938,55.845,58.933,58.693,63.546,65.38,69.723,72.630,74.922,78.971,79.904,83.798,85.468,87.62,88.906,91.224,92.906,95.95,98,101.07,102.91,106.42,107.87,112.41,114.82,118.71,121.76,127.60,126.90,131.29,132.91,137.33,138.91,140.12,140.91,144.24,145,150.36,151.96,157.25,158.93,162.50,164.93,167.26,168.93,173.05,174.97,178.49,180.95,183.84,186.21,190.23,192.22,195.08,196.97,200.59,204.38,207.2,208.98,209,210,222,223,226,227,232.04,231.04,238.03,237,244,243,247,247,251,252,257,258,259,266,267,268,269,270,277,278,281,282,285,286,289,290,293,294,294];
const CAT_STR = 'H n He g Li a Be e B m C n N n O n F h Ne g Na a Mg e Al p Si m P n S n Cl h Ar g K a Ca e Sc t Ti t V t Cr t Mn t Fe t Co t Ni t Cu t Zn t Ga p Ge m As m Se n Br h Kr g Rb a Sr e Y t Zr t Nb t Mo t Tc t Ru t Rh t Pd t Ag t Cd t In p Sn p Sb m Te m I h Xe g Cs a Ba e La l Ce l Pr l Nd l Pm l Sm l Eu l Gd l Tb l Dy l Ho l Er l Tm l Yb l Lu l Hf t Ta t W t Re t Os t Ir t Pt t Au t Hg t Tl p Pb p Bi p Po m At h Rn g Fr a Ra e Ac c Th c Pa c U c Np c Pu c Am c Cm c Bk c Cf c Es c Fm c Md c No c Lr t Rf t Db t Sg t Bh t Hs t Mt t Ds t Rg t Cn t Nh p Fl p Mc p Lv p Ts h Og g';
const CAT_BY_SYMBOL = (() => {
  const parts = CAT_STR.split(' ');
  const map = {};
  for (let i = 0; i < parts.length; i += 2) map[parts[i]] = parts[i + 1];
  return map;
})();


// Kategoriye göre tahmini özgül ısı (J/g·K)
const CATEGORY_CP = { a: 0.9, e: 0.7, t: 0.45, p: 0.5, m: 0.7, n: 0.9, h: 0.5, g: 0.52, l: 0.19, c: 0.12 };

export const ELEMENTS = SYMBOLS.map((symbol, i) => {
  const z = i + 1;
  return { symbol, z, name: NAMES[i], mass: MASS[i], cat: CAT_BY_SYMBOL[symbol], radioactive: z >= 84 || z === 43 || z === 61 };
});

// Elementin tablodaki yeri: ana tablo (grup, periyot) veya f-blok satırı (lantanit/aktinit).
export function elementLayout(e) {
  const z = e.z;
  if (z >= 57 && z <= 71) return { row: 'lan', col: z - 57 };
  if (z >= 89 && z <= 102) return { row: 'act', col: z - 89 };
  const period = z <= 2 ? 1 : z <= 10 ? 2 : z <= 18 ? 3 : z <= 36 ? 4 : z <= 54 ? 5 : z <= 86 ? 6 : 7;
  const start = { 1: 1, 2: 3, 3: 11, 4: 19, 5: 37, 6: 55, 7: 87 }[period];
  const idx = z - start;
  let group;
  if (period === 1) group = z === 1 ? 1 : 18;
  else if (period === 2 || period === 3) group = idx < 2 ? idx + 1 : idx + 11;
  else if (period === 4 || period === 5) group = idx + 1;
  else group = idx < 2 ? idx + 1 : idx - 13; // 6. ve 7. periyot: f-blok çıkarılınca
  return { row: 'main', group, period };
}

export function elementBySymbol(symbol) {
  return ELEMENTS.find(e => e.symbol === symbol) ?? null;
}

// Elementin sahnedeki malzeme anahtarı: Na ve Mg için hazır maddeler, diğerleri için el_<sembol>
export function elementItemKey(symbol) {
  if (symbol === 'Na') return 'sodyum';
  if (symbol === 'Mg') return 'magnezyum';
  return `el_${symbol}`;
}

// Radyoaktif olmayan elementler için dinamik madde kaydı (katı, 1 g örnek)
export function ensureElementSubstance(symbol) {
  const key = elementItemKey(symbol);
  if (SUBSTANCES[key]) return SUBSTANCES[key];
  const e = elementBySymbol(symbol);
  if (!e) return null;
  const hue = { a: 0xffb36b, e: 0xffd98a, t: 0xb7c7d9, p: 0xc9d4cf, m: 0xa8b8a6, n: 0xf1f1e8, h: 0xa6e3d4, g: 0xd9c6ff, l: 0xc7e0a7, c: 0xf2b5b5 }[e.cat] ?? 0xcccccc;
  SUBSTANCES[key] = {
    name: `${e.name} (${symbol})`, formula: symbol, density: 7.0, cp: CATEGORY_CP[e.cat] ?? 0.5,
    kind: 'solid', g: 1, color: hue, fill: 0.06, radioactive: e.radioactive, element: symbol,
  };
  return SUBSTANCES[key];
}

// Karışımın hacim, kütle ve yoğunluğu
export function mixtureProps(contents) {
  let volume = 0;
  let mass = 0;
  for (const key of contents) {
    const s = SUBSTANCES[key];
    if (!s || s.tool) continue;
    if (s.kind === 'liquid') {
      volume += s.ml;
      mass += s.ml * s.density;
    } else {
      mass += s.g;
      volume += s.g / s.density;
    }
  }
  const r = (n, d = 1) => Number(n.toFixed(d));
  return { volumeMl: r(volume), massG: r(mass), densityGmL: volume > 0 ? r(mass / volume, 2) : 0 };
}

// Isı kapasitesi (J/K): her maddenin kütlesi × özgül ısısının toplamı
export function heatCapacity(contents) {
  let c = 0;
  for (const key of contents) {
    const s = SUBSTANCES[key];
    if (!s || s.tool) continue;
    const mass = s.kind === 'liquid' ? s.ml * s.density : s.g;
    c += mass * s.cp;
  }
  return c;
}

// Brülörün tüpe aktardığı güç (W) ve ortama ısı kaybı katsayısı (W/K)
export const BURNER_POWER = 180;
export const SURFACE_LOSS = 2.5;
export const AMBIENT = 20;
export const GLASS_HEAT = 15; // J/K: cam tüpün ısı kapasitesi
export const WATER_LATENT = 2260; // J/g buharlaşma ısısı
export const EVAP_SPEEDUP = 25;   // oyun hızlandırması: su gerçekte dakikalar sürer; burada yaklaşık yarım dakika

// Bir tüpün sıcaklığını dt saniye ilerletir. Su varsa 100 °C'de kaynama plato yapar.
// Döner: { temp, evaporatedMl } — buharlaşan su miktarı (mL).
export function stepTemperature(temp, contents, dt, heating) {
  const C = amountsHeatCapacity(contents) + GLASS_HEAT;
  let t = temp;
  let evaporatedMl = 0;
  const hasWater = Array.isArray(contents) ? contents.includes('su') : Boolean(contents && contents.su > 0);
  if (heating) {
    const power = BURNER_POWER;
    if (hasWater && t >= 100) {
      // Enerji buharlaşmaya gider; sıcaklık 100 °C'de sabit kalır
      const grams = (power * dt) / WATER_LATENT * EVAP_SPEEDUP;
      evaporatedMl = grams / SUBSTANCES.su.density;
      t = 100;
    } else {
      t += (power / C) * dt;
      if (hasWater && t > 100) t = 100;
    }
  } else {
    t += (-SURFACE_LOSS * (t - AMBIENT) / C) * dt;
  }
  return { temp: t, evaporatedMl };
}

// Tepkimeler. "needs": tüpte olmalı; "minTemp": en düşük sıcaklık; "after": önce başka tepkime;
// "requiresLast": son eklenen madde; "heat": ısı (°C); "fx": görsel etki; "explosion": patlama/sıçrama.
export const REACTIONS = [
  { id: 'cozunme', needs: ['toz', 'su'], name: 'Çözünme', tone: 'ok', desc: 'Beyaz toz suda çözündü; şeffaf bir çözelti oluştu.', color: 0x7fb6e6, eq: 'C₁₂H₂₂O₁₁(k) → C₁₂H₂₂O₁₁(aq)', enthalpy: 'Fiziksel' },
  { id: 'tuzlu', needs: ['tuz', 'su'], name: 'Tuzlu su', tone: 'ok', desc: 'Tuz suda eridi; tuzlu su hazır.', color: 0xc4e2f0, eq: 'NaCl(k) → Na⁺(aq) + Cl⁻(aq)', enthalpy: 'Fiziksel' },
  { id: 'kopuk', needs: ['efervesan', 'su'], name: 'Köpürme', tone: 'ok', desc: 'Efervesan tablet karbondioksit çıkararak çözündü.', color: 0xd6f1ff, eq: '3 NaHCO₃ + H₃C₆H₅O₇ → Na₃C₆H₅O₇ + 3 CO₂↑ + 3 H₂O', enthalpy: 'Endotermik', fx: { type: 'bubbles', minTemp: 0 } },
  { id: 'seyreltme_guvenli', needs: ['asit', 'su'], requiresLast: 'asit', name: 'Güvenli seyreltme', tone: 'ok', desc: 'Suyun içine asit eklediniz; ısı az çıktı. Doğru yöntem bu.', color: 0xe3f5ec, heat: 12, eq: 'HCl(aq) + H₂O(s) → H₃O⁺(aq) + Cl⁻(aq)', enthalpy: 'Ekzotermik' },
  { id: 'seyreltme_tehlikeli', needs: ['asit', 'su'], requiresLast: 'su', name: 'TEHLİKE: sıçrama!', tone: 'warn', desc: 'Asidin üstüne su döktünüz! Şiddetli ısınma ve sıçrama oldu. Asit her zaman suya eklenir.', color: 0xffe0c2, heat: 70, eq: 'HCl + H₂O (ani) → Yoğun ısı + sıçrama', enthalpy: 'Ekzotermik', fx: { type: 'bubbles', minTemp: 0 }, explosion: true },
  { id: 'sodyum_su', needs: ['sodyum', 'su'], name: 'TEHLİKE: patlama!', tone: 'warn', desc: 'Sodyum suyla şiddetle tepkimeye girdi; hidrojen gazı çıktı ve patladı.', color: 0xfff0c0, heat: 90, eq: '2 Na(k) + 2 H₂O(s) → 2 NaOH(aq) + H₂(g)↑', enthalpy: 'Ekzotermik', fx: { type: 'bubbles', minTemp: 0 }, explosion: true },
  { id: 'mg_asit', needs: ['magnezyum', 'asit'], name: 'Hidrojen çıkışı', tone: 'ok', desc: 'Magnezyum asitte köpürerek hidrojen gazı çıkardı; ortam ısındı.', color: 0xdbeeea, heat: 15, eq: 'Mg(k) + 2 HCl(aq) → MgCl₂(aq) + H₂(g)↑', enthalpy: 'Ekzotermik', fx: { type: 'bubbles', minTemp: 0 } },
  { id: 'notr', needs: ['asit', 'baz'], name: 'Nötrleşme', tone: 'ok', desc: 'Asit ve baz birbirini nötrleştirdi; ortam ısındı.', color: 0xdff3ff, heat: 40, eq: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(s)', enthalpy: 'Nötrleşme' },
  { id: 'pembe', needs: ['baz', 'fenolftalein'], name: 'Pembe renk', tone: 'ok', desc: 'Baz ortamında fenolftalein pembeleşti.', color: 0xff4fa3, eq: 'H₂In(renksiz) + 2 OH⁻ → In²⁻(pembe) + 2 H₂O', enthalpy: 'Gösterge' },
  { id: 'renk_kaybi', needs: ['asit', 'baz', 'fenolftalein'], after: 'notr', name: 'Renk kayboldu', tone: 'ok', desc: 'Ortam nötrleşince pembe renk kayboldu.', color: 0xf3f6ff, eq: 'In²⁻(pembe) + 2 H⁺ → H₂In(renksiz)', enthalpy: 'Gösterge' },
  { id: 'karismaz', needs: ['yag', 'su'], name: 'Karışmadılar', tone: 'info', desc: 'Yağ suyun üstünde ayrı bir tabaka oluşturdu; yağ ve su karışmaz (yağ daha az yoğun).', color: 0x9ec9ed, eq: 'Apolar yağ / Polar H₂O → İki ayrı faz', enthalpy: 'Fiziksel' },
  { id: 'mor', needs: ['permanganat', 'su'], name: 'Mor çözelti', tone: 'info', desc: 'Potasyum permanganat suda mor bir çözelti verdi.', color: 0x9c27b0, eq: 'KMnO₄(s) → K⁺(aq) + MnO₄⁻(aq)', enthalpy: 'Fiziksel' },
  { id: 'kireç_asit', needs: ['kalsiyum_karbonat', 'asit'], name: 'Kireç köpürmesi', tone: 'ok', desc: 'Kalsiyum karbonat asitte köpürdü: karbondioksit gazı çıktı.', color: 0xe9efe9, heat: 8, eq: 'CaCO₃(k) + 2 HCl(aq) → CaCl₂(aq) + H₂O + CO₂(g)↑', enthalpy: 'Ekzotermik', fx: { type: 'bubbles', minTemp: 0 } },
  { id: 'bakir_cokme', needs: ['cinko_toz', 'bakir_sulfat'], name: 'Bakır çöktü', tone: 'ok', desc: 'Çinko, bakır iyonlarının yerini aldı; metalik bakır çöktü ve çözelti renksizleşti.', color: 0xcbe5ec, heat: 5, eq: 'Zn(k) + CuSO₄(aq) → ZnSO₄(aq) + Cu(k)↓', enthalpy: 'Redoks' },
  { id: 'etanol_yanma', needs: ['etanol'], minTemp: 78, name: 'TEHLİKE: etanol tutuştu!', tone: 'warn', desc: 'Etanol buharı kaynama noktasında alev aldı. Alkolü açık alevden uzak tutun.', color: 0x6b5a45, heat: 25, eq: 'C₂H₅OH(s) + 3 O₂(g) → 2 CO₂(g) + 3 H₂O(g)', enthalpy: 'Ekzotermik', fx: { type: 'smoke', minTemp: 60 } },
  { id: 'kaynama', needs: ['su'], minTemp: 100, name: 'Kaynama', tone: 'ok', desc: 'Su 100 °C\'de kaynayıp buhara dönüştü.', color: 0xbfe3ff, eq: 'H₂O(s) → H₂O(g)', enthalpy: 'Endotermik', fx: { type: 'steam', minTemp: 95 } },
  { id: 'yanma', needs: ['kagit'], minTemp: 200, name: 'Yanma', tone: 'warn', desc: 'Kağıt yüksek sıcaklıkta yanıp kömürleşti.', color: 0x3e2a1e, eq: 'Selüloz + O₂ → CO₂(g) + H₂O(g) + C(k)', enthalpy: 'Ekzotermik', fx: { type: 'smoke', minTemp: 150 } },
  { id: 'gumus_klorur', needs: ['gumus_nitrat', 'tuz'], name: 'Beyaz AgCl çökeltisi', tone: 'ok', desc: 'Gümüş nitrat ile klorür iyonları birleşip beyaz gümüş klorür (AgCl) çökeltisi oluşturdu.', color: 0xeaf1f7, eq: 'AgNO₃(aq) + NaCl(aq) → AgCl(k)↓ + NaNO₃(aq)', enthalpy: 'Çökelme' },
  { id: 'gumus_asit_cl', needs: ['gumus_nitrat', 'asit'], name: 'Beyaz AgCl çökeltisi', tone: 'ok', desc: 'Gümüş iyonları HCl içindeki klorürle beyaz gümüş klorür (AgCl) çökeltisi verdi.', color: 0xeaf1f7, eq: 'AgNO₃(aq) + HCl(aq) → AgCl(k)↓ + HNO₃(aq)', enthalpy: 'Çökelme' },
  { id: 'lityum_gumus', needs: ['lityum_klorur', 'gumus_nitrat'], name: 'Beyaz AgCl çökeltisi', tone: 'ok', desc: 'Lityum klorür ve gümüş nitrat beyaz gümüş klorür (AgCl) çökeltisi oluşturdu.', color: 0xeaf1f7, eq: 'LiCl(aq) + AgNO₃(aq) → AgCl(k)↓ + LiNO₃(aq)', enthalpy: 'Çökelme' },
  { id: 'gumus_iyodur', needs: ['gumus_nitrat', 'potasyum_iyodur'], name: 'Sarı AgI çökeltisi', tone: 'ok', desc: 'Gümüş nitrat ile potasyum iyodür tepkimeye girip parlak sarı gümüş iyodür (AgI) çökeltisi oluşturdu.', color: 0xf9e58b, eq: 'AgNO₃(aq) + KI(aq) → AgI(k)↓ + KNO₃(aq)', enthalpy: 'Çökelme' },
  { id: 'kan_kompleks', needs: ['demir3_klorur', 'tiyosiyanat'], name: 'Demir-Tiyosiyanat kompleksi', tone: 'ok', desc: 'Fe³⁺ ile SCN⁻ iyonları koyu kan kırmızısı [Fe(SCN)]²⁺ kompleksi oluşturdu.', color: 0x8e001a, eq: 'Fe³⁺(aq) + SCN⁻(aq) ⇌ [Fe(SCN)]²⁺(aq)', enthalpy: 'Kompleks' },
  { id: 'demir_baz_cokme', needs: ['demir3_klorur', 'baz'], name: 'Fe(OH)₃ çökeltisi', tone: 'ok', desc: 'Demir(III) iyonları bazik ortamda pas rengi demir(III) hidroksit çökeltisi verdi.', color: 0xc97b42, eq: 'FeCl₃(aq) + 3 NaOH(aq) → Fe(OH)₃(k)↓ + 3 NaCl(aq)', enthalpy: 'Çökelme' },
  { id: 'bakir_amonyak', needs: ['bakir_sulfat', 'amonyak'], name: 'Derin lacivert Bakır-Amonyak kompleksi', tone: 'ok', desc: 'Bakır(II) çözeltisi amonyakla birleşerek koyu lacivert [Cu(NH₃)₄]²⁺ kompleksi oluşturdu.', color: 0x1b3bbf, eq: '[Cu(H₂O)₆]²⁺ + 4 NH₃ → [Cu(NH₃)₄(H₂O)₂]²⁺ + 4 H₂O', enthalpy: 'Kompleks' },
  { id: 'peroksit_kmno4', needs: ['hidrojen_peroksit', 'permanganat'], name: 'Hızlı O₂ çıkışı!', tone: 'ok', desc: 'Potasyum permanganat H₂O₂ ayrışmasını hızlandırdı; bol oksijen gazı ve su buharı çıktı.', color: 0x6d523b, heat: 32, eq: '2 MnO₄⁻ + 3 H₂O₂ → 2 MnO₂↓ + 3 O₂↑ + 2 OH⁻ + 2 H₂O', enthalpy: 'Ekzotermik', fx: { type: 'bubbles', minTemp: 0 } },
  { id: 'fil_disi', needs: ['hidrojen_peroksit', 'potasyum_iyodur'], name: 'Fil Dişi Macunu (Katalitik O₂)', tone: 'ok', desc: 'İyodür iyonu katalizörlüğünde hidrojen peroksit hızla ayrışıp sıcak oksijen köpüğü çıkardı.', color: 0xf6e6c2, heat: 38, eq: '2 H₂O₂(aq) —(I⁻)→ 2 H₂O(s) + O₂(g)↑', enthalpy: 'Ekzotermik', fx: { type: 'bubbles', minTemp: 0 } },
  { id: 'sirke_bikarbonat', needs: ['sirke', 'kabartma_tozu'], name: 'Sirke–Karbonat köpürmesi', tone: 'ok', desc: 'Asetik asit ile sodyum bikarbonat tepkimesinden yoğun karbondioksit (CO₂) köpürmesi oluştu.', color: 0xecf7ff, heat: -3, eq: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂(g)↑', enthalpy: 'Endotermik', fx: { type: 'bubbles', minTemp: 0 } },
  { id: 'amonyak_pembe', needs: ['amonyak', 'fenolftalein'], name: 'Zayıf baz göstergesi', tone: 'ok', desc: 'Amonyak çözeltisi fenolftaleini pembeye boyadı (pH ≈ 11.1).', color: 0xff6bb5, eq: 'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ (Fenolftalein: pembe)', enthalpy: 'Gösterge' },
  { id: 'sirke_notr', needs: ['sirke', 'baz'], name: 'Zayıf asit–kuvvetli baz nötrleşmesi', tone: 'ok', desc: 'Asetik asit NaOH ile nötrleşerek sodyum asetat tamponu oluşturdu.', color: 0xe6f6ff, heat: 24, eq: 'CH₃COOH(aq) + NaOH(aq) → CH₃COONa(aq) + H₂O(s)', enthalpy: 'Nötrleşme' },
  { id: 'evrensel_asit', needs: ['evrensel_indikator', 'asit'], name: 'Evrensel indikatör: Kırmızı (pH ≈ 1)', tone: 'ok', desc: 'Evrensel indikatör kuvvetli asit ortamında parlak kırmızıya döndü.', color: 0xe53935, eq: 'Evrensel İndikatör (pH ≈ 1,1) → Kırmızı', enthalpy: 'Gösterge' },
  { id: 'evrensel_sirke', needs: ['evrensel_indikator', 'sirke'], name: 'Evrensel indikatör: Turuncu (pH ≈ 2.7)', tone: 'ok', desc: 'Evrensel indikatör zayıf asit ortamında turuncu renk verdi.', color: 0xfb8c00, eq: 'Evrensel İndikatör (pH ≈ 2,7) → Turuncu', enthalpy: 'Gösterge' },
  { id: 'evrensel_su', needs: ['evrensel_indikator', 'su'], name: 'Evrensel indikatör: Yeşil (pH 7.0)', tone: 'ok', desc: 'Evrensel indikatör nötr suda saf yeşil rengini korudu.', color: 0x43a047, eq: 'Evrensel İndikatör (pH 7,0) → Yeşil', enthalpy: 'Gösterge' },
  { id: 'evrensel_amonyak', needs: ['evrensel_indikator', 'amonyak'], name: 'Evrensel indikatör: Mavi (pH ≈ 11)', tone: 'ok', desc: 'Evrensel indikatör amonyak ortamında maviye döndü.', color: 0x1e88e5, eq: 'Evrensel İndikatör (pH ≈ 11,2) → Mavi', enthalpy: 'Gösterge' },
  { id: 'evrensel_baz', needs: ['evrensel_indikator', 'baz'], name: 'Evrensel indikatör: Mor (pH ≈ 13)', tone: 'ok', desc: 'Evrensel indikatör kuvvetli baz ortamında koyu mor renk aldı.', color: 0x7b1fa2, eq: 'Evrensel İndikatör (pH ≈ 13,0) → Mor', enthalpy: 'Gösterge' },
];

// ---- Genel element kuralları: veri tablosundan üretilir (kolay genişletme) ----
// Aktivite serisi (en etkin → en az etkin). H, asitle hidrojen çıkışının eşiğidir.
export const ACTIVITY_SERIES = ['K', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Cr', 'Fe', 'Co', 'Ni', 'Sn', 'Pb', 'H', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'];
const rank = sym => ACTIVITY_SERIES.indexOf(sym);
// Seride olmayan ama asitle tepkime veren metaller
const EXTRA_ACID = new Set(['Be', 'Mn', 'Ti', 'V', 'Zr']);
// Suyla tepkime: alkali ve toprak alkali metaller. "explosive" olanlar patlar.
const WATER_REACTIVE = { Li: 'mild', Ca: 'mild', Sr: 'mild', Ba: 'mild', K: 'explosive', Rb: 'explosive', Cs: 'explosive' };
// Bazla hidrojen veren amfoter metaller
const BASE_REACTIVE = new Set(['Al', 'Zn']);
// Isıtılınca havada yanan elementler
const BURNS = {
  Mg: { minTemp: 470, name: 'Magnezyum yanıyor', desc: 'Magnezyum ısıtılınca parlak beyaz bir alevle yandı. Gözünüzü alevden koruyun.', product: 'magnezyum oksit (MgO)', heat: 60 },
  Al: { minTemp: 600, name: 'Alüminyum yanıyor', desc: 'Alüminyum tozu yüksek sıcaklıkta parlak bir alevle yandı; alüminyum oksit oluştu.', product: 'alüminyum oksit (Al₂O₃)', heat: 60 },
  Fe: { minTemp: 500, name: 'Demir yanıyor', desc: 'İnce demir tozu ısıtılınca kıvılcım saçarak yandı; demir oksit oluştu.', product: 'demir oksit', heat: 40 },
  C: { minTemp: 400, name: 'Karbon yanıyor', desc: 'Kömür ısıtılınca yandı; karbondioksit (CO₂) gazı çıktı.', product: 'karbondioksit (CO₂)', heat: 35 },
  P: { minTemp: 30, name: 'Fosfor kendiliğinden alev alıyor', desc: 'Beyaz fosfor havada alev aldı; fosfor pentoksit (P₄O₁₀) dumanı oluştu. Çok tehlikeli.', product: 'fosfor pentoksit (P₄O₁₀)', heat: 60 },
  S: { minTemp: 232, name: 'Kükürt yanıyor', desc: 'Kükürt erip mavi alevle yandı; keskin kokulu kükürt dioksit (SO₂) çıktı.', product: 'kükürt dioksit (SO₂)', heat: 30 },
};
// Soy ve kararlı elementler: bu deney koşullarında belirgin tepkime vermez
const INERT = new Set(['He', 'Ne', 'Ar', 'Kr', 'Xe', 'Rn', 'Au', 'Pt', 'Hg', 'Ag', 'Cu']);
const SPECIAL_KEYS = new Set(['sodyum', 'magnezyum', 'cinko_toz']); // özel kuralları olan madde anahtarları

function acidReactive(sym) {
  if (EXTRA_ACID.has(sym)) return true;
  const r = rank(sym);
  return r >= 0 && r < rank('H');
}
function displacesCopper(sym) {
  const r = rank(sym);
  return r >= 0 && r < rank('Cu');
}

export function elementSymbolOf(key) {
  if (key === 'sodyum') return 'Na';
  if (key === 'magnezyum') return 'Mg';
  if (key === 'cinko_toz') return 'Zn';
  if (key.startsWith('el_')) return key.slice(3);
  return SUBSTANCES[key]?.element ?? null;
}

// Element maddelerine dayalı genel tepkimeler (veri tablosundan)
export function elementReactions(contents) {
  const out = [];
  for (const key of contents) {
    const sym = elementSymbolOf(key);
    if (!sym || INERT.has(sym)) continue;
    const name = elementBySymbol(sym)?.name ?? sym;
    const special = SPECIAL_KEYS.has(key); // sodyum, magnezyum, çinko tozu: özel kurallar aşağıda
    // Asit: aktivite serisinde H'tan önce olan metaller hidrojen verir
    if (!special && contents.includes('asit') && acidReactive(sym)) {
      out.push({ id: `asit_${sym}`, needs: [key, 'asit'], name: `${name} asitte çözündü`, tone: 'ok', desc: `${name} asitle tepkimeye girdi; hidrojen gazı çıktı ve ısı açığa çıktı.`, color: 0xdbeeea, heat: 12, fx: { type: 'bubbles', minTemp: 0 } });
    }
    // Su: alkali ve toprak alkali metaller
    if (!special && contents.includes('su') && sym in WATER_REACTIVE) {
      const explosive = WATER_REACTIVE[sym] === 'explosive';
      out.push({ id: `su_${sym}`, needs: [key, 'su'], name: explosive ? `TEHLİKE: ${name} suda patlar!` : `${name} suyla tepkimeye girdi`, tone: explosive ? 'warn' : 'ok', desc: explosive ? `${name} suyla şiddetle tepkimeye girdi; hidrojen gazı çıktı ve patladı.` : `${name} suyla tepkimeye girdi; hidroksit oluştu ve hidrojen çıktı.`, color: 0xfff0c0, heat: explosive ? 110 : 45, explosion: explosive, fx: { type: 'bubbles', minTemp: 0 } });
    }
    // Bakır(II) sülfat: bakırdan etkin metaller bakırı yerinden eder (çinko tozu ayrı kuralda)
    if (key !== 'cinko_toz' && contents.includes('bakir_sulfat') && displacesCopper(sym)) {
      out.push({ id: `yerinden_${sym}`, needs: [key, 'bakir_sulfat'], name: `${name} bakırı yerinden etti`, tone: 'ok', desc: `${name}, bakır(II) sülfattaki bakırın yerini aldı; metalik bakır çöktü.`, color: 0xb87333, heat: 5 });
    }
    // Baz: amfoter metaller hidrojen verir
    if (contents.includes('baz') && BASE_REACTIVE.has(sym)) {
      out.push({ id: `baz_${sym}`, needs: [key, 'baz'], name: `${name} bazda çözündü`, tone: 'ok', desc: `${name} sodyum hidroksitle tepkimeye girdi; hidrojen gazı çıktı.`, color: 0xe6f0ff, heat: 10, fx: { type: 'bubbles', minTemp: 0 } });
    }
    // Isıtınca yanma (veri tablosundan)
    if (BURNS[sym] && !(sym === 'Mg' && key === 'magnezyum' && false)) {
      const b = BURNS[sym];
      out.push({ id: `yanma_${sym}`, needs: [key], minTemp: b.minTemp, name: b.name, tone: 'warn', desc: `${b.desc} Ürün: ${b.product}.`, color: 0xf4f4f0, heat: b.heat, fx: { type: 'smoke', minTemp: b.minTemp - 100 } });
    }
    // Sıcak suda magnezyum
    if (sym === 'Mg' && contents.includes('su')) {
      out.push({ id: 'sicak_su_Mg', needs: [key, 'su'], minTemp: 80, name: 'Magnezyum sıcak suda tepkimeye girdi', tone: 'ok', desc: 'Sıcak suyla magnezyum hidroksit oluştu ve hidrojen çıktı.', color: 0xeaf6f0, heat: 5, fx: { type: 'bubbles', minTemp: 0 } });
    }
    // İyot: süblimleşme (kimyasal tepkime değil, hâl değişimi)
    if (sym === 'I') {
      out.push({ id: 'subl_I', needs: [key], minTemp: 114, name: 'İyot süblimleşti', tone: 'info', desc: 'İyot katı halden doğrudan mor buhara dönüştü (süblimleşme).', color: 0x7b3fa0 });
    }
  }
  // Demir + kükürt: ısıtılınca demir(II) sülfür
  if (contents.includes('el_Fe') && contents.includes('el_S')) {
    out.push({ id: 'fe_s', needs: ['el_Fe', 'el_S'], minTemp: 300, name: 'Demir(II) sülfür oluştu', tone: 'ok', desc: 'Demir ve kükürt ısıtılınca birleşerek siyah demir(II) sülfür (FeS) oluşturdu.', color: 0x2e2a25, heat: 40 });
  }
  return out;
}

export function elementReactivity(sym) {
  if (INERT.has(sym)) return 'inert';
  if (acidReactive(sym) || sym in WATER_REACTIVE || displacesCopper(sym) || BASE_REACTIVE.has(sym) || BURNS[sym] || sym === 'I') return 'reactive';
  return 'stable';
}

// Tüpün durumuna göre yeni gerçekleşecek tepkimeler (her tepkime bir kez)
export function applicableReactions(state) {
  const { contents, temp, lastAdded, reacted } = state;
  const out = [];
  for (const r of [...REACTIONS, ...elementReactions(contents)]) {
    if (reacted.has(r.id)) continue;
    if (!r.needs.every(k => contents.includes(k))) continue;
    if (r.requiresLast && lastAdded !== r.requiresLast) continue;
    if (r.after && !reacted.has(r.after)) continue;
    if (temp < (r.minTemp ?? 0)) continue;
    out.push(r);
  }
  return out;
}

// Tartı: maddenin kütlesi (g). Sıvılarda hacim × yoğunluk, katılarda kütle.
export function itemMass(key) {
  const s = SUBSTANCES[key];
  if (!s || s.tool) return null;
  if (s.kind === 'liquid') return Number((s.ml * s.density).toFixed(2));
  return Number((s.g ?? 1).toFixed(2));
}

// Radyasyon dozu (µSv/h): arka plan + her kaynak için güç / (uzaklık² + 0.05)
export const BACKGROUND_DOSE = 0.1;
export const SOURCE_STRENGTH = { Ra: 40, U: 15, Po: 60, Pu: 30, Th: 8, Am: 25, Cm: 25, Np: 12, Pa: 10, Ac: 35, Rn: 20, Fr: 30, At: 45, Pm: 18, Tc: 10 };
export function doseRate(sources) {
  let dose = BACKGROUND_DOSE;
  for (const s of sources) {
    const strength = SOURCE_STRENGTH[s.symbol] ?? 15;
    dose += strength / (s.distance * s.distance + 0.05);
  }
  return Number(dose.toFixed(2));
}

// Güvenlik gereksinimleri: hangi işlem hangi koruyucu gerektirir
export function requiredPpe(action) {
  switch (action) {
    case 'light': return ['gozluk'];
    case 'pour_acid_base': return ['gozluk', 'eldiven', 'onluk'];
    case 'pour': return ['gozluk', 'eldiven'];
    case 'heat': return ['gozluk'];
    case 'radioactive': return ['eldiven', 'onluk'];
    default: return [];
  }
}
export function missingPpe(worn, needed) {
  return needed.filter(k => !worn.includes(k));
}

// Periyodik tablo elementinin tıklanınca verilecek bilgisi
export function elementInfo(symbol) {
  const e = elementBySymbol(symbol);
  if (!e) return null;
  const categoryNames = { a: 'Alkali metal', e: 'Toprak alkali metal', t: 'Geçiş metali', p: 'Diğer metal', m: 'Yarı metal', n: 'Ametal', h: 'Halojen', g: 'Soygaz', l: 'Lantanit', c: 'Aktinit' };
  const kind = elementReactivity(e.symbol);
  return { symbol: e.symbol, name: e.name, z: e.z, mass: e.mass, category: categoryNames[e.cat], radioactive: e.radioactive, item: elementItemKey(e.symbol), reactivity: kind === 'reactive' ? 'Bu deneyde tepkime verebilir (asit, su, baz, bakır sülfat, ısıtma).' : kind === 'inert' ? 'Soy ya da kararlı element: bu deney koşullarında tepkime vermez.' : 'Bu deney koşullarında belirgin bir tepkime beklenmez.' };
}

// Ürün bilgisi: tüpteki maddelerin tepkimesinden oluşanlar (metin olarak)
const VALENCE = { Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1, Al: 3 };
export function productsFor(contents) {
  const has = k => contents.includes(k);
  const out = [];
  if (has('asit') && has('baz')) out.push('tuz (NaCl)', 'su (H₂O)');
  if (has('asit') && has('kalsiyum_karbonat')) out.push('kalsiyum klorür (CaCl₂)', 'karbondioksit gazı (CO₂)', 'su (H₂O)');
  if (has('asit')) {
    for (const key of contents) {
      const sym = elementSymbolOf(key);
      if (!sym || !acidReactive(sym)) continue;
      const n = VALENCE[sym] ?? 2;
      out.push(`${sym}Cl${n > 1 ? `₍${n}₎` : ''} (metal klorür)`, 'hidrojen gazı (H₂)');
    }
  }
  if (has('su') && (has('tuz'))) out.push('tuzlu su');
  if (has('su') && has('toz')) out.push('şeker çözeltisi');
  if (has('su')) {
    for (const key of contents) {
      const sym = elementSymbolOf(key);
      if (sym && sym in WATER_REACTIVE) out.push(`${sym}OH (hidroksit)`, 'hidrojen gazı (H₂)');
    }
  }
  if (has('etanol') && has('su') === false && has('kagit') === false) out.push('karbondioksit (CO₂) ve su (H₂O) (yanma)');
  if (has('kagit')) out.push('karbondioksit ve su buharı', 'kül');
  if (has('gumus_nitrat') && (has('tuz') || has('asit') || has('lityum_klorur'))) out.push('gümüş klorür çökeltisi (AgCl)');
  if (has('gumus_nitrat') && has('potasyum_iyodur')) out.push('gümüş iyodür çökeltisi (AgI)', 'potasyum nitrat (KNO₃)');
  if (has('demir3_klorur') && has('tiyosiyanat')) out.push('[Fe(SCN)]²⁺ kompleksi');
  if (has('demir3_klorur') && has('baz')) out.push('demir(III) hidroksit (Fe(OH)₃)', 'NaCl');
  if (has('bakir_sulfat') && has('amonyak')) out.push('tetraaminbakır(II) kompleksi [Cu(NH₃)₄]²⁺');
  if (has('hidrojen_peroksit') && has('permanganat')) out.push('oksijen gazı (O₂)', 'mangan(IV) oksit (MnO₂)', 'su (H₂O)');
  if (has('hidrojen_peroksit') && has('potasyum_iyodur')) out.push('oksijen gazı (O₂)', 'su (H₂O)');
  if (has('sirke') && has('kabartma_tozu')) out.push('sodyum asetat (CH₃COONa)', 'karbondioksit (CO₂)', 'su (H₂O)');
  if (has('sirke') && has('baz')) out.push('sodyum asetat (CH₃COONa)', 'su (H₂O)');
  return [...new Set(out)];
}

// ---- mL / gram miktar modeli ----
// amounts: { madde: miktar } — sıvılarda mL, katılarda gram. Eski dizi biçimi de kabul edilir.
export const POUR_AMOUNT = { liquid: 20, solid: 2 };   // standart döküm miktarları (mL / g)
export const CAPACITY_ML = { tube: 50, flask: 250 };   // kap hacimleri

export function normalizeAmounts(input) {
  if (!input) return {};
  if (!Array.isArray(input)) return { ...input };
  const out = {};
  for (const key of input) {
    const s = SUBSTANCES[key];
    if (!s || s.tool) continue;
    out[key] = s.kind === 'liquid' ? (s.ml ?? 10) : (s.g ?? 2);
  }
  return out;
}

// Bir maddenin 1 birimindeki kütle (g): sıvıda mL × yoğunluk, katıda gram
const massPerUnit = (s, amount) => (s.kind === 'liquid' ? amount * s.density : amount);
const volumePerUnit = (s, amount) => (s.kind === 'liquid' ? amount : amount / s.density);

export function amountsMixture(input) {
  const a = normalizeAmounts(input);
  let volume = 0;
  let mass = 0;
  for (const [key, amount] of Object.entries(a)) {
    const s = SUBSTANCES[key];
    if (!s || s.tool || !(amount > 0)) continue;
    mass += massPerUnit(s, amount);
    volume += volumePerUnit(s, amount);
  }
  const r = (n, d = 1) => Number(n.toFixed(d));
  return { volumeMl: r(volume), massG: r(mass), densityGmL: volume > 0 ? r(mass / volume, 2) : 0 };
}

// Kap doluluk oranı (0–1): sıvı hacmi / kap kapasitesi
export function fillFraction(input, capacityMl = CAPACITY_ML.tube) {
  const { volumeMl } = amountsMixture(input);
  return Math.min(1, volumeMl / capacityMl);
}

// Isı kapasitesi (J/K) miktarlardan
export function amountsHeatCapacity(input) {
  const a = normalizeAmounts(input);
  let c = 0;
  for (const [key, amount] of Object.entries(a)) {
    const s = SUBSTANCES[key];
    if (!s || s.tool || !(amount > 0)) continue;
    c += massPerUnit(s, amount) * s.cp;
  }
  return c;
}

// Alev testi emisyon çizgileri (ısıtılan katı/tuz/element iyonlarının karakteristik alev rengi)
export const FLAME_TESTS = [
  { keys: ['lityum_klorur', 'el_Li'], element: 'Lityum (Li⁺)', color: 0xff1744, hex: '#ff1744', nm: 671, label: 'Karmin kırmızısı (671 nm)' },
  { keys: ['sodyum', 'tuz', 'kabartma_tozu', 'efervesan', 'baz', 'el_Na'], element: 'Sodyum (Na⁺)', color: 0xffca28, hex: '#ffca28', nm: 589, label: 'Parlak altın sarısı (589 nm)' },
  { keys: ['potasyum_iyodur', 'permanganat', 'tiyosiyanat', 'el_K'], element: 'Potasyum (K⁺)', color: 0xd580ff, hex: '#d580ff', nm: 766, label: 'Leylak moru (766 nm)' },
  { keys: ['bakir_sulfat', 'el_Cu'], element: 'Bakır (Cu²⁺)', color: 0x00e676, hex: '#00e676', nm: 515, label: 'Zümrüt yeşili (515 nm)' },
  { keys: ['kalsiyum_karbonat', 'el_Ca'], element: 'Kalsiyum (Ca²⁺)', color: 0xff6d00, hex: '#ff6d00', nm: 622, label: 'Tuğla turuncusu (622 nm)' },
  { keys: ['el_Ba'], element: 'Baryum (Ba²⁺)', color: 0x76ff03, hex: '#76ff03', nm: 524, label: 'Elma yeşili (524 nm)' },
  { keys: ['el_Sr'], element: 'Stronsiyum (Sr²⁺)', color: 0xff3d00, hex: '#ff3d00', nm: 606, label: 'Kızıl alev (606 nm)' },
  { keys: ['el_B'], element: 'Bor (B)', color: 0x00e676, hex: '#00e676', nm: 548, label: 'Parlak yeşil (548 nm)' },
];

export function flameEmissionFor(contents = []) {
  for (const spec of FLAME_TESTS) {
    if (spec.keys.some(k => contents.includes(k))) return spec;
  }
  return null;
}

// Tüp içindeki çok fazlı / çökelti katmanlarının görsel durumu
export function tubePhaseVisual(contents = [], reacted = new Set()) {
  const has = k => contents.includes(k);
  const done = id => (reacted instanceof Set ? reacted.has(id) : Boolean(reacted?.[id]));
  const topLayerColor = has('yag') && has('su') ? 0xe6c35c : null;
  let precipitateColor = null;
  if (done('gumus_klorur') || done('gumus_asit_cl') || done('lityum_gumus')) precipitateColor = 0xf5f7fa;
  else if (done('gumus_iyodur')) precipitateColor = 0xf6c927;
  else if (done('demir_baz_cokme')) precipitateColor = 0xb5531b;
  else if (done('bakir_cokme')) precipitateColor = 0xb87333;
  else if (has('kalsiyum_karbonat') && !done('kireç_asit')) precipitateColor = 0xf5f1e6;
  else if (has('cinko_toz') && !done('bakir_cokme')) precipitateColor = 0x8c96a1;
  const foam = done('fil_disi') || done('peroksit_kmno4') || done('sirke_bikarbonat') || done('kopuk');
  return { topLayerColor, precipitateColor, foam };
}

const REACTION_MAP = new Map(REACTIONS.map(r => [r.id, r]));

export function reactionById(id) {
  return REACTION_MAP.get(id) ?? null;
}

export function latestReactionSummary(reactedIds = [], contents = []) {
  const arr = [...reactedIds];
  let latest = null;
  for (let i = arr.length - 1; i >= 0; i -= 1) {
    const r = REACTION_MAP.get(arr[i]);
    if (r) { latest = r; break; }
  }
  const products = productsFor(contents);
  const flame = flameEmissionFor(contents);
  return {
    id: latest?.id ?? null,
    name: latest?.name ?? (contents.length ? 'Karışım / Gözlem' : 'Henüz örnek yok'),
    eq: latest?.eq ?? (contents.length ? contents.map(k => SUBSTANCES[k]?.formula || k).join(' + ') : '—'),
    enthalpy: latest?.enthalpy ?? (contents.length ? 'İnceleniyor' : '—'),
    products,
    flame,
  };
}

