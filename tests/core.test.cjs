// Core helpers: references, clusters, cleaning question HTML, pasted text, settings migration.
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { launch, openApp, fn, settings } = require('./helpers.cjs');

let browser, page, errors;
before(async () => { browser = await launch(); ({ page, errors } = await openApp(browser)); });
after(async () => { await browser.close(); });

describe('references (MMYYQQ)', () => {
  test('June 2024 question 12', async () => {
    assert.deepEqual(await fn(page, 'parseRef', '062412'), { month: '06', year: 2024, qnum: 12 });
  });
  test('January 2026 question 1', async () => {
    assert.deepEqual(await fn(page, 'parseRef', '012601'), { month: '01', year: 2026, qnum: 1 });
  });
  test('question numbers 37 to 50 are read; above 50 and junk are rejected', async () => {
    assert.deepEqual(await fn(page, 'parseRef', '062450'), { month: '06', year: 2024, qnum: 50 });
    assert.deepEqual(await fn(page, 'parseRef', '082537'), { month: '08', year: 2025, qnum: 37 });
    assert.deepEqual(await fn(page, 'parseRef', '069912'), { month: '06', year: 1999, qnum: 12 }); // Math A / Sequential 1990s
    assert.equal(await fn(page, 'parseRef', '062451'), null);
    assert.equal(await fn(page, 'parseRef', 'abc'), null);
    assert.equal(await fn(page, 'parseRef', ''), null);
  });
  test('exam label', async () => {
    assert.equal(await fn(page, 'examLabel', { month: '06', year: 2024, qnum: 12 }), 'June 2024 #12');
    assert.equal(await fn(page, 'examLabel', { month: '08', year: 2025 }), 'August 2025');
    assert.equal(await fn(page, 'examLabel', {}), '');
  });
  test('a reference the old 1–36 limit left blank is read on load', async () => {
    const q = await page.evaluate(() => window.__tb.normalize({ questions: [{ id: 'x', type: 'tf', html: 'Q', ref: '062445', month: '', year: '', qnum: '' }] }).questions[0]);
    assert.deepEqual([q.month, q.year, q.qnum], ['06', 2024, 45]);
  });
  test('fillMeta fills month, year and question # from the reference', async () => {
    const q = await page.evaluate(() => { const q = { ref: '082503', standard: 'G.CO.A.1' }; window.__tb.fn.fillMeta(q); return q; });
    assert.equal(q.month, '08'); assert.equal(Number(q.year), 2025); assert.equal(Number(q.qnum), 3); assert.equal(q.cluster, 'G.CO.A');
  });
});

describe('ExamView parallel sign', () => {
  test('questions saved with € between two segments show ∥', async () => {
    const q = await page.evaluate(() => window.__tb.normalize({ questions: [{ id: 'p', type: 'mc', html: 'If <span class="m"><span class="m-ov">AB</span>€<span class="m-ov">DE</span></span>, costs €5', choices: ['<span class="m"><span class="m-ov">AD</span>€<span class="m-ov">BC</span></span>', 'b'], answer: 0 }] }).questions[0]);
    assert.match(q.html, /AB<\/span>∥<span/); assert.match(q.html, /costs €5/, 'a real € is left alone');
    assert.match(q.choices[0], /AD<\/span>∥<span/);
  });
  test('questions saved with ª show the script ℓ', async () => {
    const q = await page.evaluate(() => window.__tb.normalize({ questions: [{ id: 'l', type: 'es', html: 'Line <span class="m">ª</span> and <span class="m">p<span class="m-op">=</span>2ª</span>' }] }).questions[0]);
    assert.equal(q.html, 'Line <span class="m">ℓ</span> and <span class="m">p<span class="m-op">=</span>2ℓ</span>');
  });
  test('coordinates get a space after the comma; thousands do not', async () => {
    const q = await page.evaluate(() => window.__tb.normalize({ questions: [{ id: 'k', type: 'mc', html: 'Point <span class="m">A(−6,−3)</span> and V(t)=96,949(1.04), (0,200), [60,90], {1,2,3}, <img src="data:image/png;base64,a,b">', choices: ['<span class="m">(2,−1)</span>', '1,539,233'], answer: 0 }] }).questions[0]);
    assert.equal(q.html, 'Point <span class="m">A(−6, −3)</span> and V(t)=96,949(1.04), (0, 200), [60, 90], {1, 2, 3}, <img src="data:image/png;base64,a,b">');
    assert.deepEqual(q.choices, ['<span class="m">(2, −1)</span>', '1,539,233']);
  });
  test('written answers with pictures and math are shown cleaned; plain answers stay text', async () => {
    const r = await page.evaluate(() => { const T = window.__tb.fn;
      const qs = [{ id: 'a', type: 'es', html: 'Q', answer: 'Mean: <img src="data:image/png;base64,AA" onerror="window.bad=1"><br><span class="m">p̂<sub>1</sub></span>', points: 2 },
        { id: 'b', type: 'es', html: 'Q2', answer: 'x < 3 & y', points: 2 }];
      window.__tb.state.questions.push(...qs); const items = T.labelItems(qs.map(q => ({ q })));
      return { key: T.keyHtml(items, 0), bad: !!window.bad }; });
    assert.match(r.key, /Mean: <img src="data:image\/png;base64,AA"[^>]*>/); assert.doesNotMatch(r.key, /onerror/); assert.equal(r.bad, false);
    assert.match(r.key, /p̂<sub>1<\/sub>/); assert.match(r.key, /x &lt; 3 &amp; y/);
  });
  test('questions saved with ž show the composition sign ∘', async () => {
    const q = await page.evaluate(() => window.__tb.normalize({ questions: [{ id: 'c', type: 'mc', html: 'Find <span class="m">(fžg)(2)</span>.', choices: ['<span class="m">fžg</span>', 'b'], answer: 0 }] }).questions[0]);
    assert.equal(q.html, 'Find <span class="m">(f∘g)(2)</span>.'); assert.equal(q.choices[0], '<span class="m">f∘g</span>');
  });
});

describe('standards', () => {
  test('cluster comes from the standard', async () => {
    assert.equal(await fn(page, 'clusterOf', 'G.SRT.B.5'), 'G.SRT.B');
    assert.equal(await fn(page, 'clusterOf', 'G.CO.A.1, G.CO.A.2'), 'G.CO.A');
    assert.equal(await fn(page, 'clusterOf', 'NY:G.1'), '');
    assert.equal(await fn(page, 'clusterOf', ''), '');
  });
});

describe('course guessing from file names', () => {
  const cases = [
    ['GEO2024-2026EXAMs.bnk', 'Geometry'], ['Geometry Unit 3.docx', 'Geometry'],
    ['alg1 unit 3.docx', 'Algebra 1'], ['Algebra II.pdf', 'Algebra 2'], ['Alg 2 review.bnk', 'Algebra 2'],
    ['precalc.bnk', 'Pre-Calculus'], ['random.bnk', ''],
  ];
  for (const [name, course] of cases) test(name + ' → ' + (course || '(none)'), async () => {
    assert.equal(await fn(page, 'guessCourse', name), course);
  });
});

describe('cleaning question HTML', () => {
  test('removes scripts, event handlers and javascript links', async () => {
    const out = await fn(page, 'sanitize', '<p onclick="x()">Hi<script>alert(1)</script><a href="javascript:alert(1)">x</a></p>');
    assert.doesNotMatch(out, /script|onclick|javascript|alert/);
    assert.match(out, /Hi/);
  });
  test('an image with onerror never runs it', async () => {
    await page.evaluate(() => { window.__pwned = false; });
    await fn(page, 'sanitize', '<img src="x" onerror="window.__pwned=true">');
    await page.waitForTimeout(200);
    assert.equal(await page.evaluate(() => window.__pwned), false);
  });
  test('keeps math formatting, tables and embedded pictures', async () => {
    const out = await fn(page, 'sanitize', 'x<sup>2</sup> + y<sub>1</sub> <b>bold</b><table><tr><td>a</td></tr></table><img src="data:image/png;base64,AAAA">');
    assert.match(out, /<sup>2<\/sup>/); assert.match(out, /<sub>1<\/sub>/); assert.match(out, /<b>bold<\/b>/);
    assert.match(out, /<table class="q-tbl"><tr><td>a<\/td><\/tr><\/table>/);
    assert.match(out, /<img src="data:image\/png;base64,AAAA" class="q-img">/);
  });
  test('drops images from other places (only data: and https:)', async () => {
    assert.doesNotMatch(await fn(page, 'sanitize', '<img src="http://example.com/a.png">'), /img/);
    assert.match(await fn(page, 'sanitize', '<img src="https://example.com/a.png">'), /img/);
  });
  test('keeps allowed math classes only', async () => {
    const out = await fn(page, 'sanitize', '<span class="m-ov evil">AB</span>');
    assert.match(out, /class="m-ov"/); assert.doesNotMatch(out, /evil/);
  });
  test('plain text and text to HTML', async () => {
    assert.equal(await fn(page, 'plain', '<p>Hello <b>you</b></p><img src="x">'), 'Hello you [picture]');
    assert.equal(await fn(page, 'textToHtml', 'a<b\nc'), 'a&lt;b<br>c');
  });
});

describe('labels and credits', () => {
  test('points', async () => {
    assert.deepEqual(await page.evaluate(() => [1, 2, 0.5].map(window.__tb.fn.ptsLabel)), ['1 pt', '2 pts', '0.5 pts']);
  });
  test('credit wording for part directions', async () => {
    assert.equal(await fn(page, 'creditsText', [2, 2]), '2 credits');
    assert.equal(await fn(page, 'creditsText', [2, 4]), '2 or 4 credits');
    assert.equal(await fn(page, 'creditsText', [2, 4, 6]), '2, 4 or 6 credits');
  });
  test('roman numerals for parts', async () => {
    assert.deepEqual(await page.evaluate(() => ['Part III', 'Part IV', 'II'].map(window.__tb.fn.romanVal)), [3, 4, 2]);
  });
  test('answer choice labels follow the setting', async () => {
    const lab = async l => { await settings(page, { labels: l }); return page.evaluate(() => [0, 1, 2, 3].map(window.__tb.fn.letterOf)); };
    assert.deepEqual(await lab('num'), ['(1)', '(2)', '(3)', '(4)']);
    assert.deepEqual(await lab('upper'), ['A.', 'B.', 'C.', 'D.']);
    assert.deepEqual(await lab('lowerdot'), ['a.', 'b.', 'c.', 'd.']);
    assert.deepEqual(await lab('lower'), ['a)', 'b)', 'c)', 'd)']);
  });
  test('calculator and time accommodation', async () => {
    await settings(page, { calc: 'Desmos' });
    assert.equal(await fn(page, 'calcLabel'), 'Desmos');
    assert.equal(await fn(page, 'timeLabel'), '1.5x/2.0x/_____ mins. left', 'one fixed time line (2026-11-28)');
    await settings(page, { calc: 'other', calcOther: 'TI-30XS' });
    assert.equal(await fn(page, 'calcLabel'), 'TI-30XS');
    await settings(page, { calc: '' });
    assert.equal(await fn(page, 'calcLabel'), '');
  });
});

describe('pasted questions', () => {
  test('multiple choice with * answer, true/false and open response', async () => {
    const r = await fn(page, 'parseText', '1. Which?\nA. one\n*B. two\nC. three\n\n2. The sun is a star.\nAnswer: True\n\n3. Describe mitosis.', 'Bank', 'Topic');
    assert.equal(r.errors.length, 0);
    assert.equal(r.qs.length, 3);
    assert.deepEqual([r.qs[0].type, r.qs[0].answer, r.qs[0].choices], ['mc', 1, ['one', 'two', 'three']]);
    assert.deepEqual([r.qs[1].type, r.qs[1].answer], ['tf', 'T']);
    assert.equal(r.qs[2].type, 'es');
    assert.ok(r.qs.every(q => q.bank === 'Bank' && q.topic === 'Topic'));
  });
});

describe('random numbers', () => {
  test('the same seed always gives the same shuffle', async () => {
    const r = await page.evaluate(() => {
      const f = window.__tb.fn, a = [1, 2, 3, 4, 5, 6, 7, 8];
      return [f.shuffle(a, f.rng(42)), f.shuffle(a, f.rng(42)), f.shuffle(a, f.rng(7)), a];
    });
    assert.deepEqual(r[0], r[1]);
    assert.notDeepEqual(r[0], r[2]);
    assert.deepEqual([...r[0]].sort(), [1, 2, 3, 4, 5, 6, 7, 8]);
    assert.deepEqual(r[3], [1, 2, 3, 4, 5, 6, 7, 8], 'shuffle must not change the original list');
  });
});

describe('questions imported by older versions', () => {
  test('mixed-up ExamView fields are put back in place when the app opens', async () => {
    const q = await page.evaluate(() => {
      const T = window.__tb;
      const st = { questions: [
        { id: 'o1', type: 'mc', html: 'Q', choices: ['a', 'b'], answer: 0, bank: 'B', standard: 'A.APR.A.1',
          topic: '2pt multiple choice', subtopic: '012301ai; AI; Operations with Polynomials; subtraction; EXAM 0123AI', ref: '' },
        { id: 'o2', type: 'mc', html: 'Q', choices: ['a', 'b'], answer: 0, bank: 'B', topic: 'Defining Functions', subtopic: 'AII', ref: '081701aii' },
        { id: 'o3', type: 'mc', html: 'Q', choices: ['a', 'b'], answer: 0, bank: 'B', topic: 'Congruence', subtopic: 'SAS', ref: '061901geo' },
      ] };
      return T.normalize(st).questions.map(q => ({ ref: q.ref, topic: q.topic, subtopic: q.subtopic, month: q.month, year: Number(q.year), qnum: Number(q.qnum) }));
    });
    assert.deepEqual(q[0], { ref: '012301ai', topic: 'Operations with Polynomials', subtopic: 'subtraction', month: '01', year: 2023, qnum: 1 });
    assert.equal(q[1].subtopic, '', 'the course code is not a subtopic');
    assert.equal(q[2].subtopic, 'SAS', 'real short subtopics stay');
  });
});

describe('saved settings from older versions', () => {
  test('old "Geometry Test" title and default instructions are cleared', async () => {
    const s = await page.evaluate(() => window.__tb.normalize({ course: 'Geometry', settings: { title: 'Geometry Test', style: 'standard', instructions: 'Read each question carefully.' }, questions: [] }).settings);
    assert.equal(s.docType, 'test'); assert.equal(s.title, ''); assert.equal(s.style, 'classic'); assert.equal(s.instructions, '');
  });
  test('quarter, unit and quiz are read from an old title', async () => {
    const s = await page.evaluate(() => window.__tb.normalize({ course: 'Geometry', settings: { title: 'Quarter 1 – Unit 3 Quiz' }, questions: [] }).settings);
    assert.deepEqual([s.docType, s.quarter, s.unitNum], ['quiz', '1', '3']);
  });
  test('turning off the old lesson pictures switch turns off all three', async () => {
    const s = await page.evaluate(() => window.__tb.normalize({ course: 'Geometry', settings: { lessonIcons: false }, questions: [] }).settings);
    assert.deepEqual([s.toolCompass, s.toolRuler, s.toolTrace], [false, false, false]);
  });
  test('normalize fills in missing pieces and keeps questions', async () => {
    const st = await page.evaluate(() => window.__tb.normalize({ questions: [{ id: 'x', html: 'Q', type: 'mc', choices: ['a', 'b'], answer: 0 }] }));
    assert.equal(st.questions.length, 1);
    assert.ok(Array.isArray(st.courses) && st.courses.length >= 4);
    assert.ok(st.settings && typeof st.settings.roles === 'object');
  });
  test('old questions with one course get a courses list; shared questions add their courses', async () => {
    const st = await page.evaluate(() => window.__tb.normalize({ course: 'Geometry', questions: [
      { id: 'a', html: 'Q', type: 'tf', course: 'Geometry' },
      { id: 'b', html: 'Q', type: 'tf', courses: ['Algebra 1', 'Math Lab', 'Algebra 1'] }] }));
    assert.deepEqual(st.questions[0].courses, ['Geometry']);
    assert.deepEqual(st.questions[1].courses, ['Algebra 1', 'Math Lab'], 'duplicates dropped');
    assert.equal(st.questions[1].course, 'Algebra 1', 'course mirrors the first one for older copies of the app');
    assert.ok(st.courses.includes('Math Lab'));
  });
});

// three colored squares stand in for the three label fonts, in the same layout picture-merge.py writes
const SVG3 = "<svg xmlns='http://www.w3.org/2000/svg' width='72pt' height='36pt' viewBox='0 0 72 36'><style>.v{display:none}#arial{display:inline}#schoolbook:target,#times:target{display:inline}#schoolbook:target~#arial,#times:target~#arial{display:none}</style>" +
  "<g class='v' id='schoolbook'><rect width='72' height='36' fill='#0f0'/></g><g class='v' id='times'><rect width='72' height='36' fill='#00f'/></g><g class='v' id='arial'><rect width='72' height='36' fill='#f00'/></g></svg>";
describe('drawn pictures (SVG)', () => {
  const src = 'data:image/svg+xml;base64,' + Buffer.from(SVG3).toString('base64');
  test('size is read from the picture: 72 pt wide = 1 inch', async () => {
    assert.deepEqual(await fn(page, 'svgSize', src), [96, 48]);
    assert.deepEqual(await fn(page, 'svgSize', 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(SVG3)), [96, 48]);
    assert.ok(Math.abs(await fn(page, 'htmlInches', '<img src="' + src + '">') - 0.5) < 0.01, 'height 1/2 inch at its own size');
  });
  test('the label font setting picks the font on paper; the stored question keeps the plain address', async () => {
    const color = (s) => page.evaluate((s) => new Promise((res) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 96; c.height = 48; const x = c.getContext('2d'); x.drawImage(i, 0, 0); res([...x.getImageData(48, 24, 1, 1).data].slice(0, 3).join()); }; i.src = s; }), s);
    const html = '<img class="q-img" src="' + src + '"> and <img src="https://x.org/a.svg"> <img src="data:image/png;base64,AAAA">';
    const out = {};
    for (const f of ['Arial', 'Century Schoolbook', 'Times']) {
      await settings(page, { picFont: f });
      const h = await fn(page, 'picFont', html);
      out[f] = await color(/src="([^"]*)"/.exec(h)[1]);
      if (f === 'Times') { assert.match(h, /a\.svg#times"/); assert.match(h, /base64,AAAA"/, 'other pictures unchanged'); }
    }
    assert.deepEqual(out, { 'Arial': '255,0,0', 'Century Schoolbook': '0,255,0', 'Times': '0,0,255' });
    await settings(page, { picFont: '' });
    assert.equal(await fn(page, 'picFont', html), html, 'nothing picked = Arial = plain address');
  });
});

test('courses are kept in alphabetical order (every course menu lists them that way)', async () => {
  const c = await page.evaluate(() => window.__tb.normalize({ course: 'Geometry', courses: ['Geometry', 'Algebra 2', 'AP Calculus AB', 'Algebra 1', 'College Statistics', 'Precalculus 11'], questions: [] }).courses);
  assert.deepEqual(c, ['Algebra 1', 'Algebra 2', 'AP Calculus AB', 'College Statistics', 'Geometry', 'Precalculus 11']);
});

test('no page errors', () => assert.deepEqual(errors, []));
