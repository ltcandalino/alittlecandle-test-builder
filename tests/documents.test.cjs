// Building documents: versions, scrambling, parts, Test/Quiz/Review/Lesson layouts, answer keys, print jobs.
const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const { launch, openApp, addQuestions, select, settings, fn } = require('./helpers.cjs');

let browser, ctx, page, errors, ids;
before(async () => { browser = await launch(); });
after(async () => { await browser.close(); });
beforeEach(async () => {
  if (ctx) { assert.deepEqual(errors, [], 'page errors in previous test'); await ctx.close(); }
  ({ context: ctx, page, errors } = await openApp(browser));
  ids = await addQuestions(page, [
    { type: 'mc', html: 'MC one', choices: ['w', 'x', 'y', 'z'], answer: 2 },
    { type: 'mc', html: 'MC two', choices: ['p', 'q', 'All of the above'], answer: 2 },
    { type: 'mc', html: 'MC three', choices: ['1', '2', '3', '4'], answer: 0, lockChoices: true },
    { type: 'tf', html: 'TF four', answer: 'F' },
    { type: 'sa', html: 'SA five', points: 2, answer: '12' },
    { type: 'es', html: 'ES six', points: 4, answer: 'proof', source: 'Regents', ref: '062412' },
    { type: 'bm', html: 'BM seven', choices: ['a', 'b', 'c', 'd'], answer: 3, points: 2 },
  ]);
  await select(page, ids);
  await settings(page, { headerText: 'Geometry', versions: 2, shuffleQ: true, shuffleC: true, keepA: false, group: true, seed: 12345,
    quarter: '1', unitNum: '3', sectionNum: '4', topic: 'Lines', teacher: 'Ms. C', calc: 'Desmos', time: '1.5', roles: {}, concepts: {} });
});

const version = (v) => page.evaluate(v => window.__tb.fn.buildVersion(v).map(it => ({
  id: it.q.id, html: it.q.html, pk: it.pk, open: !!it.open, choices: it.choices, answer: it.answer,
})), v);
const html = (v = 0, answers = false) => page.evaluate(([v, a]) => window.__tb.fn.testHtml(window.__tb.fn.buildVersion(v), v, { answers: a }), [v, answers]);
const text = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');

describe('versions and scrambling', () => {
  test('a version is the same every time it is built', async () => {
    assert.deepEqual(await version(1), await version(1));
  });
  test('New scramble (new seed) changes the order', async () => {
    const a = await version(1); await settings(page, { seed: 999 });
    assert.notDeepEqual(a.map(x => x.id + x.choices), (await version(1)).map(x => x.id + x.choices));
  });
  test('Keep Version A in the original order', async () => {
    await settings(page, { keepA: true, group: false });
    const a = await version(0);
    assert.deepEqual(a.map(x => x.id), ids);
    assert.deepEqual(a[0].choices, ['w', 'x', 'y', 'z']);
  });
  test('no shuffling keeps the picked order', async () => {
    await settings(page, { shuffleQ: false, shuffleC: false, group: false });
    assert.deepEqual((await version(1)).map(x => x.id), ids);
  });
  test('the correct answer follows its choice when choices are shuffled', async () => {
    for (let v = 0; v < 2; v++) for (const it of await version(v)) {
      if (!it.choices || it.open) continue;
      const orig = { 'MC one': 'y', 'MC two': 'All of the above', 'MC three': '1', 'BM seven': 'd' }[it.html];
      if (orig) assert.equal(it.choices[it.answer], orig, it.html);
    }
  });
  test('"All of the above" stays last', async () => {
    for (const s of [1, 2, 3, 4, 5]) {
      await settings(page, { seed: s });
      const it = (await version(1)).find(x => x.html === 'MC two');
      assert.equal(it.choices[it.choices.length - 1], 'All of the above');
    }
  });
  test('locked choices never move', async () => {
    for (const s of [1, 2, 3]) {
      await settings(page, { seed: s });
      assert.deepEqual((await version(1)).find(x => x.html === 'MC three').choices, ['1', '2', '3', '4']);
    }
  });
  test('number of versions', async () => {
    await settings(page, { versions: 4 });
    assert.equal(await fn(page, 'nVersions'), 4);
  });
});

describe('Test and Quiz', () => {
  test('parts: multiple choice first, then open response; each part keeps its questions together', async () => {
    const v = await version(1);
    const kinds = v.map(x => x.pk);
    const seen = []; for (const k of kinds) if (seen[seen.length - 1] !== k) seen.push(k);
    assert.equal(new Set(seen).size, seen.length, 'a part is split up: ' + kinds.join(','));
    assert.ok(v.findIndex(x => x.html === 'ES six') > v.findIndex(x => x.html === 'MC one'));
  });
  test('explicit Part labels set the order', async () => {
    await page.evaluate(() => { const qs = window.__tb.state.questions; qs.forEach((q, i) => { q.part = i < 3 ? 'Part II' : 'Part I'; }); });
    const v = await version(1);
    assert.ok(v.slice(0, 4).every(x => x.pk === 'Part I'), v.map(x => x.pk).join(','));
  });
  test('first page: title and unit title; teacher, calculator and time on the accommodated copy only', async () => {
    let t = text(await html(0));
    assert.doesNotMatch(t, /Ms\. C|Desmos|mins\. left/);
    await settings(page, { infoAll: true });
    t = text(await html(0));
    assert.match(t, /Ms\. C/); assert.match(t, /Desmos/); assert.doesNotMatch(t, /mins\. left/, 'time stays on the accommodated copy');
    await settings(page, { infoAll: false });
    await page.evaluate(() => { window.__tb.state.settings.accom = { on: true, version: 0 }; });
    t = text(await page.evaluate(() => window.__tb.fn.accHtml()));
    await page.evaluate(() => { delete window.__tb.state.settings.accom; });
    assert.match(t, /Name:/); assert.match(t, /Quarter 1 – Unit 3 Exam/); assert.match(t, /Lines/);
    assert.match(t, /Ms\. C/); assert.match(t, /Desmos/); assert.match(t, /1\.5x\/2\.0x\/_____ mins\. left/);
  });
  test('typed title line replaces the automatic one', async () => {
    await settings(page, { title: 'Midterm Exam' });
    assert.match(text(await html(0)), /Midterm Exam/);
  });
  test('Quiz says Quiz', async () => {
    await settings(page, { docType: 'quiz' });
    assert.match(text(await html(0)), /Quarter 1 – Unit 3 Quiz/);
  });
  test('part directions with totals, credits, computation box, score box', async () => {
    const h = await html(0), t = text(h);
    assert.match(t, /Part I\b/); assert.match(t, /Part II\b/);
    const total = 2 + 2 + 2 + 2 + 2 + 4 + 2;
    assert.match(t, new RegExp('/' + total));
    assert.match(h, /cl-comp/);
    assert.match(h, /cl-cred">\[4\]/);
  });
  test('bonus questions were removed (2026-12-02): an old bonus mark is dropped and the question counts like any other', async () => {
    assert.equal(await page.evaluate(() => 'bonus' in window.__tb.fn.migrateSettings({ bonus: { x: true } })), false);
    await settings(page, { bonus: { [ids[5]]: true } });
    const t = text(await html(1));
    assert.doesNotMatch(t, /Bonus/);
    assert.match(t, /\/16\b/, 'all 16 points in the score box');
  });
  test('bimodal: with choices, without choices, and one-question override', async () => {
    let it = (await version(0)).find(x => x.html === 'BM seven');
    assert.equal(it.open, false);
    await settings(page, { bmMode: 'without' });
    it = (await version(0)).find(x => x.html === 'BM seven');
    assert.equal(it.open, true);
    await settings(page, { bmOverride: { [ids[6]]: 'with' } });
    it = (await version(0)).find(x => x.html === 'BM seven');
    assert.equal(it.open, false);
  });
  test('header picture has the course name, bold on every page', async () => {
    const h = await page.evaluate(() => window.__tb.fn.headers());
    assert.match(h.first.svg, />Geometry</); assert.match(h.first.svg, /font-weight="bold"/);
    assert.match(h.rest.svg, />Geometry</); assert.match(h.rest.svg, /font-weight="bold"/);
  });
  test('course name falls back to the course', async () => {
    await settings(page, { headerText: '' });
    assert.equal(await fn(page, 'headerText'), await page.evaluate(() => window.__tb.state.course));
  });
});

describe('Review', () => {
  beforeEach(async () => { await settings(page, { docType: 'review', spacing: { review: { sa: '1', es: '1', bm: '1' } } }); });
  test('title, open questions first, then multiple choice', async () => {
    const v = await version(1);
    const firstMc = v.findIndex(x => x.pk === 'mc');
    assert.ok(v.slice(0, firstMc).every(x => x.pk === 'open') && v.slice(firstMc).every(x => x.pk === 'mc'), v.map(x => x.pk).join(','));
    const h = await html(0), t = text(h);
    assert.match(t, /Geometry Unit 3 Review/);
    assert.match(t, /Short\/Extended Response Questions/); assert.match(t, /Multiple Choice Questions/);
    assert.match(h, /rv-h mc/);
  });
  test('references in small gray type, and they can be turned off', async () => {
    assert.match(await html(0), /rv-ref">Regents June 2024 #12/);
    await settings(page, { showRef: false });
    assert.doesNotMatch(await html(0), /rv-ref/);
  });
  test('work space setting', async () => {
    const saRow = h => h.split('<tr').find(r => r.includes('SA five'));
    assert.match(saRow(await html(0)), /pt-space" style="height:1in/);
    await settings(page, { spacing: { review: { sa: '3' } } });
    assert.match(saRow(await html(0)), /pt-space" style="height:3in/);
    await settings(page, { spacing: { review: { sa: '0' } } });
    assert.doesNotMatch(saRow(await html(0)), /pt-space|pt-lines/);
    await settings(page, { spacing: { review: {} } });
    assert.match(saRow(await html(0)), /pt-lines/, 'each question’s own setting: SA uses its answer lines');
  });
  test('pages 2+ header says Unit 3 Review in italics', async () => {
    const h = await page.evaluate(() => window.__tb.fn.headers());
    assert.match(h.rest.svg, /font-style="italic">Unit 3 Review</);
  });
});

describe('Lesson', () => {
  beforeEach(async () => {
    await settings(page, { docType: 'lesson', week: '3', day: '12', target: 'find slope', ecTopic: 'Slope', ecDef: 'rise over run',
      lessonNotes: 'Remember the formula', success: 'I can find slope\nI can graph a line',
      roles: { [ids[0]]: 'warmup', [ids[1]]: 'example', [ids[2]]: 'example' }, concepts: { [ids[1]]: 'Two points' } });
  });
  test('sections in order: Warm Up, Notes, Essential Concept, Examples, Success Criteria, Practice', async () => {
    const t = text(await html(0));
    const order = ['I am learning to', 'Warm Up!', 'Notes', 'Essential Concept', 'Example 1', 'Example 2', 'Success Criteria', 'Practice'];
    let last = -1;
    for (const w of order) { const i = t.indexOf(w); assert.ok(i > last, w + ' is out of order'); last = i; }
    assert.match(t, /find slope/); assert.match(t, /Slope rise over run/); assert.match(t, /Example 1 Two points/);
    assert.match(t, /I can find slope/); assert.match(t, /Remember the formula/);
  });
  test('practice is numbered from 1; warm up and examples are not', async () => {
    const v = await page.evaluate(() => window.__tb.fn.labelItems(window.__tb.fn.buildVersion(0)).map(x => [x.pk, x.num, x.keyLabel]));
    assert.deepEqual(v.filter(x => x[0] === 'practice').map(x => x[1]), ['1.', '2.', '3.', '4.']);
    assert.deepEqual(v.filter(x => x[0] !== 'practice').map(x => x[2]), ['Warm Up', 'Example 1', 'Example 2']);
  });
  test('unit-section label is 3-4', async () => {
    assert.equal(await fn(page, 'rightLabel'), '3-4');
    await settings(page, { sectionNum: '' }); assert.equal(await fn(page, 'rightLabel'), '3');
    await settings(page, { unitNum: '' }); assert.equal(await fn(page, 'rightLabel'), '');
  });
  test('footer code and source', async () => {
    assert.equal(await fn(page, 'lessonCode'), 'Q1W03D012');
    assert.equal(await fn(page, 'lessonSource'), 'Test source, Regents');
    await settings(page, { lessonSource: 'Big Ideas' });
    assert.equal(await fn(page, 'lessonSource'), 'Big Ideas');
    const f = await fn(page, 'lessonFootSvg');
    assert.match(f.svg, /Q1W03D012/); assert.match(f.svg, /Source<\/tspan>: Big Ideas/);
  });
  test('compass, ruler and tracing paper can each be turned off', async () => {
    const count = () => page.evaluate(() => (window.__tb.fn.headers().first.svg.match(/<image /g) || []).length);
    assert.equal(await count(), 3);
    await settings(page, { toolRuler: false }); assert.equal(await count(), 2);
    assert.deepEqual(await fn(page, 'lessonTools'), ['compass', 'trace']);
    await settings(page, { toolCompass: false, toolTrace: false }); assert.equal(await count(), 0);
  });
  test('parts: "a." "b." (BFW) and "(a)" print as bold (a) on reviews and lessons too', async () => {
    for (const doc of ['review', 'lesson', 'test']) {
      await settings(page, { docType: doc });
      const h = await page.evaluate(() => window.__tb.fn.partsHtml('Data below.<br>a. Find the mean.<br>b. Find the median.'));
      assert.match(h, /<div class="q-part"><b>\(a\)<\/b><div>Find the mean\.<\/div><\/div><div class="q-part"><b>\(b\)<\/b>/, doc);
    }
    assert.equal(await page.evaluate(() => window.__tb.fn.partsHtml('Use a. Then b.')), 'Use a. Then b.', 'no parts: unchanged');
  });
  test('review: no fill in the Multiple Choice Questions row', async () => {
    await settings(page, { docType: 'review' });
    const bg = await page.evaluate(() => { const r = document.createElement('div'); r.className = 'pt pt-classic'; r.innerHTML = '<table class="rv"><tr class="rv-h mc"><td>Multiple Choice Questions</td></tr></table>'; document.body.appendChild(r); const s = getComputedStyle(r.querySelector('td')).backgroundColor; r.remove(); return s; });
    assert.equal(bg, 'rgba(0, 0, 0, 0)');
  });
  test('1 in and 0.75 in margins on every document (reviews and lessons too, 2026-11-28); keys 0.5 in; Review tables have no borders', async () => {
    for (const doc of ['test', 'quiz', 'review', 'lesson']) {
      await settings(page, { docType: doc });
      const g = await fn(page, 'pageGeom'), exam = doc === 'test' || doc === 'quiz';
      assert.deepEqual([g.m, g.w, g.left, g.top], exam ? ['1in .25in 1in .625in', 504, 54, 72] : ['1in .75in', 504, 54, 72], doc);
      const jobs = await page.evaluate(() => window.__tb.printJobs('both').map(j => j.css));
      assert.match(jobs[0], exam ? /margin:1in \.25in 1in \.625in;margin-top:72pt/ : /margin:1in \.75in;margin-top:\d+(\.\d+)?pt/, doc);
      assert.match(jobs[jobs.length - 1], /margin:\.5in;@bottom-left/, doc + ': keys stay at half an inch');
    }
    await settings(page, { docType: 'review' });
    const b = await page.evaluate(() => { const r = document.createElement('div'); r.innerHTML = '<table class="rv"><tr><td>x</td></tr></table>'; document.body.appendChild(r); const s = getComputedStyle(r.querySelector('td')).borderTopStyle; r.remove(); return s; });
    assert.equal(b, 'none');
    await settings(page, { docType: 'lesson' });
  });
});

describe('exam layout (EXAM-FORMAT.md)', () => {
  const dom = (js) => page.evaluate(js);
  const pic = (w, h) => page.evaluate(([w, h]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return '<img class="q-img" src="' + c.toDataURL('image/png') + '" style="width:' + w / 200 + 'in">'; }, [w, h]);
  const body = async (q, kind) => { // the printed question
    const id = await page.evaluate(q => { const T = window.__tb, x = Object.assign({ id: T.uid(), course: T.state.course, bank: 'L', type: 'mc', points: 2, html: '', choices: [], answer: 0, lines: 0, space: 1, answerArea: 'space' }, q); T.state.questions.push(x); T.state = T.normalize(T.state); window.__keepSel = T.state.selected; T.state.selected = [x.id]; return x.id; }, q);
    const h = await html(0);
    await page.evaluate(id => { const T = window.__tb; T.state.selected = window.__keepSel; T.state.questions = T.state.questions.filter(x => x.id !== id); }, id);
    return h;
  };
  const long = ['a reflection over the line y = x and more', 'a reflection over the line y = 2 and more', 'a rotation about the origin of 90 degrees', 'a translation two units to the right'];
  before(async () => { await settings(page, { docType: 'test', group: true, computeBox: true, showCredits: true, versions: 1, accom: { on: false } }); });
  test('a square picture goes beside sentence choices; a wide one is centered above; four short choices stay above', async () => {
    const sq = await pic(400, 400), wide = await pic(500, 240);
    assert.match(await body({ html: 'Which?<br>' + sq, choices: long }), /<div class="pt-qt">Which\?<\/div><div class="q-two"><div><ul class="pt-ch c1">.*<div class="q-side"><img/);
    const w = await body({ html: 'Which?<br>' + wide, choices: long });
    assert.match(w, /Which\?<img class="q-img q-mid"/); assert.doesNotMatch(w, /q-two/);
    assert.doesNotMatch(await body({ html: 'Which?<br>' + sq, choices: ['1', '2', '3', '4'] }), /q-two/);
    assert.match(await body({ html: 'Which?', choices: ['(1, 2)', '(3, 4)', '(5, 6)', '(7, 8)'] }), /pt-ch c4/);
  });
  test('open response: credits under the words, then the picture; (a) (b) become parts after the credits', async () => {
    const sq = await pic(400, 400);
    assert.match(await body({ type: 'es', html: 'Graph it.<br>' + sq }), /<div class="pt-qt">Graph it\.<\/div><div class="cl-cred">\[2\]<\/div><div class="pt-more"><img/);
    const p = await body({ type: 'es', html: 'Use M(1, 2).<br>(a) Graph it.<br><br><b>(b)</b> Label it.<br>' + sq + '<br>(c) Explain.' });
    assert.match(p, /Use M\(1, 2\)\.<\/div><div class="cl-cred">\[2\]<\/div><div class="pt-more"><div class="q-part"><b>\(a\)<\/b><div>Graph it\.<\/div><\/div><div class="q-part"><b>\(b\)<\/b><div>(<b><\/b> ?)?Label it\.<br><img[^>]*><\/div><\/div><div class="q-part"><b>\(c\)<\/b><div>Explain\.<\/div>/);
    assert.doesNotMatch(await body({ type: 'es', html: 'Is (a) bigger than (b)?' }), /q-part/);
  });
  test('triangles print as Δ; the bank keeps △', async () => {
    assert.match(await body({ type: 'es', html: 'Prove △ABC ≅ △DEF.' }), /Prove ΔABC ≅ ΔDEF/);
    await settings(page, { docType: 'review' }); assert.match(await body({ type: 'es', html: 'Prove △ABC.' }), /△ABC/); await settings(page, { docType: 'test' });
  });
  test('each part starts on a new page unless turned off', async () => {
    assert.match(await html(0), /cl-part cl-first/);
    const n = async () => ((await html(0)).match(/cl-newpage/g) || []).length;
    assert.ok(await n() >= 1);
    await settings(page, { partPages: false }); assert.equal(await n(), 0);
    await settings(page, { partPages: true });
  });
  test('pages: the computations box on every multiple-choice page, the score box at the bottom of the last page', async () => {
    const r = await page.evaluate(() => {
      const T = window.__tb, keep = T.state.selected, ids = [];
      for (let i = 0; i < 12; i++) { const x = { id: T.uid(), course: T.state.course, bank: 'L', type: 'mc', points: 2, html: 'Question ' + i, choices: ['a long sentence that is one choice', 'a long sentence that is another', 'a long sentence that is a third', 'a long sentence, the last one'], answer: 0, lines: 0, space: 0 }; T.state.questions.push(x); ids.push(x.id); }
      T.state.selected = ids;
      const m = document.createElement('div'); m.className = 'pt pt-classic pt-test pt-measure'; m.style.width = '504pt'; document.body.appendChild(m);
      m.innerHTML = T.fn.testHtml(T.fn.buildVersion(0), 0);
      const segs = T.fn.fitExam(m), t0 = m.getBoundingClientRect().top;
      const comps = [...m.querySelectorAll('.cl-comp')].map(c => c.getBoundingClientRect().top - t0), sc = m.querySelector('.cl-score').getBoundingClientRect().bottom - t0;
      const out = { pages: segs.length, perPage: segs.map(([a, b]) => comps.filter(y => y >= a - 1 && y < b).length), used: sc - segs[segs.length - 1][0] };
      m.remove(); T.state.selected = keep; T.state.questions = T.state.questions.filter(q => !ids.includes(q.id)); return out;
    });
    assert.ok(r.pages >= 2, r.pages + ' pages'); assert.deepEqual(r.perPage, Array(r.pages).fill(1));
    assert.ok(Math.abs(r.used - 864) < 8, 'the score box ends at the bottom margin (9 in of text): ' + r.used);
  });
});

describe('spacing by question type (every document type)', () => {
  const body = (h, word) => h.split(/<div class="pt-q|<tr class="rv-q/).find(r => r.includes(word)) || '';
  test('room to answer per type, lines or inches, and each document type keeps its own', async () => {
    const qs = await page.evaluate(() => window.__tb.state.questions.filter(q => window.__tb.state.selected.includes(q.id)).map(q => ({ t: q.type, h: q.html.replace(/<[^>]+>/g, '').slice(0, 12) })));
    const es = qs.find(q => q.t === 'es'), sa = qs.find(q => q.t === 'sa');
    assert.ok(es && sa, 'fixture has open and short answer questions');
    for (const doc of ['test', 'quiz', 'review', 'lesson']) {
      await settings(page, { docType: doc, spacing: { [doc]: { es: 'l12', sa: '2' } } });
      const h = await html(0);
      assert.equal((body(h, es.h).match(/<div><\/div>/g) || []).length >= 12, true, doc + ': 12 answer lines for open response');
      assert.match(body(h, sa.h), /pt-space" style="height:2in/, doc + ': 2 inches for short answer');
    }
    // another document type's settings don't leak: Test with no spacing uses each question's own
    await settings(page, { docType: 'test', spacing: { review: { sa: '2' } } });
    assert.doesNotMatch(body(await html(0), sa.h), /height:2in/);
  });
  test('space after each question is a blank strip after every question', async () => {
    for (const doc of ['test', 'review', 'lesson']) {
      await settings(page, { docType: doc, spacing: { [doc]: { gap: '0.5' } } });
      const h = await html(0), n = (h.match(/class="pt-gap" style="height:0.5in"/g) || []).length;
      assert.ok(n >= 3, doc + ': ' + n + ' gaps');
    }
    await settings(page, { docType: 'test', spacing: {} });
    assert.doesNotMatch(await html(0), /pt-gap/);
  });
  test('the old Review "Work space" setting moves into Spacing', async () => {
    const st = await page.evaluate(() => window.__tb.fn.migrateSettings({ docType: 'review', reviewSpace: '3', spacing: { review: { sa: '1.5', es: '1.5', bm: '1.5' } } }));
    assert.deepEqual(st.spacing.review, { sa: '3', es: '3', bm: '3' }); assert.ok(!('reviewSpace' in st));
    const own = await page.evaluate(() => window.__tb.fn.migrateSettings({ docType: 'review', reviewSpace: '' }));
    assert.deepEqual(own.spacing.review, { sa: '', es: '', bm: '' });
  });
  after(async () => { await settings(page, { docType: 'test', spacing: { review: { sa: '1.5', es: '1.5', bm: '1.5' } } }); });
});

describe('answer keys', () => {
  test('lists the right answer for each question in that version', async () => {
    await settings(page, { labels: 'upper' });
    const r = await page.evaluate(() => { const f = window.__tb.fn, items = f.buildVersion(1); return { key: f.keyHtml(items, 1), items: items.map(it => ({ html: it.q.html, answer: it.answer, choices: it.choices })) }; });
    const t = text(r.key);
    assert.match(t, /Answer Key — Version B/);
    const mc1 = r.items.find(x => x.html === 'MC one');
    assert.ok(t.includes('BCDE'[0]) && mc1.choices[mc1.answer] === 'y');
    assert.match(t, /F/); assert.match(t, /12/);
  });
  test('key: letter answers in a grid read down the columns, written answers below with a small details line (2026-12-01)', async () => {
    await settings(page, { shuffleQ: false, keyStd: true });
    const r = await page.evaluate(() => { const f = window.__tb.fn, items = f.buildVersion(0), d = document.createElement('div'); d.innerHTML = f.keyHtml(items, 0);
      const grid = d.querySelector('table.pt-kgrid'), open = d.querySelector('table.pt-kopen');
      return { cols: grid.rows[0].cells.length, first: [...grid.rows].map(r => r.cells[0].querySelector('.pt-kl')?.textContent.trim()).filter(Boolean),
        gridN: grid.querySelectorAll('.pt-kl').length, openRows: [...open.tBodies[0].rows].map(r => r.cells.length + ':' + r.cells[1].querySelector('.pt-kans').textContent),
        ref: [...open.querySelectorAll('.pt-kref')].pop().textContent, all: d.textContent }; });
    assert.equal(r.cols, 3, 'three columns when unit and standards show');
    assert.equal(r.gridN, 5, 'MC one-three, TF, BM in the grid');
    assert.deepEqual(r.first.map(s => s.split(/\s+/)[0]), ['1.', '2.'], 'read down: 1 and 2 in the first column');
    assert.deepEqual(r.openRows, ['2:12', '2:proof'], 'short answer and essay in the two-column table');
    assert.match(r.ref, /^4 pts · Unit 1, Sec 1 · Regents June 2024 #12$/);
    await settings(page, { keyStd: false });
    const cols = await page.evaluate(() => { const f = window.__tb.fn, d = document.createElement('div'); d.innerHTML = f.keyHtml(f.buildVersion(0), 0); return [d.querySelector('.pt-kgrid').rows[0].cells.length, d.querySelector('.pt-kref').textContent]; });
    assert.deepEqual(cols, [5, '2 pts'], 'five columns, points only, without unit and standards');
  });
  test('notes appear on the key only when turned on, never on the test', async () => {
    await page.evaluate(() => { window.__tb.state.questions[0].notes = 'SECRET-NOTE'; });
    await settings(page, { keyNotes: true });
    const key = await page.evaluate(() => window.__tb.fn.keyHtml(window.__tb.fn.buildVersion(0), 0));
    assert.match(key, /SECRET-NOTE/);
    assert.doesNotMatch(await html(0), /SECRET-NOTE/);
    await settings(page, { keyNotes: false });
    assert.doesNotMatch(await page.evaluate(() => window.__tb.fn.keyHtml(window.__tb.fn.buildVersion(0), 0)), /SECRET-NOTE/);
  });
});

describe('print jobs', () => {
  test('each version separately: one job per version plus one for the keys', async () => {
    await settings(page, { perVersion: true, versions: 3 });
    assert.equal((await fn(page, 'printJobs', 'both')).length, 4);
    assert.equal((await fn(page, 'printJobs', 'tests')).length, 3);
    assert.equal((await fn(page, 'printJobs', 'keys')).length, 1);
  });
  test('all versions together: one job plus keys', async () => {
    await settings(page, { perVersion: false, versions: 3 });
    assert.equal((await fn(page, 'printJobs', 'both')).length, 2);
  });
  test('every document type makes headers in the page margins', async () => {
    for (const dt of ['test', 'quiz', 'review', 'lesson']) {
      await settings(page, { docType: dt });
      const [job] = await fn(page, 'printJobs', 'tests');
      assert.match(job.css, /@top-center\{content:url\("data:image\/svg\+xml/, dt);
      assert.match(job.css, /:first\{/, dt);
      assert.ok(job.imgs && job.imgs.length >= 2, dt + ' header images are preloaded');
      assert.match(job.html, new RegExp('pt-' + dt));
    }
  });
  test('test footer shows the version on the first page', async () => {
    const [job] = await fn(page, 'printJobs', 'tests');
    assert.match(job.css, /"v\. 1"/);
  });
});

describe('accommodated copy', () => {
  const acc = (o) => page.evaluate(o => { window.__tb.state.settings.accom = Object.assign({ on: true }, o); }, o);
  test('off by default, and old settings without it still work', async () => {
    assert.equal((await fn(page, 'accom')).on, false);
    assert.equal((await fn(page, 'printJobs', 'both')).length, 3);
  });
  test('an extra job after the versions, made from the chosen version, labeled for you only', async () => {
    await acc({ version: 1, font: 'OpenDyslexic', size: 'l', spacing: true });
    const jobs = await fn(page, 'printJobs', 'both');
    assert.equal(jobs.length, 4);
    assert.deepEqual(jobs.map(j => j.label), ['Version A', 'Version B', 'Accommodated copy (Version B)', 'Answer keys']);
    const a = jobs[2];
    assert.match(a.html, /class="pt pt-version pt-classic pt-test acc acc-z acc-sp"/);
    assert.match(a.html, /--pts:14pt/); assert.match(a.html, /OpenDyslexic/); assert.match(a.html, /--accz:1\.17/);
    assert.doesNotMatch(text(a.html), /[Aa]ccommodat/, 'nothing on the student copy says accommodated');
    // same questions in the same order as Version B, so B's key works
    const order = h => [...h.matchAll(/(MC one|MC two|MC three|TF four|SA five|ES six|BM seven)/g)].map(m => m[1]);
    assert.deepEqual(order(a.html), order(jobs[1].html));
    assert.match(jobs[3].css, /Version B {2}\(also the accommodated copy\)/);
  });
  test('questions per page puts a page break after every 1 or 2 questions, not after the last', async () => {
    for (const n of [1, 2]) {
      await acc({ perPage: n });
      const h = await fn(page, 'accHtml');
      const qs = (h.match(/class="(acc-break )?pt-q[ "]/g) || []).length, breaks = (h.match(/acc-break/g) || []).length;
      assert.equal(qs, 7, 'counts questions, not their text blocks');
      assert.equal(breaks, Math.ceil(qs / n) - 1, n + ' per page');
    }
  });
  test('Accommodated copy only prints just that copy', async () => {
    await acc({});
    const jobs = await fn(page, 'printJobs', 'acc');
    assert.equal(jobs.length, 1); assert.match(jobs[0].label, /Accommodated/);
  });
});

describe('saved tests', () => {
  const st = () => page.evaluate(() => window.__tb.state);
  test('old data has no saved tests and still loads', async () => {
    assert.deepEqual(await page.evaluate(() => window.__tb.normalize({ questions: [] }).savedTests), []);
  });
  test('saving keeps a frozen copy of every question, and saving again updates it', async () => {
    const t = await fn(page, 'saveTest', { name: 'Unit 3 Exam' });
    assert.equal(t.name, 'Unit 3 Exam'); assert.equal(t.questions.length, 7); assert.equal(t.selected.length, 7);
    assert.equal((await st()).settings.savedId, t.id);
    await page.evaluate(() => { window.__tb.state.selected.pop(); });
    assert.equal(await fn(page, 'isDirty'), true);
    const t2 = await fn(page, 'saveTest');
    assert.equal(t2.id, t.id); assert.equal(t2.selected.length, 6);
    assert.equal((await st()).savedTests.length, 1);
    assert.equal(await fn(page, 'isDirty'), false);
  });
  test('reopening after a question was edited uses what was printed, or the latest on request', async () => {
    const t = await fn(page, 'saveTest', { printed: true });
    const before = await version(1);
    await page.evaluate(id => { const q = window.__tb.state.questions.find(x => x.id === id); q.html = 'MC one, fixed'; q.topic = 'not a paper change'; }, ids[0]);
    await fn(page, 'openSaved', t.id);
    assert.deepEqual(await fn(page, 'savedDiff', t), { edited: 1, gone: 0 });
    assert.equal((await st()).settings.frozen, true);
    assert.deepEqual(await version(1), before, 'same questions, same order, same scramble as printed');
    await fn(page, 'openSaved', t.id, 'latest');
    assert.equal((await st()).settings.frozen, false);
    assert.ok((await version(0)).some(it => it.html === 'MC one, fixed'));
  });
  test('a question deleted from the bank can still be reprinted from the saved copy', async () => {
    const t = await fn(page, 'saveTest', { printed: true });
    await page.evaluate(id => { const s = window.__tb.state; s.questions = s.questions.filter(q => q.id !== id); }, ids[1]);
    await fn(page, 'openSaved', t.id);
    assert.ok((await version(0)).some(it => it.html === 'MC two'), 'still on the test');
    assert.equal((await st()).selected.length, 7);
    await fn(page, 'openSaved', t.id, 'latest');
    assert.equal((await st()).selected.length, 6, 'taken off with the latest versions');
  });
  test('a picture-address change from syncing is not counted as an edit', async () => {
    await page.evaluate(id => { window.__tb.state.questions.find(q => q.id === id).html = 'MC one <img src="data:image/png;base64,AAAA">'; }, ids[0]);
    const t = await fn(page, 'saveTest');
    await page.evaluate(id => { window.__tb.state.questions.find(q => q.id === id).html = 'MC one <img src="https://example.org/a.png">'; }, ids[0]);
    assert.deepEqual(await fn(page, 'savedDiff', t), { edited: 0, gone: 0 });
  });
});

describe('courses', () => {
  test('the course is part of the document: changing it keeps the settings and questions (2026-12-02)', async () => {
    const r = await page.evaluate(() => {
      const T = window.__tb, f = T.fn, start = T.state.course;
      T.state.settings.unitNum = '7';
      const other = T.state.courses.find(c => c !== start);
      f.switchCourse(other);
      const there = { course: T.state.course, unit: T.state.settings.unitNum, selected: T.state.selected.length };
      f.switchCourse(start);
      return { other, there };
    });
    assert.deepEqual(r.there, { course: r.other, unit: '7', selected: 7 });
  });
  test('older versions kept a document per course: each one with questions becomes a saved document', async () => {
    const r = await page.evaluate(() => {
      const T = window.__tb, qs = [{ id: 'm1', type: 'tf', html: 'One', answer: 'T', courses: ['Algebra 1'] }, { id: 'm2', type: 'tf', html: 'Two', answer: 'F', courses: ['Geometry'] }];
      const st = T.normalize({ courses: ['Algebra 1', 'Geometry', 'Algebra 2'], course: 'Algebra 1', questions: qs, selected: ['m1'],
        savedTests: [{ id: 'old', name: 'Unit 2', course: 'Algebra 2', selected: ['m2'], settings: {} }],
        courseTests: { Geometry: { settings: { title: 'Unit 4 Exam', docType: 'quiz', savedId: 'x' }, selected: ['m2', 'gone'] }, 'Algebra 2': { settings: {}, selected: ['m2'] }, 'Math A': { settings: {}, selected: [] } } });
      const again = T.normalize(JSON.parse(JSON.stringify(Object.assign({}, st, { courseTests: { Geometry: { settings: { title: 'Unit 4 Exam' }, selected: ['m2'] } } }))));
      return { ct: st.courseTests, saved: st.savedTests.map(t => [t.course, t.name, t.selected.join(), t.settings.docType, (t.questions || []).length, 'savedId' in t.settings]), again: again.savedTests.length };
    });
    assert.deepEqual(r.ct, {});
    assert.deepEqual(r.saved, [['Algebra 1', 'Test', 'm1', 'test', 1, false], ['Algebra 2', 'Unit 2', 'm2', undefined, 0, false], ['Geometry', 'Unit 4 Exam', 'm2', 'quiz', 1, false]], 'the document in progress is saved (Plan 6); Algebra 2 was already saved with the same questions; Math A had none');
    assert.equal(r.again, 3, 'an old copy synced in again adds nothing');
  });
});

test('a question tall from its text and picture may break across pages (no blank first page)', async () => {
  // PNG header only: 100 × 93 pixels, enough for the app to read the picture's shape
  const png = Buffer.concat([Buffer.from('89504e470d0a1a0a0000000d49484452', 'hex'), Buffer.from([0, 0, 0, 100, 0, 0, 0, 93]), Buffer.alloc(8)]).toString('base64');
  const r = await page.evaluate(png => {
    const f = window.__tb.fn, img = '<img class="q-img" src="data:image/png;base64,' + png + '" style="width:2.4in">', long = 'Find the value. '.repeat(55) + '<br>'.repeat(14);
    return {
      inches: f.htmlInches(img),
      frq: f.isTall({ type: 'es', answerArea: 'space', space: 2, html: img + long }),
      short: f.isTall({ type: 'es', answerArea: 'space', space: 2, html: 'Solve for x.' }),
      mc: f.isTall({ type: 'mc', html: 'Which is true?' }),
      bigSpace: f.isTall({ type: 'es', answerArea: 'space', space: 6, html: 'Prove it.' }),
    };
  }, png);
  assert.ok(Math.abs(r.inches - 2.4 * 0.93) < 0.01, 'picture height from its PNG shape: ' + r.inches);
  assert.equal(r.frq, true); assert.equal(r.short, false); assert.equal(r.mc, false); assert.equal(r.bigSpace, true);
});

test('four pictures side by side (the choices I–IV drawn as four) print two by two and count two rows tall', async () => {
  const svg = (w, h) => 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}pt' height='${h}pt'/>`).toString('base64');
  const pic = (w, h) => '<img class="q-img" src="' + svg(w, h) + '" style="width:' + (w / 72).toFixed(3) + 'in">';
  const four = 'Four graphs are shown below.<br><br>' + pic(108, 108) + ' ' + pic(108, 144) + ' ' + pic(108, 72) + ' ' + pic(72, 72) + '<br><br>Which is a function?';
  const [id] = await addQuestions(page, [{ type: 'mc', html: four, choices: ['A only', 'B only', 'A and B', 'all four'], answer: 0 }]);
  await select(page, [id]);
  await settings(page, { docType: 'test', versions: 1, shuffleQ: false, shuffleC: false });
  const r = await page.evaluate((h) => { const d = document.createElement('div'); d.innerHTML = window.__tb.fn.testHtml(window.__tb.fn.buildVersion(0), 0, {});
    const row = d.querySelector('.q-row'); return { inches: window.__tb.fn.htmlInches(h), kids: row ? [...row.childNodes].map(n => n.nodeName) : null,
      before: row && row.previousSibling && row.previousSibling.nodeName, after: row && row.nextSibling && row.nextSibling.nodeName }; }, four);
  assert.deepEqual(r.kids, ['IMG', 'IMG', 'BR', 'IMG', 'IMG'], 'one centered row, broken after the second picture');
  assert.notEqual(r.after, 'BR', 'no empty lines left around the row (LaTeX stops on them)');
  assert.ok(r.inches > 3 && r.inches < 4, 'pictures two rows tall (2 in + 1 in) plus the words, not 5 in stacked: ' + r.inches);
  // four narrow pictures (four small tables) stay in one row
  const narrow = 'Four tables.<br><br>' + [1, 2, 3, 4].map(() => pic(72, 108)).join(' ') + '<br><br>Which is linear?';
  const [id2] = await addQuestions(page, [{ type: 'mc', html: narrow, choices: ['f', 'g', 'h', 'j'], answer: 0 }]);
  await select(page, [id2]);
  const r2 = await page.evaluate((h) => { const d = document.createElement('div'); d.innerHTML = window.__tb.fn.testHtml(window.__tb.fn.buildVersion(0), 0, {});
    return { kids: [...d.querySelector('.q-row').childNodes].map(n => n.nodeName), inches: window.__tb.fn.htmlInches(h) }; }, narrow);
  assert.deepEqual(r2.kids, ['IMG', 'IMG', 'IMG', 'IMG'], 'one row');
  assert.ok(r2.inches > 1.5 && r2.inches < 2.2, 'one row tall: ' + r2.inches);
});

test('picture size: Large keeps the size; Medium and Small for the page or one question; the bank question never changes', async () => {
  const pic = '<img class="q-img" src="data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='144pt' height='72pt'/>").toString('base64') + '" style="width:2in">';
  const [a, b] = await addQuestions(page, [{ type: 'es', html: 'Graph it.' + pic, points: 4 }, { type: 'es', html: pic + ' Name it.', points: 4 }]);
  await select(page, [a, b]); await settings(page, { docType: 'review', versions: 1, shuffleQ: false });
  const widths = () => page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = window.__tb.fn.testHtml(window.__tb.fn.labelItems(window.__tb.fn.buildVersion(0)), 0, {});
    return [...d.querySelectorAll('img.q-img')].map(i => i.style.width); });
  assert.deepEqual(await widths(), ['2in', '2in'], 'Large = the question’s own size');
  await settings(page, { picSize: 'S' });
  assert.deepEqual(await widths(), ['1in', '1in'], 'Small = 50%');
  await settings(page, { picSize: 'S', picSizes: { [b]: 'M' } });
  assert.deepEqual(await widths(), ['1in', '1.5in'], 'one question Medium');
  const h = await page.evaluate(() => { const d = document.createElement('div'); d.innerHTML = window.__tb.fn.testHtml(window.__tb.fn.labelItems(window.__tb.fn.buildVersion(0)), 0, {}); return d.innerHTML; });
  assert.match(h, /Graph it\.<br><img/, 'a smaller picture after words starts its own line');
  assert.equal(await page.evaluate(id => window.__tb.state.questions.find(q => q.id === id).html.includes('width:2in'), a), true, 'bank question unchanged');
  await settings(page, { picSize: 'L', picSizes: {} });
});

test('two columns on a review: bands of two columns, every question once and in order; one column and the accommodated copy unchanged; (Word and LaTeX: export tests)', async () => {
  const wide = '<table class="q-tbl q-grid"><tr>' + ['Temperature (°F)', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(x => '<td>' + x + '</td>').join('') + '</tr></table>';
  const specs = [];
  for (let i = 1; i <= 10; i++) specs.push({ type: 'mc', html: 'Q' + i + ' Which point is on the line?', choices: ['(0, 1)', '(1, 1)', '(2, 0)', '(3, 3)'], answer: 0 });
  for (let i = 11; i <= 16; i++) specs.push({ type: 'es', html: 'Q' + i + ' Prove it.' + (i === 13 ? wide : ''), space: 1.5, points: 4 });
  const qs = await addQuestions(page, specs);
  await select(page, qs); await settings(page, { docType: 'review', versions: 1, shuffleQ: false, columns: '2' });
  const r = await page.evaluate(async () => { const f = window.__tb.fn, h = f.testHtml(f.labelItems(f.buildVersion(0)), 0, {}), out = await f.fitHtml(h), d = document.createElement('div'); d.innerHTML = out;
    return { bands: d.querySelectorAll('.cb').length, cols: [...d.querySelectorAll('.cb')].map(b => b.querySelectorAll(':scope > .cc').length), wide: d.querySelectorAll('table.rv.cb-w').length,
      order: [...d.querySelectorAll('.rv-q .pt-qt')].map(x => x.textContent.split(' ')[0]), newPage: d.querySelectorAll('.cb-new').length };
  });
  assert.ok(r.bands >= 1 && r.cols.every(n => n === 2), JSON.stringify(r));
  assert.equal(r.wide, 1, 'the wide table spans both columns');
  assert.deepEqual(r.order, ['Q11', 'Q12', 'Q13', 'Q14', 'Q15', 'Q16', 'Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9', 'Q10'], 'every question once, in order');
  assert.ok(r.newPage >= 1, 'at least one band starts a new page');
  // the preview uses the same bands
  await page.evaluate(() => window.__tb.fn.go('setup', 'doc')); await page.waitForTimeout(600);
  assert.ok(await page.$$eval('.pv-page .cb', e => e.length) > 0, 'preview shows the columns');
  const acc = await page.evaluate(async () => { const f = window.__tb.fn; window.__tb.state.settings.accom = { on: true, version: 0 }; const out = await f.fitHtml(f.accHtml(0), true); return /class="cb/.test(out); });
  assert.equal(acc, false, 'accommodated copy stays in one column');
  await settings(page, { columns: '1', accom: { on: false } });
  assert.equal(await page.evaluate(async () => { const f = window.__tb.fn; return /class="cb/.test(await f.fitHtml(f.testHtml(f.labelItems(f.buildVersion(0)), 0, {}))); }), false, 'one column: no bands');
  await settings(page, { docType: 'test' });
});

test('no page errors (last test)', () => assert.deepEqual(errors, []));
