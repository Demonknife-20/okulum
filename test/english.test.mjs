import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { GRADES, GRADE_META, UNITS_BY_GRADE, gradeFromClassName, unitsForGrade, findUnitById, buildLesson, retryQuestion, speakScore, analyzeSpeech, pickMotivation } from '../public/english-curriculum.js';
import { LANGUAGES, POPULAR_LANGUAGES, POPULAR_LANG_CODES, getLanguage, unitsForLanguage, findLanguageUnitById } from '../public/languages-data.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

test('gradeFromClassName extracts grade levels 1-12 cleanly', () => {
  assert.equal(gradeFromClassName('6/A'), 6);
  assert.equal(gradeFromClassName('10B'), 10);
  assert.equal(gradeFromClassName('1. Sınıf'), 1);
  assert.equal(gradeFromClassName('12-C'), 12);
  assert.equal(gradeFromClassName('9/D'), 9);
  assert.equal(gradeFromClassName('Hazırlık'), null);
  assert.equal(gradeFromClassName('15/A'), null);
  assert.equal(gradeFromClassName(''), null);
  assert.equal(gradeFromClassName(null), null);
});

test('all grades 1-12 have complete, non-overlapping English units', () => {
  assert.deepEqual(GRADES, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  assert.equal(Object.keys(UNITS_BY_GRADE).length, 12);
  const ids = new Set();
  for (const grade of GRADES) {
    assert.ok(GRADE_META[grade]?.label, `GRADE_META missing for ${grade}`);
    const units = unitsForGrade(grade);
    assert.ok(units.length >= 3, `Expected >= 3 units for grade ${grade}`);
    for (const u of units) {
      assert.ok(!ids.has(u.id), `Duplicate unit id: ${u.id}`);
      ids.add(u.id);
      assert.ok(u.words.length >= 7, `Unit ${u.id} needs >= 7 words`);
      assert.ok(u.sents.length >= 4, `Unit ${u.id} needs >= 4 sentences`);
      for (const [sent, tr, dist] of u.sents) {
        assert.match(sent, /\{.+?\}/, `Sentence missing {blank} in ${u.id}`);
        assert.ok(tr.length > 0, `Translation empty in ${u.id}`);
        assert.ok(Array.isArray(dist) && dist.length >= 2, `Distractors missing in ${u.id}`);
      }
      const lesson = buildLesson(u);
      assert.ok(lesson.length >= 10, `Lesson too short for ${u.id}`);
      const found = findUnitById(u.id);
      assert.equal(found?.grade, grade);
      assert.equal(found?.unit.id, u.id);
    }
  }
  assert.equal(unitsForGrade(99).length, 0);
  assert.equal(findUnitById('nonexistent'), null);
});

test('world language catalog includes En Bilinen Diller shortcuts and valid units for all languages', () => {
  assert.ok(LANGUAGES.length >= 50, `Expected >= 50 languages, got ${LANGUAGES.length}`);
  assert.equal(POPULAR_LANGUAGES.length, POPULAR_LANG_CODES.length);
  assert.ok(POPULAR_LANG_CODES.includes('en') && POPULAR_LANG_CODES.includes('de') && POPULAR_LANG_CODES.includes('ja'));
  const codes = new Set();
  for (const lang of LANGUAGES) {
    assert.ok(!codes.has(lang.code), `Duplicate language code: ${lang.code}`);
    codes.add(lang.code);
    assert.ok(lang.bcp && lang.name && lang.native && lang.flag, `Metadata missing for ${lang.code}`);
    if (lang.code === 'en') continue;
    const units = unitsForLanguage(lang.code);
    assert.ok(units.length >= 2, `Expected >= 2 units for ${lang.code}`);
    for (const u of units) {
      assert.ok(u.words.length >= 7, `Language unit ${u.id} needs >= 7 words`);
      assert.ok(u.sents.length >= 4, `Language unit ${u.id} needs >= 4 sentences`);
      for (const [sent, tr, dist] of u.sents) {
        assert.match(sent, /\{.+?\}/, `Sentence missing {blank} in ${u.id}`);
        assert.ok(tr.length > 0, `Translation empty in ${u.id}`);
        assert.ok(Array.isArray(dist) && dist.length >= 2, `Distractors missing in ${u.id}`);
      }
      const lesson = buildLesson(u, lang);
      assert.ok(lesson.some(q => q.ask === `${lang.name} karşılığı nedir?`), `Expected target language prompt for ${lang.code}`);
      const found = findLanguageUnitById(u.id);
      assert.equal(found?.lang.code, lang.code);
    }
  }
  assert.equal(getLanguage('unknown').code, 'en');
});

test('speakScore and analyzeSpeech evaluate spoken transcripts word by word across scripts', () => {
  assert.equal(speakScore('Hello my friend', ['hello my friend']), 1);
  assert.ok(speakScore('This is my mother', ['this is mother']) >= 0.7);
  assert.equal(speakScore('Good morning teacher', ['completely unrelated']), 0);
  assert.equal(speakScore('Guten Morgen', ['guten morgen']), 1);
  assert.equal(speakScore('Доброе утро', ['доброе утро']), 1);
  assert.equal(speakScore('صباح الخير', ['صباح الخير']), 1);
  assert.equal(speakScore('こんにちは', ['こんにちは']), 1);

  const partial = analyzeSpeech('This is my mother.', ['this is mother']);
  assert.equal(partial.pct, 75);
  assert.deepEqual(
    partial.words.map(w => w.matched),
    [true, true, false, true],
  );
});

test('retryQuestion and pickMotivation support wrong-answer review rounds', () => {
  const unit = unitsForGrade(5)[0];
  const q = buildLesson(unit).find(item => item.options);
  const retried = retryQuestion(q);
  assert.equal(retried.isRetry, true);
  assert.equal(retried.retryCount, 1);
  assert.equal(retried.answer, q.answer);
  assert.equal(retried.options.length, q.options.length);
  assert.ok(pickMotivation('wrong', 0).length > 5);
  assert.ok(pickMotivation('retryIntro', 1).length > 5);
  assert.ok(pickMotivation('speakTry', 2).length > 5);
});

test('database schema and API routes include English progress, language voice talk, and student class auto-creation', () => {
  const schema = fs.readFileSync(path.join(root, 'src/schema.sql'), 'utf8');
  const mig = fs.readFileSync(path.join(root, 'src/migrations/0021_english_progress.sql'), 'utf8');
  const api = fs.readFileSync(path.join(root, 'src/api.js'), 'utf8');
  const langtalk = fs.readFileSync(path.join(root, 'src/langtalk.js'), 'utf8');
  const srv = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  assert.match(schema, /create table if not exists english_progress/i);
  assert.match(mig, /create table if not exists english_progress/i);
  assert.match(api, /on\('GET', '\/api\/english\/progress'/);
  assert.match(api, /on\('POST', '\/api\/english\/progress'/);
  assert.match(api, /on\('POST', '\/api\/ai\/language-talk'/);
  assert.match(api, /authorizeLiveTalkUpgrade/);
  assert.match(api, /resolveStudentClassId/);
  assert.match(langtalk, /gemini-4-hydrogen/);
  assert.match(langtalk, /gemini-3\.8-flash-lite-tts/);
  assert.match(langtalk, /gemini-4-live/);
  assert.match(langtalk, /apiVersion:\s*'v1beta'/);
  assert.match(langtalk, /interactions\.create/);
  assert.match(langtalk, /createLiveLanguageSession/);
  assert.match(srv, /\/api\\\/ai\\\/language-live/);
  assert.match(srv, /connect-src 'self' ws: wss:/);
});

test('langtalk Live instruction & error mapping helpers work reliably', async () => {
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const lt = require('../src/langtalk.js');
  const instr = lt.buildLiveSystemInstruction({ langName: 'Almanca', langNative: 'Deutsch', level: 'B1', scenario: 'cafe' });
  assert.match(instr, /Almanca/);
  assert.match(instr, /B1-B2/);
  assert.match(instr, /Kafe ve restoran/);
  const greet = lt.buildGreetingTurnPrompt({ langName: 'Fransızca', level: 'A1', scenario: 'travel' });
  assert.match(greet, /Fransızca/);
  assert.equal(lt.mapSdkError({ status: 429 }).status, 429);
  assert.equal(lt.mapSdkError({ status: 401 }).status, 503);
});
