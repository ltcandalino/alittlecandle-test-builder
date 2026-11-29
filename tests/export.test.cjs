// Downloads as files: Word (.docx) for now. Each file is checked from the outside (a real zip with
// well-formed XML parts) and by importing it back with the app's own Word importer.
const { test, describe, before, after, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const zlib = require('zlib');
const path = require('path');
const fs = require('fs');
const { launch, openApp, addQuestions, select, settings, gotoTab, OUT } = require('./helpers.cjs');
const { execFileSync, spawnSync } = require('child_process');
const os = require('os');

let browser, ctx, page, errors, ids;
before(async () => { browser = await launch(); });
after(async () => { await browser.close(); });
beforeEach(async () => {
  ({ context: ctx, page, errors } = await openApp(browser));
  ids = await addQuestions(page, [
    { type: 'mc', html: 'In △ABC, <span class="m-ov">AB</span> ≅ <span class="m-ov">BC</span>. Which angle is congruent to ∠A?', choices: ['∠B', '∠C', '∠ABC', 'none'], answer: 1 },
    { type: 'mc', html: 'Simplify <span class="m-frac"><span class="m-num">6x</span><span class="m-den">3</span></span>.', choices: ['2x', '3x'], answer: 0 },
    { type: 'tf', html: 'Arc <span class="m-acc m-arc">EF</span> is a semicircle.', answer: 'T' },
    { type: 'sa', html: 'Solve <span class="m">x<sup>2</sup> = 49</span> for <i>x</i> &gt; 0.', answer: '7', lines: 2 },
    { type: 'es', html: 'Prove it.<table><tr><td>Statements</td><td>Reasons</td></tr></table>', answer: 'SAS', points: 4 },
  ]);
  await select(page, ids);
  await settings(page, { headerText: 'Geometry', quarter: '1', unitNum: '3', versions: 2 });
});
afterEach(async () => { const e = errors.slice(); await ctx.close(); assert.deepEqual(e, [], 'page errors'); });

// Reads a zip (stored or deflated entries) into {name: Buffer}.
function unzip(buf) {
  const out = {}, end = buf.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let p = buf.readUInt32LE(end + 16);
  for (let i = 0, n = buf.readUInt16LE(end + 10); i < n; i++) {
    const method = buf.readUInt16LE(p + 10), size = buf.readUInt32LE(p + 20), nameLen = buf.readUInt16LE(p + 28), extra = buf.readUInt16LE(p + 30), comment = buf.readUInt16LE(p + 32), off = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const ls = off + 30 + buf.readUInt16LE(off + 26) + buf.readUInt16LE(off + 28), data = buf.subarray(ls, ls + size);
    out[name] = method === 8 ? zlib.inflateRawSync(data) : Buffer.from(data);
    p += 46 + nameLen + extra + comment;
  }
  return out;
}
const makeFile = (fmt, kind) => page.evaluate(async ([fmt, kind]) => {
  const blob = await window.__tb.fn.exp()[fmt](kind), u8 = new Uint8Array(await blob.arrayBuffer());
  let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  return btoa(s);
}, [fmt, kind]).then(b64 => Buffer.from(b64, 'base64'));
const makeDocx = (kind) => makeFile('docx', kind);
const PDFLATEX = spawnSync('pdflatex', ['--version']).status === 0;
const wellFormed = (xml) => page.evaluate(x => !new DOMParser().parseFromString(x, 'application/xml').querySelector('parsererror'), xml);

describe('Word (.docx)', () => {
  test('a real Word package: every part is well-formed, small, with the expected pieces', async () => {
    const buf = await makeDocx('both');
    fs.writeFileSync(path.join(OUT, 'export-test.docx'), buf);
    const z = unzip(buf);
    for (const n of ['[Content_Types].xml', '_rels/.rels', 'word/document.xml', 'word/styles.xml', 'word/_rels/document.xml.rels'])
      assert.ok(z[n], n + ' is in the file');
    for (const [n, d] of Object.entries(z)) if (/\.(xml|rels)$/.test(n)) assert.ok(await wellFormed(d.toString('utf8')), n + ' is well-formed XML');
    assert.ok(buf.length < 60000, 'small: ' + buf.length + ' bytes');
    const doc = z['word/document.xml'].toString('utf8');
    assert.equal((doc.match(/<w:pgNumType w:start="1"\/>/g) || []).length, 4, 'two versions + two keys, page numbers start again');
    assert.equal((doc.match(/<w:sectPr>/g) || []).length, 6, 'the part after multiple choice is a Word section of its own (its pages have no computations box)');
    assert.match(doc, /<m:bar>/, 'segment marks are Word equations');
    assert.match(doc, /<m:f>/, 'fractions are Word equations');
    assert.match(doc, /<m:groupChr>/, 'arc marks are Word equations');
    assert.match(doc, /<w:tbl>/, 'tables stay tables');
    assert.match(doc, /Answer Key/, 'keys are included');
    assert.match(doc, /w:pgNumType w:start="1"/, 'page numbers restart for each version');
    assert.match(doc, /<m:oMath><m:sSup><m:e><m:r><m:t xml:space="preserve">x<\/m:t><\/m:r><\/m:e><m:sup>.*?2.*?<\/m:sup><\/m:sSup>.*?=.*?49.*?<\/m:oMath>/, 'a math span is one Word equation, x² a real superscript');
    const spacing = doc.match(/<w:spacing [^>]*>/g);
    assert.ok(spacing.every(x => /w:before="0" w:after="0"/.test(x)), 'no space before or after any paragraph');
    const auto = spacing.filter(x => /lineRule="auto"/.test(x));
    assert.ok(auto.some(x => /w:line="240"/.test(x)) && auto.every(x => /w:line="(240|276)"/.test(x)), 'question text single, stacked and 2 x 2 choices (and keys) 1.15');
    assert.match(doc, /<w:pgMar w:top="1440" w:right="1080" w:bottom="1440" w:left="1080" w:header="720" w:footer="720"/, '1 in and 0.75 in margins');
    assert.match(doc, /<w:gridCol w:w="576"\/><w:gridCol w:w="8494"\/>/, 'multiple choice: 0.4 + 5.9 in borderless table');
    assert.match(doc, /<w:gridCol w:w="730"\/><w:gridCol w:w="9350"\/>/, 'open response: 0.51 + 6.49 in borderless table');
    assert.match(doc, /In ΔABC/, 'triangles are Δ');
    assert.equal((doc.match(/Use this space for computations/g) || []).length, 2, 'the box is beside the first question of the part in each version');
    assert.equal(Object.entries(z).filter(([n, d]) => /word\/header/.test(n) && /Use this space for computations/.test(d.toString('utf8'))).length, 2, 'and in the page header of the pages after it');
    const numbering = z['word/numbering.xml'].toString('utf8');
    assert.match(numbering, /<w:lvlText w:val="%1\."\/>.*<w:ind w:left="360" w:hanging="360"\/>/, 'question numbers are Word numbering, wrapped lines line up with the text');
    assert.equal((numbering.match(/<w:abstractNumId w:val="0"\/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"\/>/g) || []).length, 2, 'each version starts again at 1');
    assert.equal((numbering.match(/<w:abstractNumId w:val="1"\/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"\/>/g) || []).length, 4, 'answer choices are a Word list starting at a. in each question');
    assert.equal((doc.match(/<w:numPr>/g) || []).length, 10 + 2 * 6, 'every question and every choice is numbered by Word');
    const heads = Object.entries(z).filter(([n]) => /word\/header\d+\.xml/.test(n)).map(([, d]) => d.toString('utf8'));
    assert.equal(heads.filter(h => /Name: /.test(h) && /Unit 3/.test(h)).length, 2, 'Name/Date and the title line are in each version’s first-page header');
    assert.doesNotMatch(doc, /Name: /, 'and not in the body');
    assert.equal(Object.entries(z).filter(([n, d]) => /word\/footer\d+\.xml/.test(n) && /v\. [12]/.test(d.toString('utf8'))).length, 2, 'first-page footer says the version');
  });
  test('import it back with the app’s own Word importer: the questions come back', async () => {
    await settings(page, { versions: 1 });
    const buf = await makeDocx('tests');
    const res = await page.evaluate(async (b64) => {
      const bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const r = await DOCX.parse(u8.buffer, 'roundtrip.docx');
      return r.questions.map(q => ({ text: q.html.replace(/<[^>]+>/g, '').trim(), choices: (q.choices || []).length }));
    }, buf.toString('base64'));
    assert.ok(res.length >= 5, 'found ' + res.length + ' questions');
    assert.ok(res.some(q => /Which angle is congruent/.test(q.text) && q.choices === 4));
    assert.ok(res.some(q => /Solve x/.test(q.text)));
    assert.ok(res.some(q => /Simplify/.test(q.text) && q.choices === 2));
  });
  test('the answer keys get a blank page header, and an accommodated copy is its own section', async () => {
    await settings(page, { accom: { on: true, font: 'OpenDyslexic', size: 'l' } });
    const z = unzip(await makeDocx('both'));
    const doc = z['word/document.xml'].toString('utf8');
    assert.equal((doc.match(/<w:pgNumType w:start="1"\/>/g) || []).length, 5);
    assert.match(z['word/styles.xml'].toString('utf8'), /w:ascii="OpenDyslexic"[^>]*\/><w:sz w:val="28"/, 'accommodated font and 14 pt');
    const blanks = Object.entries(z).filter(([n, d]) => /word\/header\d+\.xml/.test(n) && !/<w:t[ >]/.test(d.toString('utf8')));
    assert.equal(blanks.length, 2, 'one blank header per key section');
  });
  test('Format menu: Word changes the buttons to Download and saves a .docx', async () => {
    await gotoTab(page, 'print');
    await page.selectOption('#fmtSel', 'docx');
    assert.match(await page.textContent('[data-print="both"]'), /^Download /);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-print="keys"]')]);
    assert.equal(dl.suggestedFilename(), 'Geometry Quarter 1 – Unit 3 Exam - answer keys.docx');
    assert.ok(await page.evaluate(() => !!window.__tb.state.savedTests[0]), 'downloading saves the test too');
    await page.selectOption('#fmtSel', 'print');
    assert.match(await page.textContent('[data-print="both"]'), /^Print /);
  });
});

describe('drawn pictures (SVG)', () => {
  test('Word gets them sharp (300 dpi at their printed size) in the label font picked', async () => {
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' width='72pt' height='36pt' viewBox='0 0 72 36'><style>.v{display:none}#arial{display:inline}#times:target{display:inline}#times:target~#arial{display:none}</style><g class='v' id='times'><rect width='72' height='36' fill='#00f'/></g><g class='v' id='arial'><rect width='72' height='36' fill='#f00'/></g></svg>";
    const [id] = await addQuestions(page, [{ type: 'sa', html: 'Use the picture. <img class="q-img" src="data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64') + '">', answer: '1' }]);
    await select(page, [id]);
    await settings(page, { versions: 1, picFont: 'Times' });
    const pngs = Object.entries(unzip(await makeDocx('tests'))).filter(([n]) => /^word\/media\/.*\.png$/.test(n)).map(([, d]) => d);
    const pic = pngs.find(d => d.readUInt32BE(16) === 300);
    assert.ok(pic, 'a 300 px wide picture for 1 inch; widths: ' + pngs.map(d => d.readUInt32BE(16)));
    assert.equal(pic.readUInt32BE(20), 150);
    const rgb = await page.evaluate((b) => new Promise((res) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'); c.width = 300; c.height = 150; const x = c.getContext('2d'); x.drawImage(i, 0, 0); res([...x.getImageData(150, 75, 1, 1).data].slice(0, 3).join()); }; i.src = 'data:image/png;base64,' + b; }), pic.toString('base64'));
    assert.equal(rgb, '0,0,255', 'the Times version');
  });
});

describe('tables from ExamView', () => {
  test('Word and LaTeX keep them ruled and centered', async () => {
    const [t] = await addQuestions(page, [{ type: 'sa', html: 'The table below lists metals.<table class="q-tbl q-grid"><tr><td><b>Metal</b></td><td><b>Density</b></td></tr><tr><td>Zinc</td><td>7.14</td></tr></table>Which is it?', answer: 'Zinc' }]);
    await select(page, [t]);
    const doc = unzip(await makeDocx('tests'))['word/document.xml'].toString('utf8');
    assert.match(doc, /<w:tblW w:w="4320" w:type="dxa"\/>.*?<w:jc w:val="center"\/><w:tblLayout/, 'two columns, 1.5 in each, centered');
    assert.match(doc, /<w:jc w:val="center"\/>.*?Zinc/);
    const tex = unzip(await makeFile('latex', 'tests'));
    const src = Object.entries(tex).find(([n]) => /\.tex$/.test(n))[1].toString('utf8');
    assert.match(src, /\\begin\{center\}\\begin\{tabular\}\{\|>\{\\centering\\arraybackslash\}p\{/);
    assert.match(src, /Zinc & 7\.14/);
  });
});

describe('Word: a review (her choices 2026-11-29)', () => {
  test('single spacing, Name/Date and title in the page 1 header, Word numbers and a. b. c. d. lists, no repeated heading, parts on one line, reference under the first line', async () => {
    const qs = await addQuestions(page, [
      { type: 'es', html: 'Triangle ABC has vertices A(0, 0), B(4, 0) and C(0, 3).<br>a. Find the length of AC.<br>b. Find the area.', points: 4, source: 'RevSrc' },
      { type: 'mc', html: 'Which point is on y = 2x + 1?', choices: ['(0, 1)', '(1, 1)', '(2, 0)', '(3, 3)'], answer: 0, source: 'RevSrc' },
      { type: 'mc', html: 'Find angle x in the diagram.<img class="q-img" src="data:image/svg+xml;base64,' + Buffer.from("<svg xmlns='http://www.w3.org/2000/svg' width='72pt' height='72pt'><rect width='72' height='72' fill='none' stroke='black'/></svg>").toString('base64') + '" style="width:1in">', choices: ['30°', '60°', '90°', '120°'], answer: 1, source: 'PicSrc' }]);
    await select(page, qs);
    await page.evaluate(() => Object.assign(window.__tb.state.settings, { docType: 'review', versions: 1, columns: '1', headerText: 'Geometry', unitNum: '3', title: '', labels: 'num' }));
    const z = unzip(await makeDocx('tests')), doc = z['word/document.xml'].toString('utf8'), num = z['word/numbering.xml'].toString('utf8');
    const hdrs = Object.keys(z).filter(n => /^word\/header\d+\.xml$/.test(n)).map(n => z[n].toString('utf8'));
    assert.ok(hdrs.some(h => /Name: /.test(h) && /Geometry Unit 3 Review/.test(h)), 'page 1 header has Name/Date and the title');
    assert.ok(hdrs.every(h => !/w:sz="10"/.test(h)), 'the test’s thicker header line');
    assert.doesNotMatch(doc, /Name: |Geometry Unit 3 Review<\/w:t>/, 'not in the page body');
    assert.doesNotMatch(doc, /w:line="276"/, 'single spacing');
    assert.doesNotMatch(doc, /<w:tblHeader\/>/, 'no table heading row Word would repeat on each page');
    assert.match(doc, /<w:t[^>]*>Multiple Choice Questions<\/w:t>/);
    assert.match(num, /<w:abstractNum w:abstractNumId="1">.*?<w:numFmt w:val="lowerLetter"\/><w:lvlText w:val="%1."\/>/, 'choices are always a. b. c. d., even when tests use (1) (2)');
    assert.ok((doc.match(/<w:numPr>/g) || []).length >= 6, 'question numbers and choices are Word lists');
    assert.match(doc, /\(a\)<\/w:t><\/w:r><w:r>(?:<w:rPr>.*?<\/w:rPr>)?<w:tab\/><\/w:r>.*?Find the length/, '(a) on the same line as its words');
    assert.ok(doc.indexOf('RevSrc') < doc.indexOf('(a)'), 'the reference comes right after the question’s first line');
    const at = doc.indexOf('Find angle x');
    assert.ok(at > 0 && doc.indexOf('PicSrc', at) < doc.indexOf('<w:drawing>', at), 'the reference goes above a picture in the first line');
    await page.evaluate(() => Object.assign(window.__tb.state.settings, { docType: 'test', versions: 2, labels: 'lowerdot' }));
  });
});

describe('two columns (reviews and lessons)', () => {
  test('Word: each band is one two-cell row that never splits; LaTeX: two minipages with plain tables, and it compiles', async () => {
    const qs = await addQuestions(page, [1, 2, 3, 4, 5, 6].map(i => ({ type: 'es', html: 'Column question ' + i + ': prove it.', space: 1.5, points: 4 })));
    await select(page, qs);
    await page.evaluate(() => Object.assign(window.__tb.state.settings, { docType: 'review', columns: '2', versions: 1 }));
    const doc = unzip(await makeDocx('tests'))['word/document.xml'].toString('utf8');
    assert.match(doc, /<w:tr><w:trPr><w:cantSplit\/><\/w:trPr><w:tc><w:tcPr><w:tcW w:w="5040" w:type="dxa"\/>.*?Column question 1.*?<\/w:tc><w:tc><w:tcPr><w:tcW w:w="5040"/, 'two cells, 3.5 in each');
    const z = unzip(await makeFile('latex', 'tests')), texName = Object.keys(z).find(n => n.endsWith('.tex')), tex = z[texName].toString('utf8');
    assert.match(tex, /\\noindent\\begin\{minipage\}\[t\]\{3\.35in\}\\vspace\{0pt\}\\raggedright \\begin\{tabular\}/, 'a review table inside a column is a tabular');
    assert.match(tex, /\\end\{minipage\}\\hfill\\begin\{minipage\}/);
    await page.evaluate(() => Object.assign(window.__tb.state.settings, { docType: 'test', columns: '1', versions: 2 }));
    if (!PDFLATEX) return;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alctb-cols-'));
    for (const [n, d] of Object.entries(z)) { fs.mkdirSync(path.dirname(path.join(dir, n)), { recursive: true }); fs.writeFileSync(path.join(dir, n), d); }
    const r = spawnSync('pdflatex', ['-interaction=nonstopmode', '-halt-on-error', texName], { cwd: dir, encoding: 'utf8' });
    assert.equal(r.status, 0, 'pdfLaTeX compiles it:\n' + (r.stdout || '').split('\n').filter(l => /^!|^l\.\d/.test(l)).join('\n'));
  });
});

describe('LaTeX (.zip with .tex and pictures)', () => {
  test('exam class, real LaTeX math and symbols, one section per version and key', async () => {
    await page.evaluate(id => { window.__tb.state.questions.find(q => q.id === id).html += ' <img src="' + (() => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; return c.toDataURL('image/png'); })() + '" style="width:1in">'; }, ids[4]);
    const z = unzip(await makeFile('latex', 'both'));
    const texName = Object.keys(z).find(n => n.endsWith('.tex')), tex = z[texName].toString('utf8');
    assert.match(texName, /^Geometry-Quarter-1-Unit-3-Exam---tests-and-keys\.tex$/);
    assert.match(tex, /\\documentclass\[12pt\]\{exam\}/);
    assert.match(tex, /\\overline\{\\mathrm\{AB\}\}/, 'segment bar');
    assert.match(tex, /\\dfrac\{/, 'fraction');
    assert.match(tex, /\\overset\{\\frown\}/, 'arc');
    assert.match(tex, /\\newunicodechar\{∠\}\{\\ensuremath\{\\angle\}\}/, 'angle symbol set up');
    assert.match(tex, /\\fillwithlines\{2\\linefillheight\}/, 'answer lines');
    assert.equal((tex.match(/\\setcounter\{page\}\{1\}/g) || []).length, 4, 'two versions + two keys');
    const pics = Object.keys(z).filter(n => n.startsWith('images/'));
    assert.equal(pics.length, 1, 'the picture is in the zip once');
    assert.ok(tex.includes('{' + pics[0] + '}'), 'and the .tex uses it');
    if (!PDFLATEX) return; // GitHub's machines have no LaTeX; on the Mac this compiles it for real
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alctb-tex-'));
    for (const [n, d] of Object.entries(z)) { fs.mkdirSync(path.dirname(path.join(dir, n)), { recursive: true }); fs.writeFileSync(path.join(dir, n), d); }
    const run = () => spawnSync('pdflatex', ['-interaction=nonstopmode', '-halt-on-error', texName], { cwd: dir, encoding: 'utf8' });
    let r = run(); r = run();
    assert.equal(r.status, 0, 'pdfLaTeX compiles it:\n' + (r.stdout || '').split('\n').filter(l => /^!|^l\.\d/.test(l)).join('\n'));
    assert.ok(fs.existsSync(path.join(dir, texName.replace(/\.tex$/, '.pdf'))));
    fs.copyFileSync(path.join(dir, texName.replace(/\.tex$/, '.pdf')), path.join(OUT, 'export-latex.pdf'));
  });
  test('Format menu: LaTeX downloads a .zip', async () => {
    await gotoTab(page, 'print');
    await page.selectOption('#fmtSel', 'tex');
    assert.match(await page.textContent('[data-print="both"]'), /^Download /);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-print="both"]')]);
    assert.equal(dl.suggestedFilename(), 'Geometry Quarter 1 – Unit 3 Exam - tests and keys.zip');
  });
});
