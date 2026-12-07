// Bank tools: old NY codes, needs-attention checks, Change these…, Check & clean up, her own fields,
// bank files (save / open).
const { test, describe, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { launch, openApp, addQuestions, fn, gotoTab, OUT, privateFixtures } = require('./helpers.cjs');

let browser, page, errors;
before(async () => { browser = await launch(); ({ page, errors } = await openApp(browser)); });
after(async () => { await browser.close(); });

const reset = () => page.evaluate(() => { const T = window.__tb; T.state = T.normalize({ courses: ['Algebra 1'], course: 'Algebra 1' }); const u = T.ui(); Object.keys(u).forEach(k => { if (/^x:/.test(k)) delete u[k]; }); Object.assign(u, { q: '', bank: '', topic: '', type: '', std: '', unit: '', section: '', source: '', year: '', month: '', cluster: '', sub: '', need: '', moreF: false, tab: 'bank', bkOpen: '__all', bkCrs: '' }); T.render(); });
const add = async (specs) => { const ids = await addQuestions(page, specs); await page.evaluate(() => window.__tb.render()); return ids; };
const qs = () => page.evaluate(() => window.__tb.state.questions);

describe('old NY codes in the standard', () => {
  test('mixed standards are split; NY-only standards are left alone', async () => {
    const r = await page.evaluate(() => {
      const f = window.__tb.fn;
      const a = { standard: 'A.REI.A.1, NY: A.N.1', cluster: '' }, b = { standard: 'NY: A.A.7' }, c = { standard: 'F.IF.A.2, NY: A.G.3, NY: A.G.4', nyStd: 'A.G.3' };
      return [f.splitNY(a), a, f.splitNY(b), b, f.splitNY(c), c];
    });
    assert.equal(r[0], true); assert.equal(r[1].standard, 'A.REI.A.1'); assert.equal(r[1].nyStd, 'A.N.1'); assert.equal(r[1].cluster, 'A.REI.A');
    assert.equal(r[2], false); assert.equal(r[3].standard, 'NY: A.A.7');
    assert.equal(r[5].standard, 'F.IF.A.2'); assert.equal(r[5].nyStd, 'A.G.3, A.G.4');
  });
});

describe('needs attention', () => {
  test('checks', async () => {
    await reset();
    const ids = await add([{ answer: -1 }, { standard: '' }, { unit: '', section: '' }, { standard: 'G.CO.A.1', cluster: '' }, { standard: 'A.SSE.A.2, NY: A.A.2' }, { type: 'tf', answer: '' }, { type: 'es', answer: '' }]);
    const r = await page.evaluate((ids) => { const T = window.__tb, by = {}; T.state.questions.forEach(q => { by[q.id] = q; }); return ids.map(id => ['noans', 'nostd', 'nounit', 'nosec', 'nocl', 'mixed'].filter(k => T.fn.needs(by[id], k))); }, ids);
    assert.deepEqual(r[0], ['noans', 'nostd']);
    assert.ok(r[1].includes('nostd'));
    assert.deepEqual(r[2].filter(k => k === 'nounit' || k === 'nosec'), ['nounit', 'nosec']);
    assert.ok(r[3].includes('nocl'));
    assert.ok(r[4].includes('mixed'));
    assert.ok(r[5].includes('noans'), 'true/false with no answer');
    assert.ok(!r[6].includes('noans'), 'open response needs no answer');
  });
  test('filter shows only those questions', async () => {
    await reset();
    await add([{ html: 'Has answer', standard: 'A.1' }, { html: 'Missing answer', answer: -1, standard: 'A.1' }]);
    await page.evaluate(() => { const u = window.__tb.ui(); u.moreF = true; window.__tb.render(); });
    await page.selectOption('#fneed', 'noans');
    const shown = await page.$$eval('#qlist .qcard', els => els.map(e => e.textContent));
    assert.equal(shown.length, 1); assert.match(shown[0], /Missing answer/);
    assert.match(await page.textContent('#chips'), /Needs attention: No correct answer/);
  });
  test('only on Question bank: 1 Pick questions has no Needs attention filter and ignores it', async () => {
    await gotoTab(page, 'pick');
    await page.evaluate(() => { window.__tb.ui().moreF = true; window.__tb.render(); });
    assert.equal(await page.$$eval('#fneed', e => e.length), 0);
    assert.equal(await page.$$eval('#qlist .qrow', e => e.length), 2, 'the need filter set on Question bank is ignored here');
    assert.doesNotMatch(await page.textContent('#chips'), /Needs attention/);
    await gotoTab(page, 'bank');
    await page.evaluate(() => { window.__tb.ui().need = ''; window.__tb.render(); });
  });
  test('filters in her order: search, unit, section, topic, subtopic; more: type, points, month, year, cluster, standard, bank', async () => {
    await reset();
    await add([{ html: 'A', unit: '1', section: '2', topic: 'T', subtopic: 'S', standard: 'A.1', cluster: 'A', year: '2024', month: '06', bank: 'X' }, { html: 'B', unit: '2', section: '1', topic: 'U', subtopic: 'R', standard: 'A.2', cluster: 'B', year: '2025', month: '01', bank: 'Y' }]);
    await gotoTab(page, 'pick');
    await page.evaluate(() => { window.__tb.ui().moreF = true; window.__tb.render(); });
    const ids = sel => page.$$eval(sel + ' > select, ' + sel + ' > input', e => e.map(x => x.id));
    assert.deepEqual(await ids('#main .toolbar:not(.morebar)'), ['fq', 'fu', 'fsec', 'ft', 'fsub']);
    assert.deepEqual((await ids('#moreBar')).filter(i => i && i !== 'addF'), ['fy', 'fpts', 'fmo', 'fyr', 'fcl', 'fs', 'fb', 'fsrc'], 'Source last');
    await page.selectOption('#fs', 'A.2');
    assert.equal(await page.$$eval('#qlist .qrow', e => e.length), 1);
    await page.click('#clearF');
    await gotoTab(page, 'bank');
  });
});

describe('Change these…', () => {
  test('sets a detail on every shown question, with undo', async () => {
    await reset();
    await add([{ topic: 'Old' }, { topic: 'Old' }, { topic: 'Other', unit: '2' }]);
    await page.selectOption('#fu', '1');
    await page.click('#setUnit');
    await page.selectOption('#bkF', 'topic');
    await page.fill('#bkV', 'Linear equations');
    await page.click('#bkGo');
    let list = await qs();
    assert.deepEqual(list.map(q => q.topic), ['Linear equations', 'Linear equations', 'Other']);
    await page.click('#toast button');
    list = await qs();
    assert.deepEqual(list.map(q => q.topic), ['Old', 'Old', 'Other']);
  });
  test('add, find and replace, clear; only the ticked ones', async () => {
    await reset();
    const ids = await add([{ standard: 'A.REI.B.4' }, { standard: 'A.REI.B.4', notes: 'calc ok' }, { standard: 'F.IF.A.2' }]);
    await page.click('#setUnit');
    await page.selectOption('#bkF', 'standard'); await page.selectOption('#bkA', 'add'); await page.fill('#bkV', 'A.SSE.A.1');
    await page.click('#bkGo');
    assert.deepEqual((await qs()).map(q => q.standard), ['A.REI.B.4, A.SSE.A.1', 'A.REI.B.4, A.SSE.A.1', 'F.IF.A.2, A.SSE.A.1']);
    await page.click('#setUnit');
    await page.selectOption('#bkF', 'standard'); await page.selectOption('#bkA', 'replace'); await page.fill('#bkFind', ', A.SSE.A.1'); await page.fill('#bkV', '');
    await page.click('#bkGo');
    assert.deepEqual((await qs()).map(q => q.standard), ['A.REI.B.4', 'A.REI.B.4', 'F.IF.A.2']);
    await page.evaluate((id) => { window.__tb.state.selected = [id]; window.__tb.render(); }, ids[1]);
    await page.click('#setUnit');
    await page.selectOption('#bkF', 'notes'); await page.selectOption('#bkA', 'clear');
    await page.selectOption('#bkW', 'ticked');
    await page.click('#bkGo');
    assert.deepEqual((await qs()).map(q => q.notes), ['', '', '']);
  });
  test('changing the standard updates a cluster that came from it', async () => {
    await reset();
    await add([{ standard: 'A.REI.B.4', cluster: 'A.REI.B' }, { standard: 'A.REI.B.4', cluster: 'Custom' }]);
    await page.click('#setUnit');
    await page.selectOption('#bkF', 'standard'); await page.fill('#bkV', 'F.IF.A.2'); await page.click('#bkGo');
    assert.deepEqual((await qs()).map(q => q.cluster), ['F.IF.A', 'Custom']);
  });
});

describe('Check & clean up', () => {
  test('moves NY codes, fills clusters, copies units, shows missing answers', async () => {
    await reset();
    await add([
      { html: 'A', standard: 'A.REI.A.1, NY: A.N.1', cluster: '' },
      { html: 'B', standard: 'A.REI.B.4', unit: '3', section: '3.2' },
      { html: 'C', standard: 'A.REI.B.4', unit: '', section: '' },
      { html: 'D', standard: 'G.CO.A.1', cluster: '', answer: -1 },
    ]);
    await page.click('#cleanBtn');
    await page.waitForSelector('.dialog.cleanup');
    const text = await page.textContent('.dialog.cleanup');
    assert.match(text, /1 question has an old NY code/); assert.match(text, /no correct answer/);
    await page.click('[data-fix="mixed"]');
    let list = await qs();
    assert.equal(list[0].standard, 'A.REI.A.1'); assert.equal(list[0].nyStd, 'A.N.1');
    await page.click('[data-fix="units"]');
    list = await qs();
    assert.equal(list[2].unit, '3'); assert.equal(list[2].section, '3.2');
    await page.click('[data-fix="nocl"]');
    list = await qs();
    assert.equal(list[3].cluster, 'G.CO.A');
    await page.click('#toast button'); // undo the last fix
    assert.equal((await qs())[3].cluster, '');
    await page.click('[data-show="noans"]');
    assert.equal(await page.$('.dialog.cleanup'), null);
    const shown = await page.$$eval('#qlist .qcard', els => els.length);
    assert.equal(shown, 1);
  });
  test('says when everything looks good', async () => {
    await reset();
    await add([{ standard: 'A.REI.B.4', cluster: 'A.REI.B' }]);
    await page.click('#cleanBtn');
    assert.match(await page.textContent('.dialog.cleanup'), /Everything looks good/);
    await page.keyboard.press('Escape');
    assert.equal(await page.$('.dialog.cleanup'), null);
  });
});

describe('her own fields', () => {
  test('add on Import & backup, fill in the editor, filter, delete with undo', async () => {
    await reset();
    await add([{ html: 'First' }, { html: 'Second' }]);
    await gotoTab(page, 'bank', 'fields');
    await page.fill('#newField', 'DOK'); await page.click('#addField');
    const f = await page.evaluate(() => window.__tb.state.fields);
    assert.equal(f.length, 1); assert.equal(f[0].label, 'DOK');
    await gotoTab(page, 'bank');
    await page.click('[data-edit]');
    await page.fill('[data-xf="' + f[0].id + '"]', '2');
    await page.fill('#e-ny', 'A.A.7');
    await page.click('#e-save');
    let list = await qs();
    assert.deepEqual(list[0].extra, { [f[0].id]: '2' }); assert.equal(list[0].nyStd, 'A.A.7');
    assert.equal(list[1].extra, undefined);
    assert.match(await page.textContent('#qlist'), /DOK: 2/);
    // filter
    await page.evaluate(() => { window.__tb.ui().moreF = true; window.__tb.render(); });
    await page.selectOption('[data-xff="' + f[0].id + '"]', '2');
    assert.equal(await page.$$eval('#qlist .qcard', e => e.length), 1);
    await page.click('#clearF');
    // bulk set
    await page.click('#setUnit'); await page.selectOption('#bkF', 'x:' + f[0].id); await page.fill('#bkV', '3'); await page.click('#bkGo');
    list = await qs();
    assert.deepEqual(list.map(q => q.extra[f[0].id]), ['3', '3']);
    // delete the field
    await gotoTab(page, 'bank', 'fields');
    await page.click('[data-fdel]'); await page.click('[data-fdel]');
    assert.equal((await page.evaluate(() => window.__tb.state.fields)).length, 0);
    assert.ok((await qs()).every(q => !q.extra));
    await page.click('#toast button');
    assert.equal((await page.evaluate(() => window.__tb.state.fields)).length, 1);
    assert.deepEqual((await qs()).map(q => q.extra[f[0].id]), ['3', '3']);
  });
  test('a hidden field keeps its values but shows nowhere; a bank file can hide it', async () => {
    await reset();
    await add([{ html: 'One' }]);
    await page.evaluate(() => { const T = window.__tb; T.state.fields = [{ id: 'fj', label: 'JMAP topic' }]; T.state.questions[0].extra = { fj: 'Similarity' }; T.render(); });
    await gotoTab(page, 'bank', 'fields');
    await page.click('[data-fhide]');
    assert.equal((await page.evaluate(() => window.__tb.state.fields))[0].hidden, true);
    assert.match(await page.textContent('#fieldsCard'), /hidden/);
    await gotoTab(page, 'bank');
    await page.evaluate(() => { window.__tb.ui().moreF = true; window.__tb.render(); });
    assert.equal(await page.$$eval('[data-xff]', e => e.length), 0, 'no filter');
    assert.doesNotMatch(await page.textContent('#qlist'), /JMAP|Similarity/, 'not on the card');
    await page.click('[data-edit]');
    assert.equal(await page.$$eval('[data-xf]', e => e.length), 0, 'not in the editor');
    await page.fill('#e-ny', 'A.A.7'); await page.click('#e-save');
    assert.deepEqual((await qs())[0].extra, { fj: 'Similarity' }, 'saving keeps its value');
    const s = await page.evaluate(() => window.__tb.normalize(JSON.parse(JSON.stringify(window.__tb.state))));
    assert.equal(s.fields[0].hidden, true, 'kept by normalize (sync, backups)');
    // a bank file that marks the field hidden hides the one she already has
    await page.evaluate(() => { const T = window.__tb; T.state.fields[0].hidden = undefined; });
    const r = await page.evaluate(() => window.__tb.fn.importBankData([{ name: 'b.json', data: { app: 'test-builder', kind: 'bank', version: 1, bank: 'B', courses: ['Algebra 1'], fields: [{ id: 'x1', label: 'JMAP topic', hidden: true }], questions: [{ id: 'nb1', type: 'tf', html: 'New', answer: 'T', courses: ['Algebra 1'], bank: 'B', extra: { x1: 'Lines' } }] } }]));
    assert.equal(r.added, 1);
    assert.equal((await page.evaluate(() => window.__tb.state.fields))[0].hidden, true);
  });
  test('a field can be added from the editor', async () => {
    await reset();
    await add([{ html: 'Only' }]);
    await gotoTab(page, 'bank');
    await page.click('[data-edit]');
    await page.click('#e-addf'); await page.fill('#e-newf', 'Difficulty'); await page.press('#e-newf', 'Enter');
    const id = await page.evaluate(() => window.__tb.state.fields[0].id);
    await page.fill('[data-xf="' + id + '"]', 'hard'); await page.click('#e-save');
    assert.equal((await qs())[0].extra[id], 'hard');
  });
  test('old saved data keeps loading', async () => {
    const s = await page.evaluate(() => window.__tb.normalize({ questions: [{ id: 'a', type: 'tf', html: 'Q', answer: 'T', extra: [] }, { id: 'b', type: 'tf', html: 'Q', answer: 'T', extra: { f1: 'x' } }], fields: [{ id: 'f1', label: 'DOK' }, { id: 'f1', label: 'dup' }, null] }));
    assert.equal(s.questions[0].extra, undefined); assert.deepEqual(s.questions[1].extra, { f1: 'x' });
    assert.deepEqual(s.fields, [{ id: 'f1', label: 'DOK' }]);
    assert.equal(s.questions[0].nyStd, '');
  });
});

describe('bank files', () => {
  test('save and open again: adds new questions, updates changed ones, maps fields by name', async () => {
    await reset();
    await page.evaluate(() => { window.__tb.fn.addField('DOK'); });
    const fid = await page.evaluate(() => window.__tb.state.fields[0].id);
    await add([{ bank: 'Unit 3 bank', html: 'One', extra: { [fid]: '1' } }, { bank: 'Unit 3 bank', html: 'Two' }, { bank: 'Other', html: 'Three' }]);
    const data = await fn(page, 'bankFileData', 'Unit 3 bank');
    assert.equal(data.kind, 'bank'); assert.equal(data.questions.length, 2); assert.deepEqual(data.fields.map(f => f.label), ['DOK']);
    assert.equal(await fn(page, 'bankFileName', 'Unit 3: a/b?'), 'Unit 3- a-b-_Bank.json');
    // "save" with downloads (no folder picker in the test browser)
    await gotoTab(page, 'bank', 'list');
    await page.evaluate(() => { window.showDirectoryPicker = undefined; });
    await page.$$eval('[data-bf]', els => els.forEach(e => { e.checked = e.value === 'Unit 3 bank'; }));
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#bfSave')]);
    const file = path.join(OUT, 'Unit 3 bank_Bank.json'); // the bank is named after the file
    await dl.saveAs(file);
    assert.equal(dl.suggestedFilename(), 'Unit 3 bank_Bank.json');
    // a teacher with a different field id for DOK, and one of the questions edited in the file
    const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
    saved.fields = [{ id: 'other', label: 'dok' }];
    saved.questions.forEach(q => { if (q.extra) { q.extra = { other: q.extra[fid] }; } });
    saved.questions[1].html = 'Two (fixed)';
    saved.questions.push(Object.assign({}, saved.questions[0], { id: 'brandnew', html: 'Four <img src=x onerror=alert(1)>' }));
    fs.writeFileSync(file, JSON.stringify(saved));
    await page.setInputFiles('#bfIn', file);
    await page.waitForFunction(() => /Added/.test(document.querySelector('#bfRes')?.textContent || '')); // not the "Saved…" message from before
    assert.match(await page.textContent('#bfRes'), /Added 1 question, updated 1 question, 1 question already up to date/);
    const list = await qs();
    assert.equal(list.length, 4);
    assert.equal(list.find(q => q.html.startsWith('Two')).html, 'Two (fixed)');
    const nq = list.find(q => q.id === 'brandnew');
    assert.deepEqual(nq.extra, { [fid]: '1' }, 'field matched by name');
    assert.ok(!/onerror/.test(nq.html), 'shared files are cleaned like any import');
    assert.equal((await page.evaluate(() => window.__tb.state.fields)).length, 1);
    await page.click('#toast button');
    assert.equal((await qs()).length, 3);
  });
  test('saved bank files carry their pictures, so they work on another site (2026-11-30)', async () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"/>';
    const url = 'http://127.0.0.1:8080/storage/v1/object/public/images/da206726-61cb-4592-9ef5-08460c0929e3/abc123def456.svg';
    await page.route(url, r => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: svg }));
    const gone = url.replace('abc123', 'fff000');
    await page.route(gone, r => r.fulfill({ status: 404, body: '' }));
    const text = JSON.stringify({ questions: [{ html: '<img src="' + url + '"> <img src="' + url + '"> <img src="' + gone + '">' }] });
    const out = JSON.parse(await page.evaluate(t => window.__tb.fn.embedPics(t), text)).questions[0].html;
    assert.equal((out.match(/src="data:image\/svg\+xml;base64,/g) || []).length, 2, 'both copies embedded');
    assert.ok(out.includes(gone), 'a picture that cannot be read keeps its address');
    await page.unroute(url); await page.unroute(gone);
  });
  test('a bank file updates questions you have from the same bank and exam (same reference), keeping their id and your details', async () => {
    await reset();
    const r = await page.evaluate(() => {
      const T = window.__tb, c = T.state.course;
      T.state.questions.push(T.normalize({ questions: [{ id: 'mine1', type: 'mc', html: 'Old', choices: ['a', 'b'], answer: 0, bank: 'GEO', ref: '062502geo', unit: '6', topic: 'Using Trigonometry to Find a Side', courses: [c] }] }).questions[0]);
      const res = T.fn.importBankData([{ name: 'geo.json', data: { app: 'test-builder', kind: 'bank', version: 1, bank: 'GEO', questions: [
        { id: 'fromfolder', type: 'mc', html: 'New <img class="q-img" src="data:image/png;base64,iVBORw0KGgo=">', choices: ['a', 'b', 'c'], answer: 2, bank: 'GEO', ref: '062502geo', unit: '', topic: 'Trigonometry', subtopic: 'find a side using a trig ratio', courses: [c] },
        { id: 'other', type: 'es', html: 'Another', bank: 'GEO', ref: '062503geo', courses: [c] }] } }]);
      const q = T.state.questions.find(x => x.ref === '062502geo');
      return { added: res.added, updated: res.updated, id: q.id, html: q.html.slice(0, 3), unit: q.unit, topic: q.topic, sub: q.subtopic, answer: q.answer, n: T.state.questions.filter(x => x.ref === '062502geo').length };
    });
    assert.deepEqual(r, { added: 1, updated: 1, id: 'mine1', html: 'New', unit: '6', topic: 'Trigonometry', sub: 'find a side using a trig ratio', answer: 2, n: 1 }, 'her unit stays; the file\'s new topic replaces the old one');
  });
  test('a combined bank file (new bank name) moves the questions you have into it: by reference, or by exact text without one', async () => {
    await reset();
    const r = await page.evaluate(() => {
      const T = window.__tb, c = T.state.course, Q = (id, bank, ref, html, extra) => Object.assign({ id, type: 'mc', html, choices: ['a', 'b'], answer: 0, bank, ref, courses: [c] }, extra || {});
      T.state.questions.push(...T.normalize({ questions: [Q('a1', 'AI 2013', '061501ai', 'One', { unit: '3' }), Q('a2', 'AI 2016', '061601ai', 'Two'), Q('a3', 'AI 2013', '', 'What is x?'),
        Q('d1', 'AI 2013', '081599ai', 'Dup'), Q('d2', 'My copy', '081599ai', 'Dup')] }).questions); // the same reference twice: never guessed
      const res = T.fn.importBankData([{ name: 'AI all_Bank.json', data: { app: 'test-builder', kind: 'bank', version: 1, bank: 'AI all', questions: [
        Q('f1', 'AI all', '061501ai', 'One', { topic: 'Lines' }), Q('f2', 'AI all', '061601ai', 'Two'), Q('f3', 'AI all', '', 'What is <i>x</i>?'), Q('f4', 'AI all', '081599ai', 'Dup')] } }]);
      const by = {}; T.state.questions.forEach(q => (by[q.bank] = by[q.bank] || []).push(q.id));
      return { added: res.added, updated: res.updated, by, a1: (({ unit, topic }) => ({ unit, topic }))(T.state.questions.find(q => q.id === 'a1')) };
    });
    assert.deepEqual(r, { added: 1, updated: 3, by: { 'AI all': ['a1', 'a2', 'a3', 'f4'], 'AI 2013': ['d1'], 'My copy': ['d2'] }, a1: { unit: '3', topic: 'Lines' } });
  });
  test('an exact bank file decides its courses, unit and section: moves a question out of a course, clears a blank unit (2026-11-28)', async () => {
    await reset();
    const r = await page.evaluate(() => {
      const T = window.__tb, Q = (id, ref, extra) => Object.assign({ id, type: 'mc', html: 'Q ' + id, choices: ['a', 'b'], answer: 0, bank: 'Old', ref }, extra);
      if (T.state.courses.indexOf('Algebra 2') < 0) T.state.courses.push('Algebra 2');
      T.state.questions.push(...T.normalize({ questions: [Q('e1', '0101a2', { unit: '3', section: '4', courses: ['Algebra 2', 'Precalculus 11'] }), Q('site2', '0102a2', { unit: '9', section: '4', courses: ['Algebra 1'] })], courses: T.state.courses.slice() }).questions);
      const res = T.fn.importBankData([{ name: 'Old_Bank.json', data: { app: 'test-builder', kind: 'bank', version: 1, exact: ['Algebra 1', 'Algebra 2', 'Old Regents topics'], courses: ['Algebra 1', 'Old Regents topics'], questions: [
        Q('e1', '0101a2', { unit: '9', section: '4', courses: ['Algebra 1'] }), Q('file2', '0102a2', { courses: ['Old Regents topics'] })] } }]);
      const g = id => (({ courses, unit, section }) => ({ courses, unit: unit || '', section: section || '' }))(T.state.questions.find(q => q.id === id));
      return { updated: res.updated, e1: g('e1'), site2: g('site2'), has: T.state.courses.includes('Old Regents topics') };
    });
    assert.deepEqual(r, { updated: 2, e1: { courses: ['Precalculus 11', 'Algebra 1'], unit: '9', section: '4' },
      site2: { courses: ['Old Regents topics'], unit: '', section: '' }, has: true }, 'a course the file doesn\'t decide (Precalculus 11) stays; her unit is not kept');
  });
  test('a question can have its own unit and section in one course (places), used by filters, Topics and Change these… (2026-11-28)', async () => {
    await reset();
    const r = await page.evaluate(() => {
      const T = window.__tb, f = T.fn, A = T.state.course, B = 'Geometry/Algebra 2 Advanced';
      if (!T.state.courses.includes(B)) T.state.courses.push(B);
      const q = T.normalize({ questions: [{ id: 'pl1', type: 'tf', html: 'Copy a segment', answer: 'T', unit: '2', section: '1', courses: [A, B], places: { [B]: { unit: '5', section: '3' }, bad: 'x' } }] }).questions[0];
      T.state.questions.push(q);
      const inA = [f.pl(q).unit, f.unitsOf(q).join(), f.getF(q, 'section')];
      T.state.course = B;
      const inB = [f.pl(q).unit, f.unitsOf(q).join(), f.getF(q, 'section'), f.pl(q, A).unit];
      f.setF(q, 'section', '4'); const afterB = [q.section, q.places[B].section, Object.keys(q.places).join()];
      T.state.course = A;
      const topics = [A, B].map(c => f.topicRows(c).find(u => u.unit === (c === A ? '2' : '5')).rows.map(x => x.sec).join());
      return { inA, inB, afterB, topics };
    });
    assert.deepEqual(r, { inA: ['2', '2', '1'], inB: ['5', '5', '3', '2'], afterB: ['1', '4', 'Geometry/Algebra 2 Advanced'], topics: ['1', '4'] });
  });
  test('a course\'s place can carry its own topic and subtopic: filters, cards, By topic, Change these… (2026-12-06)', async () => {
    await reset();
    const r = await page.evaluate(() => {
      const T = window.__tb, f = T.fn, A = T.state.course, B = 'AP Statistics';
      if (!T.state.courses.includes(B)) T.state.courses.push(B);
      const q = T.normalize({ questions: [{ id: 'pt1', type: 'tf', html: 'Sample', answer: 'T', unit: '1', section: '2', topic: 'Collecting Data', subtopic: 'Sampling Methods', courses: [A, B],
        places: { [B]: { unit: '1', section: '12', topic: 'Potential Problems with Sampling', subtopic: 'bias in sampling' } } }] }).questions[0];
      const old = T.normalize({ questions: [{ id: 'pt2', type: 'tf', html: 'Old', answer: 'T', topic: 'T1', subtopic: 'S1', courses: [A, B], places: { [B]: { unit: '5', section: '3' } } }] }).questions[0];
      T.state.questions.push(q, old);
      const inA = [f.pl(q).topic, f.pl(q).subtopic, f.getF(q, 'subtopic')];
      T.state.course = B;
      const inB = [f.pl(q).topic, f.pl(q).subtopic, f.pl(old).topic, f.pl(old).subtopic];
      const rows = f.topicRows(B).find(u => u.unit === '1').rows.map(x => x.sub).join();
      f.setF(q, 'subtopic', 'sampling bias'); f.setF(old, 'subtopic', 'S2');
      const after = [q.subtopic, q.places[B].subtopic, old.subtopic, 'topic' in old.places[B]];
      T.state.course = A;
      return { inA, inB, rows, after, aRows: f.topicRows(A).find(u => u.unit === '1').rows.map(x => x.sub).join() };
    });
    assert.deepEqual(r, { inA: ['Collecting Data', 'Sampling Methods', 'Sampling Methods'], inB: ['Potential Problems with Sampling', 'bias in sampling', 'T1', 'S1'],
      rows: 'bias in sampling', after: ['Sampling Methods', 'sampling bias', 'S2', false], aRows: 'Sampling Methods' }, 'a place without a topic keeps using the question\'s own');
  });
  test('the bank is named after its file: Algebra1_CC_2013-2024_Bank.json is the bank Algebra1_CC_2013-2024 (2026-11-28)', async () => {
    const r = await page.evaluate(() => { const T = window.__tb, f = T.fn;
      const names = ['Algebra1_CC_2013-2024_Bank.json', 'GEO2024-2026EXAMs bank file.json', 'Geometry_NG_eMath_Bank (1).json', 'QuestionBank.json'].map(f.fileBank);
      const res = f.importBankData([{ name: 'Algebra2_NG_2025-2027_Bank.json', data: { app: 'test-builder', kind: 'bank', version: 1, bank: 'ALGEBRA II 2025-2027 REGENTS EXAMS', courses: [T.state.course], questions: [{ id: 'fbn1', type: 'tf', html: 'Named', answer: 'T', courses: [T.state.course], bank: 'ALGEBRA II 2025-2027 REGENTS EXAMS' }] } }]);
      return { names, banks: res.banks, bank: T.state.questions.find(q => q.id === 'fbn1').bank, save: f.bankFileName('Algebra2_NG_2025-2027') }; });
    assert.deepEqual(r.names, ['Algebra1_CC_2013-2024', 'GEO2024-2026EXAMs', 'Geometry_NG_eMath', 'QuestionBank']);
    assert.deepEqual(r.banks, ['Algebra2_NG_2025-2027']); assert.equal(r.bank, 'Algebra2_NG_2025-2027');
    assert.equal(r.save, 'Algebra2_NG_2025-2027_Bank.json', 'saving makes the same file name again');
    assert.equal(await page.evaluate(() => window.__tb.fn.fileBank(window.__tb.fn.bankFileName('Unit 3 bank'))), 'Unit 3 bank', 'a bank name ending in "bank" survives save and open');
  });
  test('a bank file naming a course you don’t have says so (2026-12-02: Korpi files said "AP Calculus")', async () => {
    await reset();
    const r = await page.evaluate(() => { const f = window.__tb.fn;
      const res = f.importBankData([{ name: 'Calc_Bank.json', data: { app: 'test-builder', kind: 'bank', version: 1, bank: 'Calc', courses: ['AP Calculus'], questions: [{ id: 'nc1', type: 'tf', html: 'Limit', answer: 'T', courses: ['AP Calculus'] }, { id: 'nc2', type: 'tf', html: 'Here', answer: 'T', courses: ['Algebra 1', 'AP Calculus'] }] } }]);
      return { noCrs: res.noCrs, into: res.into, msg: f.bankImportMsg(res) }; });
    assert.deepEqual([r.noCrs, r.into], [['AP Calculus'], 1]);
    assert.match(r.msg, /A course you don’t have:<\/b> “AP Calculus”\. 1 question went into Algebra 1 instead/);
  });
  test('a bank file replaces the ExamView copies of its questions in the banks it lists; documents follow (her rule 2026-12-06)', async () => {
    await reset();
    const r = await page.evaluate(() => { const T = window.__tb, f = T.fn, c = T.state.course, G = 'Geometry'; T.state.courses = [c, G];
      const old = [
        { id: 'ev1', type: 'mc', bank: 'GEOMETRY 2008-2010 REGENTS EXAMS', ref: 'fall0809ge', html: 'Triangle ABC has vertices A(2, 3), B(4, 7) and C(8, 1). Which point is the centroid of the triangle?', choices: ['a', 'b', 'c', 'd'], answer: 1, notes: 'my note', courses: [G] },
        { id: 'ev2', type: 'mc', bank: 'GEOMETRY 2008-2010 REGENTS EXAMS', ref: 'fall0809ge', html: 'Triangle ABC has vertices A(2,3), B(4,7), C(8,1). Which point is the centroid of this triangle?', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [G] },
        { id: 'ev3', type: 'es', bank: 'SPA4 Ch 3 Test Bank', html: 'How important is the quarterback skill?', answer: '', courses: [G] },
        { id: 'ev4', type: 'mc', bank: 'Algebra1_CC_Regents_2013-2024', ref: '081806ai', html: 'If the function f(x)=x squared has the domain shown, what is its range?', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [c] },
        { id: 'ev5', type: 'tf', bank: 'GEOMETRY 2008-2010 REGENTS EXAMS (2)', ref: '061099ge', html: 'Only in the old bank', answer: 'T', courses: [G] },
        { id: 'cp1', type: 'mc', bank: 'Geometry (copy)', ref: 'fall0809ge', html: 'Triangle ABC has vertices A(2, 3), B(4, 7) and C(8, 1). Which point is the centroid of the triangle?', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [G] }];
      T.state.questions = T.normalize({ questions: old, courses: [c, G], course: c }).questions;
      T.state.selected = ['ev1', 'ev4']; T.state.settings.picSizes = { ev1: 'S' };
      T.state.savedTests = [{ id: 'd1', name: 'Doc', course: c, settings: { picSizes: { ev2: 'M' } }, selected: ['ev2'], questions: [] }];
      const res = f.importBankData([{ name: 'Geometry_PreCC_Bank.json', data: { app: 'test-builder', kind: 'bank', version: 1, courses: [G], replaces: ['GEOMETRY 2008-2010 REGENTS EXAMS', 'SPA4 Ch 3 Test Bank'], questions: [
        { id: 'bf1', type: 'mc', ref: 'fall0809ge', html: 'Triangle <i>ABC</i> has vertices <i>A</i>(2, 3), <i>B</i>(4, 7) and <i>C</i>(8, 1). Which point is the centroid of the triangle?', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [G] },
        { id: 'bf2', type: 'es', html: 'How important is the quarterback skill?', answer: '', courses: [c] },
        { id: 'bf3', type: 'mc', ref: '081806ai', html: 'Yolanda is making a springboard to use for gymnastics practice.', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [G] }] } }]);
      const now = { ids: T.state.questions.map(q => q.id).sort(), note: T.state.questions.find(q => q.id === 'bf1').notes, sel: T.state.selected, ps: T.state.settings.picSizes, doc: T.state.savedTests[0].selected, dps: T.state.savedTests[0].settings.picSizes, msg: f.bankImportMsg(res) };
      res.undo(); now.back = T.state.questions.map(q => q.id).sort(); now.backSel = T.state.selected; return now; });
    assert.deepEqual(r.ids, ['bf1', 'bf2', 'bf3', 'cp1', 'ev4', 'ev5'], 'both ExamView copies (two, so no one-to-one match) and the copy without a reference in another course go; a different question with the same reference, a question only in the old bank, and a copy in a bank the file doesn\'t replace stay');
    assert.equal(r.note, 'my note', 'her note moves over');
    assert.deepEqual([r.sel, r.ps, r.doc, r.dps], [['bf1', 'ev4'], { bf1: 'S' }, ['bf1'], { bf1: 'M' }], 'picks and saved documents use the kept copy');
    assert.match(r.msg, /Replaced 3 older copies from “GEOMETRY 2008-2010 REGENTS EXAMS”, “SPA4 Ch 3 Test Bank”.*left where they are:<\/b> 1 question in “GEOMETRY 2008-2010 REGENTS EXAMS \(2\)”/);
    assert.deepEqual([r.back, r.backSel], [['cp1', 'ev1', 'ev2', 'ev3', 'ev4', 'ev5'], ['ev1', 'ev4']], 'Undo puts them back');
  });
  test('a bank file also replaces older copies in its own bank, even when the file corrected the reference (her site 2026-12-06)', async () => {
    await reset();
    const r = await page.evaluate(() => { const T = window.__tb, f = T.fn, c = T.state.course, B = 'Stats';
      const old = [
        { id: 'o1', type: 'mc', bank: B, html: 'A teacher asks every student in her class how many hours they sleep each night.', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [c] },
        { id: 'o2', type: 'mc', bank: B, ref: '012603ai', html: 'Researchers wanted to determine if listening to classical music can reduce stress levels.', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [c] },
        { id: 'o3', type: 'es', bank: B, html: 'My own question about sampling bias in surveys', answer: '', courses: [c] },
        { id: 'o4', type: 'mc', bank: B, html: 'A teacher asks every student in her class how many hours they sleep each night.', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [c] }];
      T.state.questions = T.normalize({ questions: old, courses: [c], course: c }).questions; T.state.selected = ['o2'];
      const res = f.importBankData([{ name: B + '_Bank.json', data: { app: 'test-builder', kind: 'bank', version: 1, courses: [c], questions: [
        { id: 'n1', type: 'mc', html: 'A teacher asks every student in her class how many hours they sleep each night.', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [c] },
        { id: 'n2', type: 'mc', ref: '012603aii', html: 'Researchers wanted to determine if listening to classical music can reduce stress levels.', choices: ['a', 'b', 'c', 'd'], answer: 1, courses: [c] }] } }]);
      return { ids: T.state.questions.map(q => q.id).sort(), sel: T.state.selected, msg: f.bankImportMsg(res) }; });
    assert.deepEqual(r.ids, ['n1', 'n2', 'o3'], 'two older copies of n1 and the copy with the old reference go; her own question stays');
    assert.deepEqual(r.sel, ['n2']);
    assert.match(r.msg, /Replaced 3 older copies from “Stats”.*left where they are:<\/b> 1 question in “Stats”/);
  });
  test('opening a bank file again keeps each question public or private as she set it (2026-12-02)', async () => {
    await reset();
    const r = await page.evaluate(() => { const T = window.__tb, f = T.fn, c = T.state.course;
      const file = qs => [{ name: 'Pub_Bank.json', data: { app: 'test-builder', kind: 'bank', version: 1, courses: [c], questions: qs } }];
      f.importBankData(file([{ id: 'vp1', type: 'tf', html: 'One', answer: 'T', courses: [c] }, { id: 'vp2', type: 'tf', html: 'Two', answer: 'T', courses: [c], visibility: 'public' }]));
      T.state.questions.find(q => q.id === 'vp1').visibility = 'public'; delete T.state.questions.find(q => q.id === 'vp2').visibility;
      f.importBankData(file([{ id: 'vp1', type: 'tf', html: 'One, updated', answer: 'T', courses: [c] }, { id: 'vp2', type: 'tf', html: 'Two, updated', answer: 'T', courses: [c], visibility: 'public' }]));
      const g = id => T.state.questions.find(q => q.id === id);
      return [g('vp1').html, g('vp1').visibility, g('vp2').visibility || 'private']; });
    assert.deepEqual(r, ['One, updated', 'public', 'private']);
  });
  test('a backup file is not taken as a bank file', async () => {
    await reset();
    const r = await page.evaluate(() => window.__tb.fn.importBankData([{ name: 'backup.json', data: { app: 'test-builder', version: 1, state: { questions: [] } } }]));
    assert.deepEqual(r.bad, ['backup.json']);
  });
  test('no page errors', () => { assert.deepEqual(errors, []); });
});
