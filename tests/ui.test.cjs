// Clicking through the app like a teacher would: tabs, editing, deleting, importing, backups, courses, printing.
const { test, describe, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');
const { launch, openApp, addQuestions, select, settings, gotoTab, goPlace, FIX, OUT, privateFixtures } = require('./helpers.cjs');

let browser, ctx, page, errors;
before(async () => { browser = await launch(); });
after(async () => { await browser.close(); });
beforeEach(async () => { ({ context: ctx, page, errors } = await openApp(browser)); });
afterEach(async () => { const e = errors.slice(); await ctx.close(); assert.deepEqual(e, [], 'page errors'); });

const count = () => page.evaluate(() => window.__tb.state.questions.filter(q => (q.courses || [q.course]).includes(window.__tb.state.course)).length);
const tab = async name => { await page.click(`#tabs [data-tab="${name}"]`); await page.waitForTimeout(100); };
const place = (p, sub) => goPlace(page, p, sub);

describe('tabs', () => {
  test('the browser tab shows the candle icon, and so does the header', async () => {
    const ok = await page.evaluate(async () => {
      const img = new Image(); img.src = document.querySelector('link[rel=icon]').href;
      try { await img.decode(); } catch (e) { return false; }
      return img.naturalWidth > 0;
    });
    assert.equal(ok, true, 'favicon loads as an image');
    assert.equal(await page.evaluate(() => (document.querySelector('.brand img.mark')?.naturalWidth || 0) > 0), true);
  });
  test('all three tabs open', async () => {
    await addQuestions(page, [{}, { type: 'es' }]);
    await gotoTab(page, 'bank');
    for (const t of ['pick', 'setup', 'print', 'io', 'bank']) {
      await tab(t);
      assert.ok(await page.$(`#tabs [data-tab="${t}"].on`), t + ' is highlighted');
    }
    assert.equal(await page.$$eval('#qlist .qcard', x => x.length), 2);
  });
  test('the version number shows next to the name', async () => {
    const v = fs.readFileSync(path.join(__dirname, '..', 'VERSION'), 'utf8').trim();
    assert.equal(await page.textContent('.brand .ver'), 'v' + v);
  });
});

describe('question editor', () => {
  test('the question box comes first; More details opens when a question has them', async () => {
    const [plainQ, tagged] = await addQuestions(page, [{ html: 'Plain', bank: 'My questions', topic: '', source: '' }, { html: 'Tagged', ref: '061924', bank: 'My questions', topic: '', source: '' }]);
    await gotoTab(page, 'bank');
    await page.click('#newQ');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'e-text', 'cursor starts in the question box');
    assert.ok(!(await page.isVisible('#e-ref')), 'details folded for a new question');
    await page.keyboard.press('Escape');
    await page.click(`[data-edit="${tagged}"]`);
    assert.ok(await page.isVisible('#e-ref'), 'details open when the question has some');
    assert.equal(await page.evaluate(() => { const s = getSelection(); return s.anchorOffset === s.anchorNode.textContent.length || s.anchorNode.id === 'e-text'; }), true, 'cursor at the end');
    await page.keyboard.press('Escape');
    await page.click(`[data-edit="${plainQ}"]`);
    assert.ok(!(await page.isVisible('#e-ref')));
  });
  test('closing without changes needs no question', async () => {
    const [id] = await addQuestions(page, [{ html: 'Leave me' }]);
    await gotoTab(page, 'bank');
    await page.click(`[data-edit="${id}"]`);
    await page.keyboard.press('Escape');
    assert.equal(await page.$('#ov') === null, true, 'editor closed');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.edit), id, 'focus goes back to Edit');
  });
  test('Escape, Cancel or a click outside asks before throwing away edits', async () => {
    const [id] = await addQuestions(page, [{ html: 'Original text' }]);
    await gotoTab(page, 'bank');
    await page.click(`[data-edit="${id}"]`);
    await page.click('#e-text'); await page.keyboard.type(' plus my edit');
    await page.keyboard.press('Escape');
    assert.ok(await page.isVisible('#e-confirm'), 'Escape shows the question');
    await page.click('#e-keep');
    assert.ok(!(await page.isVisible('#e-confirm')) && (await page.$('#ov')) !== null, 'Keep editing stays open');
    await page.mouse.click(5, 5);
    assert.ok(await page.isVisible('#e-confirm'), 'clicking outside shows the question');
    await page.keyboard.press('Escape');
    assert.ok(!(await page.isVisible('#e-confirm')) && (await page.$('#ov')) !== null, 'Escape on the question keeps editing');
    await page.click('#e-cancel');
    await page.click('#e-discard');
    assert.equal(await page.$('#ov') === null, true, 'editor closed');
    assert.equal(await page.evaluate(id => window.__tb.state.questions.find(q => q.id === id).html, id), 'Original text');
  });
  test('write a new multiple-choice question', async () => {
    await gotoTab(page, 'bank');
    await page.click('#newQ');
    await page.click('#e-text'); await page.keyboard.type('What is 5 + 5?');
    for (const [i, t] of ['8', '9', '10', '11'].entries()) { await page.click(`[data-ct="${i}"]`); await page.keyboard.type(t); }
    await page.check('[data-ci="2"]');
    await page.fill('#e-unit', '4');
    await page.click('#e-save');
    await page.waitForTimeout(100);
    const q = await page.evaluate(() => window.__tb.state.questions[0]);
    assert.equal(q.html, 'What is 5 + 5?'); assert.deepEqual(q.choices, ['8', '9', '10', '11']); assert.equal(q.answer, 2); assert.equal(q.unit, '4');
  });
  test('the editor refuses an empty question', async () => {
    await gotoTab(page, 'bank');
    await page.click('#newQ'); await page.click('#e-save');
    assert.match(await page.textContent('#e-err'), /Type the question/);
    assert.equal(await count(), 0);
  });
  test('reference fills month, year and question #', async () => {
    await gotoTab(page, 'bank');
    await page.click('#newQ');
    await page.click('#e-text'); await page.keyboard.type('Ref question');
    await page.click('#e-moreD summary');
    await page.fill('#e-ref', '062412'); await page.dispatchEvent('#e-ref', 'input');
    if (await page.$('#e-fromref')) await page.click('#e-fromref');
    await page.click('[data-ct="0"]'); await page.keyboard.type('a'); await page.click('[data-ct="1"]'); await page.keyboard.type('b'); await page.check('[data-ci="0"]');
    await page.click('#e-save');
    const q = await page.evaluate(() => window.__tb.state.questions[0]);
    assert.deepEqual([q.ref, String(q.month), String(q.year), String(q.qnum)], ['062412', '06', '2024', '12']);
  });
  test('edit an existing question', async () => {
    const [id] = await addQuestions(page, [{ html: 'Old text' }]);
    await gotoTab(page, 'bank');
    await page.click(`[data-edit="${id}"]`);
    await page.evaluate(() => { document.querySelector('#e-text').innerHTML = 'New text'; });
    await page.click('#e-save');
    assert.equal(await page.evaluate(() => window.__tb.state.questions[0].html), 'New text');
  });
  test('the editor changes this course\'s own topic and subtopic, not the other course\'s (2026-12-06)', async () => {
    await page.evaluate(() => { const T = window.__tb, A = T.state.course, B = 'AP Statistics'; if (!T.state.courses.includes(B)) T.state.courses.push(B);
      T.state.questions.push(T.normalize({ questions: [{ id: 'ed1', type: 'tf', html: 'Sample', answer: 'T', unit: '1', section: '2', topic: 'Collecting Data', subtopic: 'Sampling Methods', courses: [A, B],
        places: { [B]: { unit: '1', section: '12', topic: 'Potential Problems', subtopic: 'bias' } } }] }).questions[0]); T.fn.switchCourse(B); T.render(); });
    await gotoTab(page, 'bank');
    await page.click('[data-edit="ed1"]');
    assert.deepEqual(await page.evaluate(() => ['#e-topic', '#e-sub', '#e-sec'].map(s => document.querySelector(s).value)), ['Potential Problems', 'bias', '12']);
    await page.fill('#e-sub', 'sampling bias'); await page.click('#e-save');
    const q = await page.evaluate(() => window.__tb.state.questions.find(q => q.id === 'ed1'));
    assert.deepEqual([q.topic, q.subtopic, q.section, q.places['AP Statistics']], ['Collecting Data', 'Sampling Methods', '2', { unit: '1', section: '12', topic: 'Potential Problems', subtopic: 'sampling bias' }]);
  });
  test('copy a question', async () => {
    const [id] = await addQuestions(page, [{ html: 'Copy me' }]);
    await gotoTab(page, 'bank');
    await page.click(`[data-dup="${id}"]`);
    await page.waitForTimeout(100);
    if (await page.$('#e-save')) await page.click('#e-save');
    assert.equal(await count(), 2);
  });
  test('delete asks to confirm, then Undo brings it back', async () => {
    const [id] = await addQuestions(page, [{ html: 'Delete me' }, { html: 'Keep me' }]);
    await gotoTab(page, 'bank');
    await page.click(`[data-del="${id}"]`);
    assert.equal(await count(), 2, 'first click only asks to confirm');
    assert.equal(await page.textContent(`[data-del="${id}"]`), 'Confirm');
    await page.click(`[data-del="${id}"]`);
    await page.waitForTimeout(100);
    assert.equal(await count(), 1);
    await page.click('#toastUndo');
    assert.equal(await count(), 2);
  });
  test('search filters the list', async () => {
    await addQuestions(page, [{ html: 'Pythagorean theorem' }, { html: 'Slope of a line' }]);
    await gotoTab(page, 'bank');
    await page.fill('#fq', 'slope'); await page.dispatchEvent('#fq', 'input'); await page.waitForTimeout(400);
    const shown = await page.$$eval('#qlist .qcard', x => x.map(e => e.textContent));
    assert.equal(shown.length, 1); assert.match(shown[0], /Slope/);
  });
  test('sort newest added first, or by exam date newest first', async () => {
    await addQuestions(page, [{ html: 'June 2024 q2', year: 2024, month: '06', qnum: 2 }, { html: 'Aug 2025 q1', year: 2025, month: '08', qnum: 1 }, { html: 'June 2024 q1', year: 2024, month: '06', qnum: 1 }]);
    await gotoTab(page, 'bank');
    const order = () => page.$$eval('#qlist .qcard div.qbody', x => x.map(e => e.textContent.trim()));
    await page.selectOption('#fsort', 'new');
    assert.deepEqual(await order(), ['June 2024 q1', 'Aug 2025 q1', 'June 2024 q2']);
    await page.selectOption('#fsort', 'examnew');
    assert.deepEqual(await order(), ['Aug 2025 q1', 'June 2024 q1', 'June 2024 q2']);
  });
});

describe('building', () => {
  test('pick questions in the bank, then reorder and remove them on Build & print', async () => {
    const ids = await addQuestions(page, [{ html: 'One' }, { html: 'Two' }, { html: 'Three' }]);
    await gotoTab(page, 'bank');
    for (const id of ids) await page.check(`[data-pick="${id}"]`);
    assert.deepEqual(await page.evaluate(() => window.__tb.state.selected), ids);
    await tab('setup'); await page.click('.subtabs [data-sub="questions"]');
    assert.equal(await page.$$eval('#selList li', x => x.length), 3);
    await page.click(`#selList [data-rm="${ids[1]}"]`);
    assert.deepEqual(await page.evaluate(() => window.__tb.state.selected), [ids[0], ids[2]]);
  });
  test('document type buttons switch the layout and the preview', async () => {
    const ids = await addQuestions(page, [{ html: 'One' }, { type: 'es', html: 'Two' }]);
    await select(page, ids);
    await gotoTab(page, 'build'); await page.evaluate(() => { window.__tb.ui().dlEdit = true; window.__tb.render(); });
    for (const dt of ['quiz', 'review', 'lesson', 'test']) {
      await page.click(`#docline [data-doctype="${dt}"]`);
      await page.waitForTimeout(450);
      assert.equal(await page.evaluate(() => window.__tb.state.settings.docType), dt);
      assert.ok(await page.$(`#paper.pt-${dt}`), dt + ' preview');
      assert.ok(await page.$('#paper .pv-head img'), dt + ' header in preview');
    }
  });
  test('typing the unit number updates the automatic title', async () => {
    await gotoTab(page, 'build');
    await page.fill('[data-set="quarter"]', '2'); await page.fill('[data-set="unitNum"]', '6');
    assert.equal(await page.getAttribute('[data-set="title"]', 'placeholder'), 'auto: Quarter 2 – Unit 6 Exam');
  });
  test('lesson roles; no bonus buttons; ✕ takes a question off with Undo', async () => {
    const ids = await addQuestions(page, [{ html: 'One' }, { html: 'Two' }]);
    await select(page, ids);
    await place('setup', 'questions');
    assert.equal(await page.$('[data-bonus]'), null, 'bonus is gone');
    await page.click(`[data-rm="${ids[1]}"]`);
    assert.deepEqual(await page.evaluate(() => window.__tb.state.selected), [ids[0]]);
    await page.click('#toastUndo');
    assert.deepEqual(await page.evaluate(() => window.__tb.state.selected), ids, 'Undo puts it back');
    await settings(page, { docType: 'lesson' }); await place('setup', 'questions');
    await page.selectOption(`[data-role="${ids[0]}"]`, 'example');
    await page.fill(`[data-exc="${ids[0]}"]`, 'SAS');
    const s = await page.evaluate(() => window.__tb.state.settings);
    assert.equal(s.roles[ids[0]], 'example'); assert.equal(s.concepts[ids[0]], 'SAS');
  });
  test('Students need checkboxes', async () => {
    await gotoTab(page, 'build'); await page.evaluate(() => { window.__tb.ui().dlEdit = true; window.__tb.render(); });
    await page.click('#docline [data-doctype="lesson"]');
    await page.uncheck('[data-set="toolRuler"]');
    assert.equal(await page.evaluate(() => window.__tb.state.settings.toolRuler), false);
  });
  test('printing runs one print window per version and fills the print area', async () => {
    const ids = await addQuestions(page, [{ html: 'One' }, { html: 'Two' }]);
    await select(page, ids);
    await settings(page, { versions: 2, perVersion: true });
    await page.evaluate(() => { window.__prints = []; window.print = () => { window.__prints.push(document.querySelector('#printRoot').innerHTML.length); setTimeout(() => window.dispatchEvent(new Event('afterprint')), 10); }; });
    await gotoTab(page, 'print');
    await page.click('[data-print="both"]');
    await page.waitForFunction(() => window.__prints.length >= 3, null, { timeout: 15000 });
    const p = await page.evaluate(() => window.__prints);
    assert.equal(p.length, 3, 'version A, version B, answer keys');
    assert.ok(p.every(n => n > 500));
  });
});

describe('importing', () => {
  test('paste questions', async () => {
    await gotoTab(page, 'io');
    await page.fill('#pasteBox', '1. Which?\nA. one\n*B. two\n\n2. The sun is a star.\nAnswer: True');
    await page.click('#pasteGo');
    assert.equal(await count(), 2);
  });
  test('Word file: review screen, then add', async () => {
    await gotoTab(page, 'io');
    await page.setInputFiles('#docxFile', path.join(FIX, 'sample-exam.docx'));
    await page.waitForSelector('#wAdd:not([disabled])', { timeout: 15000 });
    await page.click('#wAdd');
    await page.waitForTimeout(300);
    assert.equal(await count(), 3);
    const qs = await page.evaluate(() => window.__tb.state.questions.map(q => [q.type, q.part, q.points]));
    assert.deepEqual(qs, [['mc', 'Part I', 2], ['mc', 'Part I', 2], ['es', 'Part II', 4]]);
  });
  test('PDF: review screen, then add', async () => {
    await gotoTab(page, 'io');
    await page.setInputFiles('#pdfFile', path.join(FIX, 'sample-questions.pdf'));
    await page.waitForSelector('#impAdd:not([disabled])', { timeout: 30000 });
    await page.click('#impAdd');
    await page.waitForTimeout(300);
    assert.equal(await count(), 4);
    const q = await page.evaluate(() => window.__tb.state.questions[0]);
    assert.equal(q.source !== undefined, true);
  });
  for (const file of privateFixtures('.docx')) test('Word exam ' + path.basename(file), async () => {
    await gotoTab(page, 'io');
    await page.setInputFiles('#docxFile', file);
    await page.waitForSelector('#wAdd:not([disabled])', { timeout: 30000 });
    await page.click('#wAdd');
    await page.waitForTimeout(300);
    assert.ok(await count() > 0);
  });
});

describe('build and print layout', () => {
  test('the preview comes before the Print buttons, with a live summary', async () => {
    const ids = await addQuestions(page, [{ html: 'One' }, { html: 'Two', type: 'es' }]);
    await select(page, ids.slice(0, 1)); await settings(page, { versions: 3 });
    await place('setup', 'questions');
    assert.ok(!(await page.isVisible('[data-print="both"]')), 'Set up previews; printing happens on 3 Print');
    await page.click('#toPrint');
    assert.equal(await page.evaluate(() => window.__tb.fn.curSub('print')), 'preview');
    const order = await page.evaluate(() => {
      const y = el => el.getBoundingClientRect().top + window.scrollY;
      return { paper: y(document.querySelector('#paper')), print: y(document.querySelector('[data-print="both"]')) };
    });
    assert.ok(order.paper < order.print, 'paper preview is above the Print buttons');
    assert.equal(await page.textContent('#pbSum'), '3 versions · 1 question · 2 points');
    await page.evaluate(id => window.__tb.state.selected.push(id), ids[1]); await place('print', 'preview');
    assert.equal(await page.textContent('#pbSum'), '3 versions · 2 questions · 6 points');
    await place('setup', 'questions'); await page.click('#selList [data-rm]');
    assert.match(await page.textContent('#pbSum'), /1 question ·/);
  });
});

describe('saving and backups', () => {
  test('questions are still there after reloading the page', async () => {
    await addQuestions(page, [{ html: 'Persist me' }]);
    await page.evaluate(() => window.__tb.fn.persist());
    await page.reload(); await page.waitForFunction(() => window.__tb);
    await page.waitForFunction(() => window.__tb.state.questions.length === 1, null, { timeout: 5000 });
  });
  test('download a backup and restore it in an empty browser', async () => {
    await addQuestions(page, [{ html: 'Backup one' }, { html: 'Backup two', type: 'es' }]);
    await settings(page, { unitNum: '9' });
    await gotoTab(page, 'io', 'backup');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#bkOut')]);
    const file = path.join(OUT, 'backup.json'); await dl.saveAs(file);
    const other = await openApp(browser);
    await gotoTab(other.page, 'io', 'backup');
    await other.page.setInputFiles('#bkIn', file);
    await other.page.waitForFunction(() => window.__tb.state.questions.length === 2, null, { timeout: 5000 });
    assert.deepEqual(await other.page.evaluate(() => window.__tb.state.questions.map(q => q.html).sort()), ['Backup one', 'Backup two']);
    await other.context.close();
  });
  test('restoring the same backup twice does not duplicate questions', async () => {
    await addQuestions(page, [{ html: 'Only once' }]);
    await gotoTab(page, 'io', 'backup');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#bkOut')]);
    const file = path.join(OUT, 'backup2.json'); await dl.saveAs(file);
    await page.setInputFiles('#bkIn', file);
    await page.waitForSelector('#rsAdd');
    assert.ok(await page.isDisabled('#rsAdd'), 'nothing missing to add');
    assert.equal(await count(), 1);
  });
  test('restore over existing questions: Replace everything, with Undo', async () => {
    const [a] = await addQuestions(page, [{ html: 'Kept A' }, { html: 'Kept B' }]);
    await gotoTab(page, 'io', 'backup');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#bkOut')]);
    const file = path.join(OUT, 'backup3.json'); await dl.saveAs(file);
    assert.match(await page.textContent('.last-bk'), /today/);
    await page.evaluate(a => { const st = window.__tb.state; st.questions.find(q => q.id === a).html = 'Edited A'; }, a);
    await addQuestions(page, [{ html: 'Extra C' }]);
    await gotoTab(page, 'io', 'backup');
    await page.setInputFiles('#bkIn', file);
    await page.waitForSelector('#rsReplace');
    const msg = await page.textContent('#bkRes');
    assert.match(msg, /1 edited question goes back/); assert.match(msg, /1 question not in the backup is removed/);
    await page.click('#rsReplace');
    const htmls = () => page.evaluate(() => window.__tb.state.questions.map(q => q.html).sort());
    assert.deepEqual(await htmls(), ['Kept A', 'Kept B']);
    await page.click('#toastUndo');
    assert.deepEqual(await htmls(), ['Edited A', 'Extra C', 'Kept B']);
  });
  test('restore over existing questions: add only the missing ones', async () => {
    await addQuestions(page, [{ html: 'From backup 1' }, { html: 'From backup 2' }]);
    await gotoTab(page, 'io', 'backup');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#bkOut')]);
    const file = path.join(OUT, 'backup4.json'); await dl.saveAs(file);
    const other = await openApp(browser);
    await addQuestions(other.page, [{ html: 'Already here' }]);
    await gotoTab(other.page, 'io', 'backup');
    await other.page.setInputFiles('#bkIn', file);
    await other.page.click('#rsAdd');
    assert.deepEqual(await other.page.evaluate(() => window.__tb.state.questions.map(q => q.html).sort()), ['Already here', 'From backup 1', 'From backup 2']);
    await other.context.close();
  });
});

describe('Browse banks (1 Pick questions)', () => {
  test('bank cards → units and sections → questions; Add, Add at random with Undo, and the path back', async () => {
    const qs = [];
    for (const [u, sct] of [['2', '1'], ['2', '2'], ['3', '1']]) for (let k = 0; k < 3; k++) qs.push({ html: `U${u} S${sct} #${k}`, bank: 'Regents', unit: u, section: sct });
    qs.push({ html: 'Plain one', bank: 'Warm ups', unit: '', section: '' });
    await addQuestions(page, qs);
    await goPlace(page, 'pick', 'browse');
    assert.deepEqual(await page.$$eval('[data-brbank]', e => e.map(x => x.dataset.brbank)), ['Regents', 'Warm ups']);
    await page.click('[data-brbank="Regents"]');
    assert.equal(await page.$$eval('.br-u', e => e.length), 2, 'Unit 2 and Unit 3');
    await page.click('[data-brunit="2"][data-brsec="2"]');
    assert.equal(await page.$$eval('#qlist .qrow', e => e.length), 3, 'only Unit 2 · Section 2');
    assert.match(await page.textContent('.crumbs'), /All banks.*Regents.*Unit 2 · Section 2/);
    await page.check('#qlist [data-pick]');
    assert.equal(await page.evaluate(() => window.__tb.state.selected.length), 1);
    await page.fill('#brN', '5'); await page.click('#brRand');
    assert.equal(await page.evaluate(() => window.__tb.state.selected.length), 3, 'only the 2 left in the section are added');
    await page.click('#toast button');
    assert.equal(await page.evaluate(() => window.__tb.state.selected.length), 1, 'Undo takes the random ones off');
    await page.click('[data-crumb="1"]');
    assert.match(await page.textContent('.br-tree'), /1 on the test/);
    await page.click('[data-crumb="0"]');
    await page.click('[data-brbank="Warm ups"]');
    assert.equal(await page.$$eval('#qlist .qrow', e => e.length), 1, 'a bank without units opens straight to its questions');
    // the Search filters are not touched by browsing
    assert.equal(await page.evaluate(() => window.__tb.ui().unit), '');
  });
});

describe('filters narrow each other', () => {
  test('picking Unit 4 leaves only Unit 4 sections and topics; the current pick stays listed', async () => {
    await addQuestions(page, [{ html: 'Rotate', unit: '4', section: '3', topic: 'Rotations', subtopic: 'rotate a figure' },
      { html: 'Dilate', unit: '4', section: '5', topic: 'Dilations', subtopic: 'dilate a line' },
      { html: 'Volume', unit: '11', section: '8', topic: 'Volume', subtopic: 'find the volume of a sphere' }]);
    await goPlace(page, 'pick', 'search');
    const vals = sel => page.$$eval(sel + ' option', e => e.map(o => o.value).filter(v => v && v !== '__none'));
    assert.deepEqual(await vals('#fsec'), ['3', '5', '8']);
    await page.selectOption('#fu', '4');
    assert.deepEqual(await vals('#fsec'), ['3', '5'], 'no Section 8 in Unit 4');
    assert.deepEqual(await vals('#ft'), ['Dilations', 'Rotations']);
    assert.equal(await page.evaluate(() => document.activeElement.id), 'fu', 'focus stays on the menu just changed');
    await page.selectOption('#ft', 'Rotations');
    assert.deepEqual(await vals('#fu'), ['4'], 'Unit menu narrows to the topic too');
    assert.deepEqual(await vals('#ft'), ['Dilations', 'Rotations'], 'a menu ignores its own pick');
    assert.equal(await page.$$eval('#qlist .qrow', e => e.length), 1);
  });
});

describe('several units per question', () => {
  test('unit "10, 11" is found under Unit 10 and Unit 11 in the filter and in Browse banks', async () => {
    await addQuestions(page, [{ html: 'Sector area', bank: 'GEO', unit: '10, 11', section: '11.2' }, { html: 'Arc only', bank: 'GEO', unit: '10', section: '10.3' },
      { html: 'Volume only', bank: 'GEO', unit: '11', section: '11.5' }]);
    await goPlace(page, 'pick', 'search');
    const units = await page.$$eval('#fu option', e => e.map(o => o.value).filter(Boolean));
    assert.deepEqual(units, ['10', '11'], 'the Unit menu lists each unit once, not "10, 11"');
    await page.selectOption('#fu', '11');
    assert.deepEqual(await page.$$eval('#qlist .qrow', e => e.map(c => c.textContent.includes('Sector') ? 'S' : c.textContent.includes('Volume') ? 'V' : 'A').sort()), ['S', 'V']);
    assert.match(await page.textContent('#qlist .qrow:has-text("Sector area") .tag.unit'), /Units 10, 11 · Sec 11\.2/);
    await page.selectOption('#fu', '');
    await goPlace(page, 'pick', 'browse');
    await page.click('[data-brbank="GEO"]');
    assert.deepEqual(await page.$$eval('.br-u b', e => e.map(x => x.textContent)), ['Unit 10', 'Unit 11']);
    assert.match(await page.textContent('[data-brunit="10"][data-brsec=""]'), /2 questions/);
    await page.click('[data-brunit="10"][data-brsec="11.2"]');
    assert.equal(await page.$$eval('#qlist .qrow', e => e.length), 1, 'Unit 10 · Section 11.2 has the sector question');
  });
});

describe('Your banks list', () => {
  test('long lists show 10 banks, Show all, find a bank, and save counts the ticked banks', async () => {
    await addQuestions(page, Array.from({ length: 15 }, (_, i) => ({ html: 'Q' + i, bank: 'Bank ' + String(i + 1).padStart(2, '0') })));
    await gotoTab(page, 'bank', 'list');
    const shown = () => page.$$eval('.blist li[data-bname]', els => els.filter(e => !e.hidden).length);
    assert.equal(await shown(), 10);
    await page.fill('#bankFind', 'bank 14');
    assert.equal(await shown(), 1);
    assert.ok(await page.isHidden('#bankMore'));
    await page.fill('#bankFind', '');
    await page.click('#bankMore');
    assert.equal(await shown(), 15);
    assert.equal(await page.textContent('#bfSave'), 'Save all as files…');
    await page.check('[data-bf][value="Bank 02"]'); await page.check('[data-bf][value="Bank 05"]');
    assert.equal(await page.textContent('#bfSave'), 'Save 2 as files…');
    await page.check('#bfAll');
    assert.equal(await page.$$eval('[data-bf]:checked', e => e.length), 15);
  });
});

describe('courses', () => {
  test('add a course; the course is part of the document, changed with Change on the document line (Plan 6)', async () => {
    const ids = await addQuestions(page, [{ html: 'Geometry question' }]);
    await page.evaluate(id => { window.__tb.state.selected = [id]; }, ids[0]);
    const start = await page.evaluate(() => window.__tb.state.course);
    assert.equal(await page.$('#courseSel'), null, 'no course menu at the top');
    await gotoTab(page, 'io', 'courses');
    await page.fill('#newCourse', 'AP Statistics'); await page.click('#addCourse');
    assert.equal(await page.evaluate(() => window.__tb.state.course), start, 'adding a course doesn’t change the document');
    await gotoTab(page, 'setup', 'doc'); await page.evaluate(() => { window.__tb.ui().dlEdit = true; window.__tb.render(); });
    await page.selectOption('#docline [data-doccrs]', 'AP Statistics');
    assert.equal(await page.evaluate(() => window.__tb.state.course), 'AP Statistics');
    assert.equal(await count(), 0);
    assert.deepEqual(await page.evaluate(() => window.__tb.state.selected), ids, 'the document keeps its questions');
    await page.selectOption('#docline [data-doccrs]', start);
    assert.equal(await count(), 1);
    await page.evaluate(() => { window.__tb.state.selected = []; });
  });
});

describe('Banks (2026-12-02)', () => {
  test('one page lists the banks with a Course filter; a bank opens to its questions, with Back', async () => {
    await page.evaluate(() => { const T = window.__tb; T.state.course = 'Algebra 1'; if (!T.state.courses.includes('Algebra 2')) T.state.courses.push('Algebra 2'); });
    await addQuestions(page, [{ html: 'Bank A one', bank: 'Alpha_NG_2024-2026' }, { html: 'Bank A two', bank: 'Alpha_NG_2024-2026' }, { html: 'Bank B one', bank: 'Beta' }]);
    await page.evaluate(() => { const T = window.__tb; T.state.questions.find(q => q.html === 'Bank B one').courses = ['Algebra 2']; });
    await gotoTab(page, 'bank', 'list');
    assert.equal(await page.textContent('[data-bkopen="Alpha_NG_2024-2026"]'), 'Alpha Next Gen 2024–2026', 'names as people read them');
    assert.ok(await page.isVisible('[data-bkopen="Beta"]'), 'any course to begin with');
    await page.selectOption('#bkCrs', 'Algebra 1');
    assert.equal(await page.$('[data-bkopen="Beta"]'), null, 'the Course filter hides other courses’ banks');
    await page.click('[data-bkopen="Alpha_NG_2024-2026"]');
    const texts = await page.$$eval('#qlist .qcard .qbody', e => e.map(x => x.textContent).filter(t => /Bank/.test(t)));
    assert.deepEqual(texts, ['Bank A one', 'Bank A two']);
    assert.ok(await page.isVisible('#cleanBtn') && await page.isVisible('#newQ'), 'the bank tools are here');
    await page.click('#bkBack');
    assert.ok(await page.isVisible('#bkCrs'));
    await page.evaluate(() => { window.__tb.ui().bkCrs = ''; });
  });
});

describe('shared banks (one bank in several courses)', () => {
  const st = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__tb.state.questions.map(q => ({ html: q.html, courses: q.courses, course: q.course })))));
  const share = async (bank, course) => {
    await gotoTab(page, 'bank', 'list');
    await page.click(`[data-bmenu="${bank}"] > summary`);
    await page.check(`[data-usein="${bank}"][value="${course}"]`);
  };
  test('Courses… on a bank puts its questions in another course too, as one copy', async () => {
    await page.evaluate(() => { window.__tb.state.course = 'Algebra 1'; window.__tb.render(); });
    await addQuestions(page, [{ html: 'Shared one' }, { html: 'Shared two' }]);
    await share('Test bank', 'Algebra 2');
    assert.equal((await st()).length, 2, 'no copies were made');
    assert.match(await page.textContent('.blist li[data-bname]'), /Algebra 1, Algebra 2/);
    assert.ok(await page.evaluate(() => document.querySelector('[data-bmenu="Test bank"]').open), 'the menu stays open after a tick');
    await page.evaluate(() => window.__tb.fn.switchCourse('Algebra 2'));
    assert.equal(await count(), 2);
    await gotoTab(page, 'bank');
    assert.match(await page.textContent('#qlist'), /Also in Algebra 1/);
    // an edit in one course shows in the other
    await page.evaluate(() => { window.__tb.state.questions[0].html = 'Edited once'; });
    await page.evaluate(() => window.__tb.fn.switchCourse('Algebra 1')); await gotoTab(page, 'bank');
    assert.match(await page.textContent('#qlist'), /Edited once/);
  });
  test('Delete on a shared question takes it out of this course only; Undo puts it back', async () => {
    await page.evaluate(() => { window.__tb.state.course = 'Algebra 1'; window.__tb.render(); });
    await addQuestions(page, [{ html: 'Shared one' }, { html: 'Only here' }]);
    await page.evaluate(() => { window.__tb.state.questions[0].courses = ['Algebra 1', 'Algebra 2']; });
    await gotoTab(page, 'bank');
    const del = '#qlist .qcard:has-text("Shared one") [data-del]';
    await page.click(del); await page.click(del);
    let q = await st();
    assert.equal(q.length, 2, 'still in the bank');
    assert.deepEqual(q[0].courses, ['Algebra 2']); assert.equal(q[0].course, 'Algebra 2');
    assert.match(await page.textContent('#toast'), /Removed from Algebra 1\. It’s still in Algebra 2/);
    await page.click('#toast button');
    assert.deepEqual((await st())[0].courses, ['Algebra 1', 'Algebra 2'], 'Undo');
    const del2 = '#qlist .qcard:has-text("Only here") [data-del]';
    await page.click(del2); await page.click(del2);
    assert.equal((await st()).length, 1, 'a question in one course only is deleted');
  });
  test('the editor shows course checkboxes; unticking this course moves it', async () => {
    await page.evaluate(() => { window.__tb.state.course = 'Algebra 1'; window.__tb.render(); });
    await addQuestions(page, [{ html: 'Shared one' }]);
    await page.evaluate(() => { window.__tb.state.questions[0].courses = ['Algebra 1', 'Algebra 2']; });
    await gotoTab(page, 'bank');
    await page.click('#qlist [data-edit]');
    assert.equal(await page.evaluate(() => document.getElementById('e-moreD').open), true, 'More details opens for a shared question');
    assert.deepEqual(await page.$$eval('#e-courses input:checked', x => x.map(e => e.value)), ['Algebra 1', 'Algebra 2']);
    await page.uncheck('#e-courses input[value="Algebra 1"]');
    await page.click('#e-save');
    assert.deepEqual((await st())[0].courses, ['Algebra 2']);
    assert.equal(await count(), 0);
  });
  test('deleting a bank or a course keeps shared questions in the other courses', async () => {
    await page.evaluate(() => { window.__tb.state.course = 'Algebra 1'; window.__tb.render(); });
    await addQuestions(page, [{ html: 'Shared one' }, { html: 'Only here' }]);
    await page.evaluate(() => { window.__tb.state.questions[0].courses = ['Algebra 1', 'Algebra 2']; });
    await gotoTab(page, 'bank', 'list');
    await page.selectOption('#bkCrs', 'Algebra 1');
    await page.click('[data-bmenu="Test bank"] > summary');
    await page.click('[data-delbank="Test bank"]'); await page.click('[data-delbank="Test bank"]');
    let q = await st();
    assert.equal(q.length, 1); assert.deepEqual(q[0].courses, ['Algebra 2']);
    await page.click('#toast button'); // Undo
    await gotoTab(page, 'io', 'courses');
    await page.click('[data-cdel="Algebra 2"]'); await page.click('[data-cdel="Algebra 2"]');
    q = await st();
    assert.equal(q.length, 2); assert.ok(q.every(x => x.courses.length === 1 && x.courses[0] === 'Algebra 1'));
  });
});

describe('accessibility and display', () => {
  test('hint text is dark enough to read (WCAG AA)', async () => {
    await addQuestions(page, [{ html: 'Q' }]); await gotoTab(page, 'bank');
    const ratio = await page.evaluate(() => {
      const rgb = c => c.match(/\d+/g).slice(0, 3).map(Number);
      const lum = c => { const v = rgb(c).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const fg = getComputedStyle(document.querySelector('.subbar')).color, bg = getComputedStyle(document.body).backgroundColor;
      const a = lum(fg), b = lum(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    assert.ok(ratio >= 4.5, `contrast ${ratio.toFixed(2)}`);
  });
  test('the current section is announced, and question checkboxes say which question', async () => {
    await addQuestions(page, [{ html: 'Area of a circle' }]); await gotoTab(page, 'bank');
    assert.equal(await page.getAttribute('#tabs button.on', 'aria-current'), 'page');
    assert.match(await page.getAttribute('[data-pick]', 'aria-label'), /Area of a circle/);
  });
  test('math symbols can be reached and typed with the keyboard', async () => {
    await gotoTab(page, 'bank');
    await page.click('#newQ'); await page.click('#e-text'); await page.keyboard.type('AB');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement.dataset.sym), '∠', 'one Tab stop lands on the first symbol');
    await page.keyboard.press('ArrowRight');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('aria-label')), 'triangle');
    await page.keyboard.press('Enter');
    assert.match(await page.evaluate(() => document.querySelector('#e-text').textContent), /△/);
  });
  test('Tab stays inside the question editor', async () => {
    await gotoTab(page, 'bank');
    await page.click('#newQ'); await page.focus('#e-save');
    await page.keyboard.press('Tab');
    assert.ok(await page.evaluate(() => !!document.activeElement.closest('.dialog')));
  });
  test('Display settings change the app, are remembered, and never change the paper', async () => {
    await addQuestions(page, [{ html: 'Q' }]);
    const ids = await page.evaluate(() => window.__tb.state.questions.map(q => q.id));
    await page.evaluate(ids => { window.__tb.state.selected = ids; }, ids);
    await gotoTab(page, 'build');
    const paperFont = () => page.evaluate(() => getComputedStyle(document.querySelector('#paper')).fontFamily);
    const before = await paperFont();
    await page.click('.dispbtn');
    await page.check('input[name="d-font"][value="opendyslexic"]');
    await page.check('input[name="d-size"][value="l"]');
    await page.check('#d-contrast');
    assert.equal(await page.getAttribute('html', 'data-font'), 'opendyslexic');
    assert.match(await page.evaluate(() => getComputedStyle(document.body).fontFamily), /OpenDyslexic/);
    assert.ok(await page.evaluate(() => document.fonts.check('16px OpenDyslexic')), 'the font is built in');
    assert.equal(await paperFont(), before, 'printouts keep their font');
    await page.reload(); await page.waitForFunction(() => window.__tb);
    assert.equal(await page.getAttribute('html', 'data-size'), 'l');
    assert.ok(await page.evaluate(() => document.documentElement.classList.contains('hc')));
    await page.click('.dispbtn'); await page.click('#d-reset');
    assert.equal(await page.getAttribute('html', 'data-font'), '');
  });
});

describe('simpler screens', () => {
  test('main filters show; + Add a filter lists the rest that have choices, with chips to remove them (2026-12-02)', async () => {
    await page.evaluate(() => { const u = window.__tb.ui(); u.moreF = false; u.addF = []; });
    await addQuestions(page, [{ html: 'A', type: 'mc', year: 2024, cluster: 'G.CO' }, { html: 'B', type: 'es', year: 2025, cluster: 'G.CO' }]);
    await gotoTab(page, 'bank');
    assert.equal(await page.$('#fyr') === null, true, 'year filter is tucked away');
    const menu = await page.$$eval('#addF option', o => o.map(x => x.textContent));
    assert.ok(menu.includes('Type') && menu.includes('Year'), 'filters with more than one value');
    assert.ok(!menu.includes('Cluster'), 'a filter with one value isn\'t offered');
    await page.selectOption('#addF', 'type');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'fy', 'the new filter has the focus');
    await page.selectOption('#fy', 'es');
    assert.match(await page.textContent('#chips'), /Type: Open response/);
    assert.match(await page.textContent('#subbar'), /Showing 1 of 2/);
    await page.click('[data-unf="type"]');
    assert.match(await page.textContent('#subbar'), /Showing 2 of 2/);
    assert.equal(await page.$('#fy'), null, 'taken off with its chip, it goes back in the menu');
    await page.keyboard.press('Tab'); await page.evaluate(() => document.querySelector('.skip').focus());
    assert.equal(await page.textContent('.skip'), 'Skip to content');
    await page.keyboard.press('Enter'); assert.equal(await page.evaluate(() => document.activeElement.id), 'main', 'the skip link jumps past the header and rail');
    await page.fill('#fq', 'zzz');
    assert.match(await page.textContent('#chips'), /Search: “zzz”/);
    await page.click('#clearF');
    assert.equal(await page.inputValue('#fq'), '');
  });
  test('Points filter sits between Type and Month (her request 2026-11-29)', async () => {
    await addQuestions(page, [{ html: 'A', points: 2, month: '06', year: 2024 }, { html: 'B', points: 4, month: '06', year: 2024 }, { html: 'C', points: 2, month: '08', year: 2024 }]);
    await gotoTab(page, 'bank');
    if (!await page.$('#fpts')) await page.selectOption('#addF', '__all');
    assert.deepEqual(await page.$$eval('#moreBar select', e => e.map(x => x.id).filter(i => /^f(y|pts|mo)$/.test(i))), ['fy', 'fpts', 'fmo']);
    await page.selectOption('#fpts', '2');
    assert.match(await page.textContent('#subbar'), /Showing 2 of 3/);
    assert.match(await page.textContent('#chips'), /Points: 2 points/);
    await page.click('#clearF');
  });
  test('Difficulty (her own field) sits between Points and Month, easiest first (her request 2026-11-29)', async () => {
    await page.evaluate(() => { window.__tb.state.fields = [{ id: 'f_note', label: 'Notes 2' }, { id: 'f_difficulty', label: 'Difficulty' }]; });
    await addQuestions(page, [{ html: 'A', points: 2, month: '06', year: 2024, extra: { f_difficulty: 'Difficult' } }, { html: 'B', points: 4, month: '06', year: 2024, extra: { f_difficulty: 'Easy', f_note: 'x' } },
      { html: 'C', points: 2, month: '08', year: 2024, extra: { f_difficulty: 'Moderate' } }]);
    await gotoTab(page, 'bank');
    if (!await page.$('#fpts')) await page.selectOption('#addF', '__all');
    const ids = await page.$$eval('#moreBar select', e => e.map(x => x.id || x.dataset.xff));
    assert.deepEqual(ids.filter(i => /^(fpts|fmo|f_difficulty|f_note)$/.test(i)), ['fpts', 'f_difficulty', 'fmo', 'f_note']);
    assert.deepEqual(await page.$$eval('[data-xff="f_difficulty"] option', e => e.map(o => o.value).filter(v => v && v !== '__none')), ['Easy', 'Moderate', 'Difficult']);
    await page.selectOption('[data-xff="f_difficulty"]', 'Easy');
    assert.match(await page.textContent('#subbar'), /Showing 1 of 3/);
    await page.click('#clearF');
    await page.evaluate(() => { window.__tb.state.fields = []; });
  });
  test('cards say Unit and Sec instead of bare numbers', async () => {
    await addQuestions(page, [{ html: 'A', unit: '3', section: '2' }]);
    await gotoTab(page, 'bank');
    assert.equal(await page.textContent('.tag.unit'), 'Unit 3 · Sec 2');
  });
  test('Set up has two tabs; Document folds its sections with a summary, and the app reopens where you were (2026-12-02)', async () => {
    await page.evaluate(() => { window.__tb.ui().secs = {}; });
    await place('setup', 'doc');
    assert.deepEqual(await page.$$eval('.subtabs [data-sub]', b => b.map(x => x.dataset.sub)), ['questions', 'doc']);
    assert.ok(!(await page.isVisible('[data-set="shuffleQ"]')), 'Versions is folded');
    assert.match(await page.textContent('[data-sec="page"] .fsum'), /12 pt/, 'a folded section says what it holds');
    await page.click('[data-sec="page"] > summary');
    assert.ok(await page.isVisible('[data-set="font"]'));
    assert.ok(await page.isVisible('#paper'), 'the preview stays beside the settings');
    await page.selectOption('[data-set="fontSize"]', '14');
    await page.click('[data-sec="page"] > summary');
    assert.match(await page.textContent('[data-sec="page"] .fsum'), /14 pt/, 'the summary follows the setting');
    await page.click('[data-sec="page"] > summary');
    await page.evaluate(() => window.__tb.fn.persist());
    await page.reload(); await page.waitForFunction(() => window.__tb);
    await page.waitForSelector('.subtabs [data-sub="doc"].on');
    assert.ok(await page.isVisible('[data-set="font"]'), 'Page style still open after reload');
    await place('setup', 'versions');
    assert.ok(await page.isVisible('[data-set="shuffleQ"]'), 'going to Versions opens it');
    assert.equal(await page.evaluate(() => window.__tb.fn.curSub('setup')), 'doc');
    await page.evaluate(() => { const u = window.__tb.ui(); u.subs.setup = 'spacing'; window.__tb.render(); });
    assert.equal(await page.evaluate(() => window.__tb.fn.curSub('setup')), 'doc', 'a sub-tab saved by an older version opens Document');
    await settings(page, { fontSize: 12 });
  });
  test('related settings sit together, and Next walks through Set up to Print', async () => {
    const ids = await addQuestions(page, [{ html: 'One' }, { html: 'Two', type: 'es' }]);
    await select(page, ids); await settings(page, { docType: 'test', group: true });
    await place('setup', 'acc');
    assert.match(await page.textContent('.acc-time'), /1\.5x\/2\.0x\/_____ mins\. left/, 'the time line is explained under Accommodations');
    await place('setup', 'doc');
    assert.ok(await page.isVisible('[data-set="infoAll"]'), 'teacher and calculator on every copy: under Document');
    await place('setup', 'spacing');
    assert.ok(await page.isVisible('[data-set="bmMode"]'), 'both bimodal settings are under Spacing');
    await place('setup', 'page');
    await place('setup', 'partdir');
    assert.ok(await page.isVisible('[data-set="group"]') && await page.isVisible('#pdirReset'), 'Part directions sit right under Page style, with Group into parts');
    await place('setup', 'questions');
    const seen = [];
    seen.push(await page.textContent('#nextStep')); await page.click('#nextStep');
    assert.deepEqual(seen.map(t => t.replace(/\s*→/, '').trim()), ['Next: Document']);
    assert.equal(await page.$('#nextStep'), null, 'on Document the preview\'s Review & print is the one next step');
    await page.click('#toPrint');
    assert.equal(await page.evaluate(() => window.__tb.ui().tab), 'print');
  });
  test('the rail: Alt+1–3 jump to the steps (not while typing), icons only, and old saved tabs still open', async () => {
    await addQuestions(page, [{ html: 'One' }]);
    await place('bank');
    await page.keyboard.press('Alt+Digit2');
    assert.equal(await page.evaluate(() => window.__tb.ui().tab), 'setup');
    await place('pick', 'search');
    await page.focus('#fq'); await page.keyboard.press('Alt+Digit3');
    assert.equal(await page.evaluate(() => window.__tb.ui().tab), 'pick', 'Alt+3 in the search box types, it doesn’t jump');
    await page.click('#railMin');
    assert.ok(await page.$('#shell.rmin'));
    assert.ok(!(await page.isVisible('#tabs .rl')), 'labels hidden');
    await page.click('#railMin');
    for (const old of ['build', 'arrange', 'format']) {
      await page.evaluate(t => { window.__tb.ui().tab = t; window.__tb.render(); }, old);
      assert.ok(await page.$('#tabs [data-tab="setup"].on'), old + ' (saved by an older version) opens 2 Set up');
    }
  });
});

describe('help', () => {
  test('Help opens inside the app with the main how-tos and a link to the full guide', async () => {
    await page.click('.helpbtn');
    assert.ok(await page.isVisible('#helpPop'));
    assert.match(await page.textContent('#helpPop'), /Bring in questions[\s\S]*Answer keys always match/);
    assert.match(await page.getAttribute('#helpPop a', 'href'), /wiki/);
    await page.keyboard.press('Escape');
    assert.ok(!(await page.isVisible('#helpPop')));
  });
});

describe('accommodations', () => {
  test('turning on an accommodated copy shows its preview and print button', async () => {
    const ids = await addQuestions(page, [{ html: 'Slope?' }, { html: 'Area?' }]);
    await select(page, ids); await settings(page, { versions: 2 });
    await place('setup', 'acc');
    assert.ok(await page.isDisabled('[data-acc="font"]'), 'choices wait until it is turned on');
    assert.ok(await page.$('.acc-fields.off'), 'and look greyed out');
    await page.check('[data-acc="on"]');
    assert.equal(await page.textContent('#vtabs button.on'), 'Accommodated');
    await page.selectOption('[data-acc="font"]', 'OpenDyslexic');
    await page.selectOption('[data-acc="size"]', 'xl');
    await page.selectOption('[data-acc="version"]', '1');
    assert.match(await page.getAttribute('#paper', 'style'), /OpenDyslexic.*--pts: ?18pt/);
    await place('print', 'preview');
    assert.match(await page.textContent('#pbSum'), /2 versions \+ accommodated copy/);
    assert.ok(await page.isVisible('[data-print="acc"]'));
    const st = await page.evaluate(() => window.__tb.state.settings.accom);
    assert.deepEqual([st.on, st.font, st.size, st.version], [true, 'OpenDyslexic', 'xl', 1]);
    await page.evaluate(() => { window.print = () => setTimeout(() => window.dispatchEvent(new Event('afterprint')), 10); });
    await page.click('[data-print="acc"]');
    assert.equal(await page.evaluate(() => window.__tb.ui().pv), 'acc');
  });
});

describe('polish from the design review', () => {
  test('rail names say the counts, a backup dot shows until a backup, file pickers are one named tab stop', async () => {
    await addQuestions(page, [{ html: 'One' }]);
    await page.evaluate(() => { delete window.__tb.ui().lastBackup; window.__tb.render(); });
    assert.equal(await page.getAttribute('#tabs [data-tab="bank"]', 'aria-label'), 'Banks');
    assert.ok(await page.$('#tabs [data-tab="io"] .rdot'), 'dot while there is no backup');
    await gotoTab(page, 'io', 'backup');
    assert.equal(await page.getAttribute('#bkIn', 'aria-label'), 'Restore a backup');
    assert.equal(await page.getAttribute('#bkIn + *, .filebtn button', 'tabindex'), '-1', 'the look-alike button is not a second tab stop');
    await page.evaluate(() => { window.__tb.ui().lastBackup = new Date().toISOString(); window.__tb.render(); });
    assert.equal(await page.$('#tabs [data-tab="io"] .rdot'), null, 'no dot after a fresh backup');
    await goPlace(page, 'setup', 'questions');
    assert.equal((await page.textContent('.pvcard h2')).trim(), 'Preview', 'the heading is just the heading');
  });
});

describe('picking only picks', () => {
  test('1 Pick questions has the tick box and Edit; Delete, Copy and the bank tools stay in Question bank', async () => {
    const [id] = await addQuestions(page, [{ html: 'One' }, { html: 'Two' }]);
    for (const [where, sub] of [['pick', 'search'], ['pick', 'browse']]) {
      await place(where, sub);
      if (sub === 'browse') { await page.click('[data-brbank="Test bank"]'); if (await page.$('[data-brunit]')) await page.click('[data-brunit]'); }
      assert.ok(await page.$(`#qlist [data-pick="${id}"]`), where + ':' + sub + ' tick box');
      await page.click(`#qlist [data-row="${id}"] .qr-main`);
      assert.ok(await page.$(`#pkPrev [data-edit="${id}"]`), 'Edit, in the question shown on the right');
      for (const sel of ['[data-del]', '[data-dup]', '[data-share]', '#setUnit', '#newQ', '#cleanBtn']) assert.equal(await page.$(sel), null, sel + ' is not in Pick');
    }
    await place('pick', 'search');
    await page.click('#toBank');
    assert.equal(await page.evaluate(() => window.__tb.ui().tab), 'bank');
    assert.ok(await page.isVisible('[data-bkopen="Test bank"]'), 'Banks lists the banks');
    await page.click('[data-bkopen="Test bank"]');
    for (const sel of [`[data-del="${id}"]`, `[data-dup="${id}"]`, '#setUnit', '#newQ', '#cleanBtn']) assert.ok(await page.$(sel), sel + ' is in Question bank');
  });
});

describe('3 Print: what will print', () => {
  test('a recap with links to each setting, warnings, a receipt after printing, and a way back when empty', async () => {
    await place('print', 'preview');
    assert.match(await page.textContent('#recap'), /Nothing to print yet/);
    await page.click('#rcPick');
    assert.equal(await page.evaluate(() => window.__tb.ui().tab), 'pick');
    const ids = await addQuestions(page, [{ html: 'One' }, { html: 'Two', answer: -1 }]);
    await select(page, ids); await settings(page, { versions: 2, shuffleQ: true, unitNum: '3', quarter: '1' });
    await place('print', 'preview');
    const rc = await page.textContent('#recap');
    assert.match(rc, /2 versions \(A, B\), questions shuffled/);
    assert.match(rc, /2 answer keys/);
    assert.match(rc, /Accommodated copy\s*Off/);
    assert.match(rc, /no correct answer/, 'the missing-answer warning is in the recap');
    assert.match(rc, /No backup downloaded/);
    await page.click('[data-rc="setup:versions"]');
    assert.ok(await page.isVisible('[data-set="shuffleQ"]'), 'each line opens its setting');
    await place('print', 'preview');
    await page.evaluate(() => { window.print = () => setTimeout(() => window.dispatchEvent(new Event('afterprint')), 10); });
    await page.click('[data-print="tests"]');
    await page.waitForSelector('#recap .rc-done');
    assert.match(await page.textContent('#recap .rc-done'), /Printed today at .* saved as “Quarter 1 – Unit 3 Exam”/);
  });
});

describe('polish 2026-11-20', () => {
  test('on 1 Pick questions (2026-12-01): a click shows the question on the right, the tick box or Space picks it, Shift-tick picks a run', async () => {
    const ids = await addQuestions(page, [{ html: 'P1' }, { html: 'P2' }, { html: 'P3' }, { html: 'P4' }]);
    await select(page, []); await page.evaluate(() => Object.assign(window.__tb.ui(), { q: 'P', sort: 'bank' }));
    await place('pick', 'search');
    const row = i => page.locator('#qlist .qrow', { hasText: 'P' + i });
    await row(2).locator('.qr-main').click();
    assert.match(await page.textContent('#pkPrev'), /P2/, 'the whole question on the right');
    assert.equal(await page.evaluate(() => window.__tb.state.selected.length), 0, 'a click only shows it');
    await row(1).locator('input[data-pick]').click();
    await row(4).locator('input[data-pick]').click({ modifiers: ['Shift'] });
    assert.deepEqual((await page.evaluate(() => window.__tb.state.selected)).sort(), ids.slice().sort(), 'P1 to P4 picked');
    await row(2).locator('.qr-main').click(); await page.keyboard.press('Space');
    assert.equal(await page.evaluate(() => window.__tb.state.selected.length), 3, 'Space takes it off');
    await page.keyboard.press('ArrowDown'); assert.match(await page.textContent('#pkPrev'), /P3/, 'arrow keys move');
    await page.click('#pkTick'); assert.equal(await page.evaluate(() => window.__tb.state.selected.length), 2, 'the button on the right takes it off too');
    assert.match(await page.textContent('#docbar'), /2 questions on the Algebra 1 test · \d+ points · 2 /, 'the bar along the bottom');
    await page.evaluate(() => { window.__tb.ui().q = ''; });
  });
  test('an empty test points to 1 Pick questions; 3 Print shows only the recap', async () => {
    await select(page, []);
    await place('setup', 'questions');
    await page.click('#selPick');
    assert.equal(await page.evaluate(() => document.querySelector('#main').dataset.place), 'pick');
    await place('print', 'preview');
    assert.ok(!(await page.isVisible('.pvcard')), 'no preview, versions or print buttons with nothing to print');
    assert.match(await page.textContent('#recap'), /Nothing to print yet/);
  });
});

describe('picking all at once and copies of banks', () => {
  test('1 Pick questions opens on By topic, then Search; Browse banks is the last tab', async () => {
    await addQuestions(page, [{ html: 'Order' }]);
    await page.evaluate(() => { const u = window.__tb.ui(); if (u.subs) delete u.subs.pick; });
    await page.click('#tabs [data-tab="pick"]');
    const tabs = await page.$$eval('.subtabs [data-sub]', b => b.map(x => x.dataset.sub));
    assert.deepEqual([tabs[0], tabs[1], tabs[tabs.length - 1]], ['topics', 'search', 'browse']);
    assert.equal(await page.evaluate(() => window.__tb.fn.curSub('pick')), 'topics');
  });
  test('Select all and Deselect all pick every question shown, with Undo', async () => {
    const ids = await addQuestions(page, [{ html: 'SelX one' }, { html: 'SelX two' }, { html: 'SelX three' }]);
    await select(page, []); await page.evaluate(() => { window.__tb.ui().q = 'SelX'; });
    await place('pick', 'search');
    assert.ok(await page.isDisabled('#selNone'));
    await page.click('#selAll');
    assert.deepEqual((await page.evaluate(() => window.__tb.state.selected)).sort(), ids.slice().sort());
    assert.ok(await page.isDisabled('#selAll'));
    await page.click('#selNone');
    assert.equal(await page.evaluate(() => window.__tb.state.selected.length), 0);
    await page.evaluate(() => { window.__tb.ui().q = ''; });
  });
  test('Duplicate makes a bank of copies; changing a copy leaves the original alone', async () => {
    const ids = await addQuestions(page, [{ html: 'Dup A', bank: 'DupBank' }, { html: 'Dup B', bank: 'DupBank' }]);
    await page.evaluate(() => window.__tb.fn.copyBank('DupBank'));
    const r = await page.evaluate(ids => { const S = window.__tb.state, c = S.questions.filter(q => q.bank === 'DupBank (copy)');
      c[0].html = 'Changed copy'; return { n: c.length, newIds: c.every(q => !ids.includes(q.id)), orig: S.questions.filter(q => ids.includes(q.id)).map(q => q.html) }; }, ids);
    assert.equal(r.n, 2); assert.ok(r.newIds, 'copies have their own ids');
    assert.deepEqual(r.orig, ['Dup A', 'Dup B'], 'the original bank is unchanged');
    await page.evaluate(() => window.__tb.fn.copyBank('DupBank'));
    assert.equal(await page.evaluate(() => window.__tb.state.questions.filter(q => q.bank === 'DupBank (copy 2)').length), 2);
  });
  test('a colleague’s bank copies into your own private bank that remembers where it came from', async () => {
    await page.evaluate(() => { const S = window.__tb.state; ['Col 1', 'Col 2'].forEach((h, i) => S.questions.push(window.__tb.normalize({ questions: [{ id: 'col' + i, html: h, type: 'sa', bank: 'Their bank', courses: [S.course], owner: 'u-col', ownerName: 'Pat', visibility: 'public', canEdit: false }] }).questions[0])); });
    await page.evaluate(() => { const S = window.__tb.state; S.questions.filter(q => q.id.startsWith('col')).forEach(q => { q.owner = 'u-col'; q.ownerName = 'Pat'; q.visibility = 'public'; }); window.__tb.fn.copyBank('sh:u-col|Their bank'); });
    const c = await page.evaluate(() => window.__tb.state.questions.filter(q => q.bank === 'Their bank' && !q.owner));
    assert.equal(c.length, 2);
    assert.ok(c.every(q => !q.visibility && q.origin && q.origin.owner === 'u-col' && q.courses.length === 1), 'private, yours, with its origin');
  });
});

describe('Include other courses on 1 Pick questions (Plan 6)', () => {
  test('starts on the document’s course; ticking Include other courses shows every course, and its questions can be picked', async () => {
    await page.evaluate(() => { const T = window.__tb, st = T.state; st.courses = [st.course, 'Math A']; const c = st.course;
      st.questions.push({ id: 'cf-1', courses: [c], type: 'tf', html: 'Here question', answer: 'T', bank: 'Mine' }, { id: 'cf-2', courses: ['Math A'], type: 'tf', html: 'Old Math A question', answer: 'T', bank: 'Old' });
      T.state = T.normalize(st); T.ui().crs = 'Math A'; });
    await place('pick', 'search');
    assert.equal(await page.$eval('#fcrs', e => e.type + e.checked), 'checkboxfalse', 'an old course choice means the document’s course');
    let shown = await page.$$eval('#qlist .qrow', e => e.map(x => x.textContent).join('|'));
    assert.match(shown, /Here question/); assert.doesNotMatch(shown, /Old Math A/);
    await page.check('#fcrs');
    assert.equal(await page.$$eval('#qlist .qrow', e => e.length), 2);
    assert.match(await page.textContent('#qlist .qrow:has-text("Old Math A")'), /Math A/, 'says its course');
    assert.match(await page.textContent('#chips'), /Other courses: included/);
    await page.click('#qlist .qrow:has-text("Old Math A") input[data-pick]');
    assert.ok(await page.evaluate(() => window.__tb.state.selected.includes('cf-2')), 'a question from another course goes on the document');
    await page.evaluate(() => { const T = window.__tb, c = T.state.course; T.fn.switchCourse('Math A'); T.fn.switchCourse(c); });
    assert.ok(await page.evaluate(() => window.__tb.state.selected.includes('cf-2')));
    // Browse banks follows the same tick box
    await page.evaluate(() => { window.__tb.ui().crs = ''; window.__tb.ui().brBank = ''; });
    await place('pick', 'browse');
    assert.doesNotMatch(await page.textContent('.br-cards'), /Old/);
    await page.check('#fcrs');
    assert.match(await page.textContent('.br-cards'), /Old/);
    await page.evaluate(() => { window.__tb.ui().crs = ''; });
  });
});

describe('putting questions in order', () => {
  test('a Review lists open response then multiple choice with printed numbers; drag, type a number, keys, Sort', async () => {
    const ids = await addQuestions(page, [{ type: 'mc', html: 'MC one' }, { type: 'es', html: 'Open one' }, { type: 'mc', html: 'MC two' }, { type: 'es', html: 'Open two' }, { type: 'mc', html: 'MC three' }]);
    await select(page, ids); await page.evaluate(() => { window.__tb.state.settings.docType = 'review'; });
    await place('setup', 'questions');
    const order = () => page.$$eval('#selList li[data-sq]', l => l.map(x => x.querySelector('.selnum').value + ':' + x.querySelector('.t').textContent.replace(/^(MC|Open)/, '').replace(/Topic$/, '').trim()));
    assert.deepEqual(await page.$$eval('#selList .sel-h b', h => h.map(x => x.textContent)), ['Open response', 'Multiple choice']);
    assert.deepEqual(await order(), ['1:Open one', '2:Open two', '3:MC one', '4:MC two', '5:MC three']);
    const box = page.locator('[data-num="' + ids[0] + '"]'); await box.fill('5'); await box.press('Enter');
    assert.deepEqual((await order()).slice(2), ['3:MC two', '4:MC three', '5:MC one'], 'typed 5');
    const b2 = page.locator('[data-num="' + ids[2] + '"]'); await b2.fill('1'); await b2.press('Enter');
    assert.match(await page.textContent('.toast'), /Multiple choice are numbers 3–5/, 'stays in its own section');
    await page.locator('[data-drag="' + ids[3] + '"]').dragTo(page.locator('li[data-sq="' + ids[1] + '"]'), { targetPosition: { x: 50, y: 3 } });
    assert.deepEqual((await order()).slice(0, 2), ['1:Open two', '2:Open one'], 'dragged');
    await page.focus('[data-drag="' + ids[2] + '"]'); await page.keyboard.press('ArrowDown');
    assert.deepEqual((await order()).slice(2), ['3:MC three', '4:MC two', '5:MC one'], 'arrow key');
    await page.click('.toast button'); // Undo
    assert.deepEqual((await order()).slice(2), ['3:MC two', '4:MC three', '5:MC one'], 'undo');
    await page.evaluate(() => { const s = window.__tb.state.settings; s.docType = 'test'; s.group = false; });
    await place('setup', 'questions');
    await page.selectOption('#selSort', 'type');
    assert.deepEqual((await order()).map(x => x.split(':')[1].split(' ')[0]), ['MC', 'MC', 'MC', 'Open', 'Open'], 'sorted by type');
    await page.evaluate(() => { window.__tb.state.settings.docType = 'test'; });
  });
});

describe('moving whole parts and bimodal without choices (Plan 5 release 3)', () => {
  const heads = () => page.$$eval('#selList .sel-h b', h => h.map(x => x.textContent));
  test('a Review swaps its sections; numbers follow; Undo puts them back', async () => {
    const ids = await addQuestions(page, [{ type: 'mc', html: 'MC one' }, { type: 'es', html: 'Open one' }, { type: 'mc', html: 'MC two' }]);
    await select(page, ids); await page.evaluate(() => { const s = window.__tb.state.settings; s.docType = 'review'; s.partOrder = {}; });
    await place('setup', 'questions');
    assert.deepEqual(await heads(), ['Open response', 'Multiple choice']);
    await page.focus('[data-gdrag="1"]'); await page.keyboard.press('ArrowUp');
    assert.deepEqual(await heads(), ['Multiple choice', 'Open response']);
    assert.equal(await page.$eval('[data-num="' + ids[1] + '"]', e => e.value), '3', 'the open question is now number 3');
    const html = await page.evaluate(() => { const f = window.__tb.fn; return f.testHtml(f.labelItems(f.buildVersion(0)), 0); });
    assert.ok(html.indexOf('Multiple Choice Questions') < html.indexOf('Short/Extended'), 'prints in the new order');
    await page.click('.toast button');
    assert.deepEqual(await heads(), ['Open response', 'Multiple choice'], 'undo');
    // drag the header
    await page.locator('[data-gdrag="1"]').dragTo(page.locator('#selList .sel-h[data-gh="0"]'));
    assert.deepEqual(await heads(), ['Multiple choice', 'Open response'], 'dragged');
    await page.evaluate(() => { window.__tb.state.settings.partOrder = {}; });
  });
  test('a Test renumbers its parts; a Lesson moves Practice first with its Success Criteria', async () => {
    const ids = await addQuestions(page, [{ type: 'mc', html: 'MC one', points: 2 }, { type: 'es', html: 'Open one', points: 4 }]);
    await select(page, ids); await page.evaluate(() => { const s = window.__tb.state.settings; s.docType = 'test'; s.group = true; s.partOrder = {}; });
    await place('setup', 'questions');
    assert.deepEqual(await heads(), ['Part I', 'Part II']);
    await page.focus('[data-gdrag="1"]'); await page.keyboard.press('ArrowUp');
    assert.deepEqual(await heads(), ['Part I', 'Part II'], 'still Part I, II');
    assert.match(await page.textContent('#selList li[data-g="0"]:not(.sel-h)'), /Open one/, 'the open part is first');
    const html = await page.evaluate(() => { const f = window.__tb.fn; return f.testHtml(f.labelItems(f.buildVersion(0)), 0); });
    assert.ok(html.indexOf('Open one') < html.indexOf('MC one'));
    assert.match(html, /cl-pname">Part I<[\s\S]*Open one[\s\S]*cl-pname">Part II</);
    const les = await page.evaluate(() => { const T = window.__tb, s = T.state.settings, f = T.fn; s.docType = 'lesson'; s.success = 'I can do it'; s.partOrder = { lesson: ['practice', 'warmup', 'example'] };
      s.roles = {}; s.roles[T.state.selected[0]] = 'warmup'; return f.testHtml(f.labelItems(f.buildVersion(0)), 0); });
    assert.ok(les.indexOf('Success Criteria') < les.indexOf('Practice') && les.indexOf('Practice') < les.indexOf('Warm Up'), 'Practice (with Success Criteria) first');
    await page.evaluate(() => { const s = window.__tb.state.settings; s.docType = 'test'; s.partOrder = {}; s.success = ''; s.roles = {}; });
  });
  test('a bimodal printed without choices goes with the short answers and shows SA', async () => {
    const ids = await addQuestions(page, [{ type: 'mc', html: 'MC one', points: 2 }, { type: 'bm', html: 'Bimodal one', points: 2 }, { type: 'sa', html: 'Short one', points: 2 }]);
    await select(page, ids); await page.evaluate(() => { const s = window.__tb.state.settings; s.docType = 'test'; s.group = true; s.bmMode = 'with'; s.bmOverride = {}; });
    await place('setup', 'questions');
    const partOf = (id) => page.$eval('#selList li[data-sq="' + id + '"]', e => e.dataset.g);
    assert.equal(await partOf(ids[1]), await partOf(ids[0]), 'with choices: with the multiple choice');
    await page.click('[data-bm="' + ids[1] + '"]');
    assert.equal(await partOf(ids[1]), await partOf(ids[2]), 'without choices: with the short answers');
    assert.equal(await page.$eval('#selList li[data-sq="' + ids[1] + '"] .badge', e => e.textContent), 'SA');
    assert.equal(await page.evaluate(id => window.__tb.state.questions.find(q => q.id === id).type, ids[1]), 'bm', 'still bimodal');
    await page.evaluate(() => { window.__tb.state.settings.bmOverride = {}; });
  });
});

describe('picture size and columns menus (Plan 5 release 4)', () => {
  test('a question with pictures gets a Pictures menu in Set up; Page style has Picture size, and Columns on a review', async () => {
    const pic = '<img class="q-img" src="data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='144pt' height='72pt'/>").toString('base64') + '" style="width:2in">';
    const ids = await addQuestions(page, [{ type: 'es', html: 'With a picture ' + pic }, { type: 'es', html: 'No picture' }]);
    await select(page, ids); await page.evaluate(() => { const s = window.__tb.state.settings; s.docType = 'review'; s.picSizes = {}; s.picSize = 'L'; s.columns = '1'; });
    await place('setup', 'questions');
    assert.equal(await page.$$eval('#selList [data-psz]', e => e.length), 1, 'only the question with a picture');
    await page.click('#selList .bmenu > summary');
    await page.selectOption('[data-psz="' + ids[0] + '"]', 'S');
    assert.equal(await page.evaluate(id => window.__tb.state.settings.picSizes[id], ids[0]), 'S');
    await place('setup', 'page');
    await page.selectOption('#pageStyle [data-set="picSize"]', 'M');
    await page.selectOption('#pageStyle [data-set="columns"]', '2');
    assert.deepEqual(await page.evaluate(() => [window.__tb.state.settings.picSize, window.__tb.state.settings.columns]), ['M', '2']);
    await page.evaluate(() => { const s = window.__tb.state.settings; s.docType = 'test'; });
    await place('setup', 'page');
    assert.equal(await page.$$eval('#pageStyle [data-set="columns"]', e => e.length), 0, 'tests and quizzes stay one column');
    await page.evaluate(() => { const s = window.__tb.state.settings; s.picSizes = {}; s.picSize = 'L'; s.columns = '1'; });
  });
});

describe('By topic (1 Pick questions; its own place on the rail until 2026-12-01)', () => {
  test('topics and subtopics by unit and section with questions, points and what is on the document; a subtopic opens Pick with its filters', async () => {
    const ids = await addQuestions(page, [
      { type: 'mc', html: 'Ref one', unit: '9', section: '2', topic: 'RefTrig', subtopic: 'use sine', points: 2, bank: 'Geometry_NG_Regents_2024-2026' },
      { type: 'es', html: 'Ref two', unit: '9', section: '2', topic: 'RefTrig', subtopic: 'use sine', points: 4, bank: 'Geometry_NG_eMathInstruction' },
      { type: 'es', html: 'Ref three', unit: '9, 10', section: '5', topic: 'RefCircles', subtopic: 'arc length', points: 2 }]);
    await select(page, [ids[1]]);
    await page.evaluate(() => { const st = window.__tb.state; if (!st.courses.includes('Geometry')) st.courses.push('Geometry'); st.questions.filter(q => /^Ref /.test(q.html)).forEach(q => { q.courses = ['Geometry']; q.course = 'Geometry'; }); window.__tb.fn.switchCourse('Geometry'); });
    await select(page, [ids[1]]);
    const rows = await page.evaluate(() => window.__tb.fn.topicRows('Geometry'));
    const u9 = rows.find(r => r.unit === '9'), sine = u9.rows.find(r => r.sub === 'use sine');
    assert.deepEqual([sine.ng, sine.n, sine.p, sine.d], [1, 2, 2, 1], 'one NG Regents question of two (eMath NG does not count), points from it only, one on the document');
    assert.ok(rows.find(r => r.unit === '10').rows.some(r => r.sub === 'arc length'), 'a question with two units counts in both');
    assert.deepEqual(await page.evaluate(() => ['Algebra 1', 'Geometry', 'Algebra II', 'Geometry/Algebra 2 Advanced', 'Algebra 2 / Precalculus Advanced', 'AP Calculus', 'Precalculus'].map(window.__tb.fn.regentsCourse)),
      [true, true, true, true, true, false, false], 'NG only in Regents courses');
    const ap = await page.evaluate(() => { const st = window.__tb.state; st.questions.filter(q => /^Ref /.test(q.html)).forEach(q => { q.courses = ['Geometry', 'AP Calculus']; }); if (!st.courses.includes('AP Calculus')) st.courses.push('AP Calculus');
      return window.__tb.fn.topicRows('AP Calculus').find(r => r.unit === '9').rows.find(r => r.sub === 'use sine').p; });
    assert.equal(ap, 6, 'any other course: points of all its questions');
    assert.equal(await page.$('#tabs [data-tab="topics"]'), null, 'no Topics place on the rail');
    await page.evaluate(() => { window.__tb.ui().tab = 'topics'; window.__tb.render(); });
    assert.equal(await page.evaluate(() => window.__tb.fn.curSub('pick')), 'topics', 'a saved Topics place opens By topic');
    assert.match(await page.textContent('#topicsCard'), /Unit 9[\s\S]*RefTrig[\s\S]*use sine/);
    assert.equal(await page.$$eval('#topicsCard select', e => e.map(x => x.id).join()), 'refDoc', 'only On document: the course is on the document line (Plan 6)');
    assert.deepEqual(await page.$$eval('#topicsCard thead th', e => e.map(x => x.textContent).slice(3)), ['Next Gen questions', 'Next Gen points', 'All questions', 'On document', 'How many?']);
    // How many?: questions not on the document yet, drawn at random, added with Undo
    const box = page.locator('#topicsCard tr', { hasText: 'use sine' }).locator('[data-tn]');
    assert.equal(await box.getAttribute('max'), '1', 'one of the two is already on the document');
    await box.fill('5'); assert.equal(await box.inputValue(), '1', 'no more than are left');
    assert.match(await page.textContent('#tpAdd'), /Adding 1 question · 2 points/);
    await page.click('#tpGo');
    assert.deepEqual((await page.evaluate(() => window.__tb.state.selected)).sort(), [ids[0], ids[1]].sort());
    await page.click('#toastUndo'); await select(page, [ids[1]]);
    await place('pick', 'topics');
    // a saved document of the course
    await page.evaluate(([a, b]) => { const st = window.__tb.state; st.savedTests = (st.savedTests || []).concat([{ id: 'sv-ref', name: 'Unit 9 Quiz', course: st.course, selected: [a, b], questions: [] }]); }, [ids[0], ids[2]]);
    await page.click('#tabs [data-tab="bank"]'); await place('pick', 'topics');
    await page.selectOption('#refDoc', 'sv-ref');
    assert.match(await page.textContent('#topicsCard tr.ref-on'), /use sine/, 'counts the saved document’s questions');
    await page.click('#topicsCard [data-ref*="use sine"]');
    assert.deepEqual(await page.evaluate(() => { const u = window.__tb.ui(); return [u.tab, u.unit, u.section, u.topic, u.sub]; }), ['pick', '9', '2', 'RefTrig', 'use sine']);
    assert.equal(await page.$$eval('#qlist .qrow', e => e.length), 2);
    await page.evaluate(() => { const u = window.__tb.ui(); u.unit = u.section = u.topic = u.sub = ''; });
  });
  test('tidied (design review 2026-12-07): a topic is named once, the open document is listed once, the table stays put while typing', async () => {
    await addQuestions(page, [
      { type: 'mc', html: 'Tidy one', unit: '3', section: '1', topic: 'TidyTopic', subtopic: 'first skill', points: 2 },
      { type: 'mc', html: 'Tidy two', unit: '3', section: '1', topic: 'TidyTopic', subtopic: 'second skill', points: 2 }]);
    await page.evaluate(() => { const st = window.__tb.state; st.savedTests = []; st.settings.savedId = null; });
    await place('start'); await page.fill('#ndName', 'Tidy Test'); await page.click('#ndGo');
    await place('pick', 'topics');
    const names = await page.$$eval('#topicsCard tbody tr', rs => rs.filter(r => /skill/.test(r.textContent)).map(r => { const c = r.children[1].cloneNode(true); c.querySelectorAll('.sr').forEach(x => x.remove()); return c.textContent.trim(); }));
    assert.deepEqual(names, ['TidyTopic', ''], 'the second row of the same topic leaves the name out (screen readers still hear it)');
    const opts = await page.$$eval('#refDoc option', o => o.map(x => x.textContent));
    assert.deepEqual(opts.filter(t => /Tidy Test/.test(t)), ['Tidy Test (open now)'], 'the open document is listed once');
    const box = page.locator('#topicsCard tr', { hasText: 'first skill' }).locator('[data-tn]');
    const y0 = await box.evaluate(e => e.getBoundingClientRect().top);
    await box.fill('1');
    assert.ok(await page.isVisible('#tpAdd'));
    assert.equal(await box.evaluate(e => e.getBoundingClientRect().top), y0, 'the Adding bar does not push the table down');
    await page.click('#tpClear');
  });
});

describe('Documents (Plan 6)', () => {
  const stubPrint = () => page.evaluate(() => { window.print = () => setTimeout(() => window.dispatchEvent(new Event('afterprint')), 10); });
  const docs = () => page.evaluate(() => window.__tb.state.savedTests.map(t => [t.name, t.course, (t.settings || {}).docType, (t.selected || []).length]));
  test('start a document with a name, course and type; it is saved as you work; the document line changes it', async () => {
    const ids = await addQuestions(page, [{ html: 'One' }, { html: 'Two' }]);
    await page.evaluate(() => { const st = window.__tb.state; st.savedTests = []; st.selected = []; st.settings.savedId = null; if (!st.courses.includes('Math A')) st.courses.push('Math A'); });
    await place('start');
    await page.fill('#ndName', 'Unit 4 Quiz'); await page.click('[data-ndtype="quiz"]'); await page.click('#ndGo');
    const course = await page.evaluate(() => window.__tb.state.course);
    assert.deepEqual(await docs(), [['Unit 4 Quiz', course, 'quiz', 0]], 'saved the moment it starts');
    assert.equal(await page.evaluate(() => window.__tb.ui().tab), 'pick');
    assert.match(await page.textContent('#docline .dl-now'), /Unit 4 Quiz.*Quiz/);
    await select(page, ids); await page.evaluate(() => window.__tb.fn.persist());
    assert.deepEqual(await docs(), [['Unit 4 Quiz', course, 'quiz', 2]], 'picking is saved without a Save button');
    await page.click('#dlChange'); await page.fill('#dlName', 'Unit 4 Quiz A'); await page.click('#docline [data-doctype="test"]');
    await page.evaluate(() => window.__tb.fn.persist());
    assert.deepEqual(await docs(), [['Unit 4 Quiz A', course, 'test', 2]]);
    await page.evaluate(() => { window.__tb.ui().dlEdit = false; });
    // a new one starts empty, with the last document's settings of its course and type
    await settings(page, { fontSize: 14 }); await page.evaluate(() => window.__tb.fn.persist());
    await page.click('#dlNew');
    assert.equal(await page.evaluate(() => window.__tb.ui().tab), 'start');
    await page.fill('#ndName', 'Unit 5 Exam'); await page.click('#ndGo');
    const s = await page.evaluate(() => window.__tb.state);
    assert.deepEqual([s.selected.length, s.settings.fontSize, s.settings.docType], [0, 14, 'test']);
    // an empty document goes away when another opens
    await place('start');
    await page.click('[data-dopen]:has-text("Unit 4 Quiz A")');
    assert.deepEqual((await docs()).map(d => d[0]), ['Unit 4 Quiz A'], 'the empty Unit 5 Exam was removed');
    assert.equal(await page.evaluate(() => window.__tb.state.selected.length), 2);
  });
  test('Start from a copy; rename, duplicate, delete with Undo; Course filter', async () => {
    const ids = await addQuestions(page, [{ html: 'One' }]);
    await page.evaluate(() => { const st = window.__tb.state; st.savedTests = []; st.selected = []; st.settings.savedId = null; });
    await select(page, ids); await settings(page, { unitNum: '3', quarter: '1' }); await page.evaluate(() => window.__tb.fn.persist());
    assert.match((await docs())[0][0], /Unit 3 Exam/, 'questions picked with no document open start one, named from the title');
    await place('start');
    const first = await page.evaluate(() => window.__tb.state.savedTests[0].id);
    await page.selectOption('#ndFrom', first);
    assert.match(await page.inputValue('#ndName'), /Unit 3 Exam \(copy\)/);
    await page.fill('#ndName', 'Unit 3 Exam 2027'); await page.click('#ndGo');
    assert.deepEqual((await docs()).map(d => [d[0], d[3]]), [['Unit 3 Exam 2027', 1], [(await docs())[1][0], 1]], 'the copy has the questions');
    await place('start');
    const row = '#main tr:has-text("Unit 3 Exam 2027")';
    await page.click(row + ' .bmenu summary'); await page.click(row + ' [data-dren]');
    await page.fill('#main td.dn input', 'Unit 3, Nov 2026'); await page.keyboard.press('Enter');
    assert.equal((await docs())[0][0], 'Unit 3, Nov 2026');
    const r2 = '#main tr:has-text("Unit 3, Nov 2026")';
    await page.click(r2 + ' .bmenu summary'); await page.click(r2 + ' [data-ddup]');
    assert.equal((await docs())[0][0], 'Unit 3, Nov 2026 (copy)');
    const r3 = '#main tr:has-text("(copy)")';
    await page.click(r3 + ' .bmenu summary'); await page.click(r3 + ' [data-ddel]'); await page.click(r3 + ' [data-ddel]');
    assert.equal((await docs()).length, 2);
    await page.click('#toastUndo');
    assert.equal((await docs()).length, 3);
    await page.evaluate(() => { const st = window.__tb.state; if (!st.courses.includes('Math A')) st.courses.push('Math A'); });
    await place('start');
    await page.selectOption('#dlCrs', 'Math A');
    assert.match(await page.textContent('table.docs'), /No document matches/);
    await page.selectOption('#dlCrs', '');
  });
  test('the ⋯ menu shows above the table and closes with Esc or a click elsewhere; Unit # and Quarter # come from the name (design review 2026-12-07)', async () => {
    await page.evaluate(() => { const st = window.__tb.state; st.savedTests = []; st.selected = []; st.settings.savedId = null; });
    await place('start');
    await page.fill('#ndName', 'Q2 Unit 6 Exam'); await page.click('#ndGo');
    assert.deepEqual(await page.evaluate(() => [window.__tb.state.settings.unitNum, window.__tb.state.settings.quarter]), ['6', '2']);
    await page.click('#dlChange'); await page.fill('#dlName', 'Q2 Unit 7 Exam');
    assert.equal(await page.evaluate(() => window.__tb.state.settings.unitNum), '7', 'renaming moves a unit that came from the name');
    await page.evaluate(() => { window.__tb.state.settings.unitNum = '9'; });
    await page.fill('#dlName', 'Q2 Unit 8 Exam');
    assert.equal(await page.evaluate(() => window.__tb.state.settings.unitNum), '9', 'a unit she typed herself stays');
    await page.evaluate(() => { window.__tb.ui().dlEdit = false; });
    await place('start');
    const sum = '#main table.docs .bmenu summary';
    await page.click(sum);
    await page.waitForFunction(() => document.querySelector('#main table.docs .bm-pop').style.position === 'fixed');
    const vis = await page.evaluate(() => { const b = document.querySelector('#main table.docs [data-dren]'), r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!hit && b.contains(hit); });
    assert.ok(vis, 'Rename can be seen and clicked, not cut off by the table');
    await page.keyboard.press('Escape');
    assert.equal(await page.$('#main table.docs details.bmenu[open]'), null, 'Esc closes it');
    await page.click(sum); await page.click('#main h2');
    assert.equal(await page.$('#main table.docs details.bmenu[open]'), null, 'a click elsewhere closes it');
  });
  test('printing records the print date; a printed document keeps what was printed, or the latest on request', async () => {
    const ids = await addQuestions(page, [{ html: 'Original' }]);
    await page.evaluate(() => { const st = window.__tb.state; st.savedTests = []; st.selected = []; st.settings.savedId = null; });
    await select(page, ids); await place('print', 'preview');
    await stubPrint(); await page.click('[data-print="tests"]');
    const id = await page.evaluate(() => window.__tb.state.settings.savedId);
    assert.ok(await page.evaluate(() => !!window.__tb.state.savedTests[0].printedAt), 'print date recorded');
    await page.evaluate(q => { window.__tb.state.questions.find(x => x.id === q).html = 'Edited'; }, ids[0]);
    await page.evaluate(() => window.__tb.fn.persist());
    assert.match(JSON.stringify(await page.evaluate(() => window.__tb.state.savedTests[0].questions)), /Original/, 'auto-save keeps the printed questions');
    await page.evaluate(i => { window.__tb.fn.openSaved(i); window.__tb.render(); }, id);
    await place('print', 'preview');
    assert.match(await page.textContent('#docline .sv-frozen'), /1 question was edited/);
    assert.match(await page.textContent('#paper'), /Original/);
    await page.click('#svLatest');
    assert.match(await page.textContent('#paper'), /Edited/);
    assert.equal(await page.$('.sv-frozen'), null);
  });
});

describe('printing', () => {
  // What actually goes to the printer: the first version starts on page 1, each later one on a new page.
  const breaks = () => page.evaluate(() => [...document.querySelectorAll('#printRoot section')].map(x => getComputedStyle(x).breakBefore));
  for (const [label, kind, perVersion, want] of [['tests, one window per version', 'tests', true, ['auto']],
                                                  ['all versions in one window', 'tests', false, ['auto', 'page']],
                                                  ['answer keys', 'keys', true, ['auto', 'page']]]) {
    test('no blank first page: ' + label, async () => {
      const ids = await addQuestions(page, [{ html: 'One' }, { html: 'Two' }]);
      await select(page, ids); await settings(page, { versions: 2, perVersion });
      await gotoTab(page, 'print');
      await page.evaluate(() => { window.print = () => {}; });
      await page.click(`[data-print="${kind}"]`);
      await page.waitForFunction(() => document.querySelector('#printRoot section'));
      await page.emulateMedia({ media: 'print' });
      assert.deepEqual(await breaks(), want);
      await page.emulateMedia({ media: 'screen' });
    });
  }
});

describe('the preview shows letter-size pages', () => {
  test('pages are 8.5 x 11 in, numbered, never split a question, and keep the accommodated page breaks', async () => {
    const ids = await addQuestions(page, Array.from({ length: 24 }, (_, i) => ({ html: 'Question number ' + (i + 1) + ' about slope.' })));
    await select(page, ids); await settings(page, { docType: 'test', versions: 1 });
    await place('print', 'preview');
    await page.waitForFunction(() => document.querySelectorAll('#paper .pv-page').length > 1);
    const r = await page.evaluate(() => {
      const pages = [...document.querySelectorAll('#paper .pv-page')], m = document.querySelector('#pvMeasure'), t0 = m.getBoundingClientRect().top;
      const segs = [...document.querySelectorAll('#paper .pv-flow')].map(f => { const a = -parseFloat(f.style.marginTop); return [a, a + parseFloat(f.parentNode.style.height)]; });
      const split = [...m.querySelectorAll('.pt-q')].filter(q => { const b = q.getBoundingClientRect(), y0 = b.top - t0, y1 = b.bottom - t0; return !segs.some(([a, z]) => y0 >= a - 0.5 && y1 <= z + 0.5); }).length;
      return { n: pages.length, w: pages[0].offsetWidth, h: pages[0].offsetHeight, label: document.querySelector('#paper .pv-pn').textContent, heads: document.querySelectorAll('#paper .pv-head img').length, split };
    });
    assert.ok(r.n >= 2, 'more than one page');
    assert.deepEqual([r.w, r.h], [816, 1056], '8.5 x 11 inches');
    assert.equal(r.label, 'Page 1 of ' + r.n);
    assert.equal(r.heads, r.n, 'every page has its header');
    assert.equal(r.split, 0, 'no question is cut across two pages');
    // accommodated copy, 1 question per page: one page per question
    await page.evaluate(() => { const s = window.__tb.state.settings; s.accom = { on: true, perPage: 1, version: 0 }; window.__tb.ui().pv = 'acc'; window.__tb.render(); });
    await page.waitForFunction(() => document.querySelectorAll('#paper .pv-page').length >= 24);
    assert.equal(await page.evaluate(() => document.querySelectorAll('#paper .pv-page').length), 24);
  });
});
