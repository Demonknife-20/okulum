import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mixtureProps, applicableReactions, elementInfo, SUBSTANCES } from '../public/chemistry.js';

test('karışım özellikleri: su + toz', () => {
  const p = mixtureProps(['su', 'toz']);
  assert.equal(p.volumeMl, Number((50 + 10 / 1.59).toFixed(1)));
  assert.ok(p.densityGmL > 1 && p.densityGmL < 1.5);
});

test('boş tüp yoğunluk 0 ve hacim 0', () => {
  assert.deepEqual(mixtureProps([]), { volumeMl: 0, massG: 0, densityGmL: 0 });
});

test('su asidin üstüne dökülünce tehlike, asit suya eklenince güvenli', () => {
  const tehlike = applicableReactions({ contents: ['asit', 'su'], temp: 20, lastAdded: 'su', reacted: new Set() });
  assert.ok(tehlike.some(r => r.id === 'seyreltme_tehlikeli' && r.explosion));
  assert.ok(!tehlike.some(r => r.id === 'seyreltme_guvenli'));
  const guvenli = applicableReactions({ contents: ['asit', 'su'], temp: 20, lastAdded: 'asit', reacted: new Set() });
  assert.ok(guvenli.some(r => r.id === 'seyreltme_guvenli'));
  assert.ok(!guvenli.some(r => r.id === 'seyreltme_tehlikeli'));
});

test('sodyum suyla patlar; magnezyum asitte hidrojen çıkarır', () => {
  assert.ok(applicableReactions({ contents: ['sodyum', 'su'], temp: 20, lastAdded: 'sodyum', reacted: new Set() }).some(r => r.explosion));
  assert.ok(applicableReactions({ contents: ['magnezyum', 'asit'], temp: 20, lastAdded: 'asit', reacted: new Set() }).some(r => r.id === 'mg_asit'));
});

test('kaynama sıcaklık eşiğinde gerçekleşir', () => {
  assert.equal(applicableReactions({ contents: ['su'], temp: 90, lastAdded: 'su', reacted: new Set() }).some(r => r.id === 'kaynama'), false);
  assert.equal(applicableReactions({ contents: ['su'], temp: 101, lastAdded: 'su', reacted: new Set() }).some(r => r.id === 'kaynama'), true);
});

test('periyodik tablo: element bilgisi ve alınabilir malzemeler', () => {
  assert.equal(elementInfo('Na').item, 'sodyum');
  assert.equal(elementInfo('Cu').item, 'el_Cu');
  assert.equal(elementInfo('Xx'), null);
  assert.ok(SUBSTANCES.termometre.tool);
});

test('yeni bileşikler ve tepkimeler: AgI çökelmesi, Fe-SCN kompleksi, Cu-NH3 kompleksi ve sirke-bikarbonat', () => {
  const agi = applicableReactions({ contents: ['gumus_nitrat', 'potasyum_iyodur'], temp: 20, lastAdded: 'potasyum_iyodur', reacted: new Set() });
  assert.ok(agi.some(r => r.id === 'gumus_iyodur'));
  const fe = applicableReactions({ contents: ['demir3_klorur', 'tiyosiyanat'], temp: 20, lastAdded: 'tiyosiyanat', reacted: new Set() });
  assert.ok(fe.some(r => r.id === 'kan_kompleks'));
  const cu = applicableReactions({ contents: ['bakir_sulfat', 'amonyak'], temp: 20, lastAdded: 'amonyak', reacted: new Set() });
  assert.ok(cu.some(r => r.id === 'bakir_amonyak'));
  const sirke = applicableReactions({ contents: ['sirke', 'kabartma_tozu'], temp: 20, lastAdded: 'kabartma_tozu', reacted: new Set() });
  assert.ok(sirke.some(r => r.id === 'sirke_bikarbonat' && r.fx?.type === 'bubbles'));
});

