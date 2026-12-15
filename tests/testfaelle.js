// Prüft die Fälle aus TESTFAELLE.md automatisch im Browser.
// Aufruf im Repository-Ordner: node tests/testfaelle.js
// Voraussetzung: Node.js und Playwright mit Chromium.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const ROOT = path.join(__dirname, '..');
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'dedipro-'));
const R = [];
const rec = (nr, ok, note) => { R.push({ nr, ok, note }); console.log(`${nr}\t${ok ? 'bestanden' : 'NICHT bestanden'}\t${note}`); };

// Kontrast nach WCAG 2.1
function contrastOf(fg, bg) {
  const L = c => { const m = c.match(/[\d.]+/g).map(Number).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
  const a = L(fg), b = L(bg); return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

(async () => {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
  const server = http.createServer((q, s) => {
    let p = decodeURIComponent(new (require('url').URL)(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, path.normalize(p));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); s.end(); return; }
    s.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); s.end(fs.readFileSync(f));
  }).listen(0, '127.0.0.1');
  await new Promise(r => server.on('listening', r));
  const URL = `http://127.0.0.1:${server.address().port}/index.html`;

  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(URL);

  const S = () => page.evaluate(() => JSON.parse(localStorage.getItem('dedipro.v1') || 'null'));
  const go = async v => { await page.evaluate(v => location.hash = v, v); await page.waitForTimeout(80); };
  const pick = async (setup, method, beanName) => {
    await go('#bezug');
    await page.selectOption('#p-setup', setup);
    await page.selectOption('#p-method', method);
    await page.selectOption('#p-bean', { label: beanName });
    await page.waitForTimeout(50);
  };
  const fill = async vals => { for (const [k, v] of Object.entries(vals)) await page.fill('#a-' + k, String(v)); };
  const vals = () => page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#actual input')].map(i => [i.dataset.k, i.value])));
  const src = () => page.textContent('#recipe .src');
  const finish = () => page.click('button[data-act=finish]');
  const msg = () => page.evaluate(() => document.getElementById('act-msg')?.textContent || '');
  const sugg = () => page.$$eval('#rate .sugg li', l => l.map(x => (x.querySelector('label,b')?.textContent || '').trim()));
  const choose = async re => { const L = await sugg(); const i = L.findIndex(t => re.test(t)); if (i >= 0) { await page.check(`#rate input[name=sg][value="${i}"]`); await page.click('button[data-act=apply]'); } return i; };
  const importJson = async (p, json) => { await p.evaluate(v => location.hash = v, '#setups'); await p.waitForTimeout(80); await p.fill('#io', json); await p.click('button[data-act=import]'); await p.click('button[data-act=import]'); };
  const reset = async () => { await go('#setups'); await page.click('button[data-act=reset]'); await page.click('button[data-act=reset]'); };
  const setField = async (sel, value) => { await page.evaluate(([sel, value]) => { const i = document.querySelector(sel); i.value = value; i.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, value]); };
  const lastBeanId = async () => (await S()).beans.at(-1).id;
  const addBean = async name => { await go('#bohnen'); await page.click('button[data-act=add-bean]'); const id = await lastBeanId(); await page.fill(`#b-${id}-name`, name); await page.press(`#b-${id}-name`, 'Tab'); return id; };

  // Fall 1: erster Bezug ohne vorhandene Bezüge
  {
    await page.evaluate(() => localStorage.removeItem('dedipro.v1')); await page.reload();
    await go('#setups'); await page.click('button[data-act=export]');
    const seed = JSON.parse(await page.inputValue('#io'));
    await importJson(page, JSON.stringify({ ...seed, shots: [], next: {} }));
    await pick('s-a', 'espresso', 'Beispielbohne Brasilien'); const a = await vals(), sa = await src();
    await pick('s-b', 'espresso', 'Beispielbohne Brasilien'); const b = await vals(), sb = await src();
    const ok = a.dose == '14' && a.yield == '28' && a.time == '29' && a.grind == '69' && a.temp == '2' && /Faustregel/.test(sa)
      && b.dose == '18' && b.yield == '36' && b.time == '29' && b.grind == '26' && b.temp == '93' && /Faustregel/.test(sb);
    rec(1, ok, `A: ${JSON.stringify(a)}; B: ${JSON.stringify(b)}`);
    await reset();
  }
  // Fall 2: Zeit fehlt
  {
    const n0 = (await S()).shots.length;
    await pick('s-a', 'lungo', 'Beispielbohne Äthiopien'); await fill({ dose: 14, yield: 42, time: '' }); await finish();
    const m = await msg(), n1 = (await S()).shots.length;
    rec(2, n0 === n1 && /Zeit fehlt/.test(m), `Meldung „${m}“, Bezüge ${n0} → ${n1}`);
  }
  // Fall 3: Testdaten 1
  {
    await pick('s-a', 'espresso', 'Beispielbohne Brasilien'); await fill({ dose: 14, yield: 28, time: 20, grind: 68, temp: 2 }); await finish();
    await page.click('button[data-act=down]'); await page.click('button[data-act=taste][data-k=sauer]');
    const L = await sugg(); const i = await choose(/Feiner mahlen \(Mahlgrad 68 → 69\)/);
    await pick('s-a', 'lungo', 'Beispielbohne Brasilien'); await pick('s-a', 'espresso', 'Beispielbohne Brasilien');
    const v = await vals(), s = await src();
    rec(3, i >= 0 && v.grind == '69' && /Übernommener Vorschlag/.test(s), `${L.join(' | ')}; nächster Start Mahlgrad ${v.grind}, „${s}“`);
  }
  // Fall 4: Testdaten 2
  {
    await fill({ dose: 14, yield: 28, time: 27, grind: 69, temp: 2 }); await finish(); await page.click('button[data-act=up]');
    await pick('s-a', 'lungo', 'Beispielbohne Brasilien'); await pick('s-a', 'espresso', 'Beispielbohne Brasilien');
    const v = await vals(), s = await src();
    rec(4, v.dose == '14' && v.yield == '28' && v.time == '27' && v.grind == '69' && v.temp == '2' && /letzten guten Bezug/.test(s), `Start ${JSON.stringify(v)}, „${s}“`);
  }
  // Fall 5: Testdaten 3
  {
    await pick('s-b', 'ristretto', 'Beispielbohne Äthiopien'); await fill({ dose: 18, yield: 27, time: 24, grind: 15, temp: 94 }); await finish();
    await page.click('button[data-act=down]'); await page.click('button[data-act=taste][data-k=bitter]');
    const L = await sugg();
    rec(5, L.includes('Temperatur um 2 °C senken') && L.some(t => /27 g → 25 g/.test(t)) && !L.some(t => /Tage alt/.test(t)), L.join(' | '));
  }
  // Fall 6: Testdaten 4
  {
    await pick('s-b', 'americano', 'Beispielbohne Brasilien'); await fill({ dose: 18, yield: 36, time: 29, grind: 16, temp: 93, water: 120, waterTemp: 85 }); await finish();
    await page.click('button[data-act=down]'); await page.click('button[data-act=taste][data-k=duenn]');
    const L = await sugg(); const radios = await page.$$eval('#rate input[name=sg]', l => l.every(x => x.type === 'radio'));
    rec(6, radios && L.some(t => /120 ml → 100 ml/.test(t)) && L.some(t => /18 g → 18,5 g/.test(t)), `${L.join(' | ')}; Auswahl nur einzeln: ${radios}`);
  }
  // Fall 7: Testdaten 6
  {
    await addBean('Testbohne Kolumbien');
    await pick('s-b', 'espresso', 'Testbohne Kolumbien'); await fill({ dose: 18, yield: 36, time: 36, grind: 14, temp: 93 }); await finish();
    await go('#verlauf'); const offen = /offen/.test(await page.textContent('#hist tbody tr'));
    await go('#bezug'); await page.click('button[data-act=down]');
    const L = await sugg();
    rec(7, offen && L.some(t => /Gröber mahlen \(Mahlgrad 14 → 15\)/.test(t)) && !L.some(t => /Tage alt/.test(t)), `Verlauf „offen“: ${offen}; ${L.join(' | ')}`);
  }
  // Fall 8: Sonderzeichen
  {
    const name = 'Süße Größe: Äthiopien Öko Übersee ß';
    await go('#bohnen'); const id = await lastBeanId(); await page.fill(`#b-${id}-name`, name); await page.press(`#b-${id}-name`, 'Tab');
    await go('#verlauf'); const t = await page.textContent('#hist');
    await go('#bezug'); const opt = await page.$eval('#p-bean', s => [...s.options].map(o => o.textContent).join('|'));
    rec(8, t.includes(name) && opt.includes(name), `„${name}“ in Verlauf und Auswahl`);
  }
  // Fall 9: Längen und langer Text bei 375 px
  {
    await go('#bohnen'); const id = await lastBeanId(); const before = (await S()).beans.at(-1).name;
    await setField(`#b-${id}-name`, 'x'.repeat(61));
    const err = (await page.textContent(`#err-${id}`)).trim(); const after61 = (await S()).beans.at(-1).name;
    await page.fill(`#b-${id}-name`, 'y'.repeat(60)); await page.press(`#b-${id}-name`, 'Tab'); const ok60 = (await S()).beans.at(-1).name.length === 60;
    await page.fill(`#b-${id}-name`, 'z'.repeat(61)); await page.press(`#b-${id}-name`, 'Tab'); const typed = (await S()).beans.at(-1).name.length;
    await go('#setups'); await setField('#s-s-b-name', 'S'.repeat(41)); const serr = (await page.textContent('#err-s-b')).trim(); const sname = (await S()).setups[1].name;
    await page.fill('#s-s-b-name', 'Setup B'); await page.press('#s-s-b-name', 'Tab');
    await go('#bohnen'); await page.fill(`#b-${id}-name`, 'Lange Notiz'); await page.press(`#b-${id}-name`, 'Tab');
    await page.fill(`#b-${id}-note`, 'Sehr lange Notiz mit vielen Wörtern '.repeat(14)); await page.press(`#b-${id}-note`, 'Tab');
    await page.setViewportSize({ width: 375, height: 800 });
    const w = {}; for (const v of ['#bezug', '#verlauf', '#setups', '#bohnen']) { await go(v); w[v] = await page.evaluate(() => document.documentElement.scrollWidth); }
    await go('#bohnen'); await page.screenshot({ path: path.join(OUT, 'fall9-375.png'), fullPage: true });
    await page.setViewportSize({ width: 1200, height: 900 });
    const ok = /höchstens 60/.test(err) && after61 === before && ok60 && typed <= 60 && /höchstens 40/.test(serr) && sname === 'Setup B' && Object.values(w).every(x => x <= 375);
    rec(9, ok, `61 Zeichen: „${err}“, gespeichert blieb „${after61}“; 60 Zeichen angenommen: ${ok60}; beim Tippen höchstens ${typed}; Setup 41 Zeichen: „${serr}“; Breiten ${JSON.stringify(w)}`);
  }
  // Fall 10: leere Übersicht
  {
    await go('#bohnen'); await page.click('button[data-act=add-bean]'); const id = await lastBeanId();
    await go('#verlauf'); await page.selectOption('#f-bean', id); const t = (await page.textContent('#hist')).trim();
    rec(10, /Noch keine Bezüge/.test(t), `„${t}“`); await page.selectOption('#f-bean', '');
  }
  // Fall 11: Mahlgrad außerhalb der Skala
  {
    const n0 = (await S()).shots.length;
    await pick('s-a', 'espresso', 'Beispielbohne Brasilien'); await fill({ dose: 14, yield: 28, time: 28, grind: 80, temp: 2 }); await finish();
    const m = await msg(), n1 = (await S()).shots.length, inv = await page.getAttribute('#a-grind', 'aria-invalid');
    rec(11, n0 === n1 && /Mahlgrad/.test(m) && inv === 'true', `Meldung „${m}“, Bezüge ${n0} → ${n1}`);
  }
  // Fall 12: ungültiger Import
  {
    const before = JSON.stringify(await S());
    await go('#setups'); await page.fill('#io', 'das ist kein Export {'); await page.click('button[data-act=import]'); const m1 = await page.textContent('#io-msg');
    await page.fill('#io', '{"setups":"x"}'); await page.click('button[data-act=import]'); await page.click('button[data-act=import]'); const m2 = await page.textContent('#io-msg');
    const after = JSON.stringify(await S());
    rec(12, before === after && /kein gültiger/.test(m1) && /kein gültiger/.test(m2), `„${m1}“ / „${m2}“, Daten unverändert: ${before === after}`);
  }
  // Fall 13: Skalengrenzen
  {
    await pick('s-a', 'ristretto', 'Beispielbohne Äthiopien'); await fill({ dose: 14, yield: 21, time: 12, grind: 70, temp: 2 }); await finish();
    await page.click('button[data-act=down]'); const L1 = await sugg();
    await pick('s-a', 'espresso', 'Beispielbohne Äthiopien'); await fill({ dose: 14, yield: 28, time: 28, grind: 69, temp: 3 }); await finish();
    await page.click('button[data-act=down]'); await page.click('button[data-act=taste][data-k=sauer]'); const L2 = await sugg();
    const ok = !L1.some(t => /Feiner mahlen/.test(t)) && !L2.some(t => /Temperatur/.test(t)) && L2.some(t => /Ausbeute erhöhen/.test(t));
    rec(13, ok, `Mahlgrad 70 zu schnell: ${L1.join(' | ')}; Stufe 3 sauer: ${L2.join(' | ')}`);
  }
  // Fall 14: Neuladen
  {
    const before = JSON.stringify(await S()); await page.reload(); await page.waitForTimeout(100);
    await go('#verlauf'); const rows = await page.$$eval('#hist tbody tr', r => r.length); const after = JSON.stringify(await S());
    rec(14, before === after && rows === JSON.parse(after).shots.length, `${rows} Bezüge nach Neuladen`);
  }
  // Fall 15: Löschen
  {
    await go('#verlauf'); const n0 = (await S()).shots.length; const btn = page.locator('#hist button[data-act=del-shot]').first();
    await btn.click(); const lab = await btn.textContent(); const n1 = (await S()).shots.length; await btn.click(); const n2 = (await S()).shots.length;
    await go('#bohnen'); const b0 = (await S()).beans.length; const bb = page.locator('button[data-act=del][data-coll=beans]').last();
    await bb.click(); const b1 = (await S()).beans.length; await bb.click(); const b2 = (await S()).beans.length;
    rec(15, n1 === n0 && n2 === n0 - 1 && b1 === b0 && b2 === b0 - 1, `Bezug: „${lab}“, ${n0} → ${n1} → ${n2}; Bohne ${b0} → ${b1} → ${b2}`);
  }
  // Fall 16: Export auf anderes Gerät
  {
    await go('#setups'); await page.click('button[data-act=export]'); const json = await page.inputValue('#io');
    const ctx2 = await browser.newContext(); const p2 = await ctx2.newPage(); await p2.goto(URL);
    await importJson(p2, json); const m = await p2.textContent('#io-msg');
    const a = JSON.parse(json), b = await p2.evaluate(() => JSON.parse(localStorage.getItem('dedipro.v1')));
    rec(16, a.setups.length === b.setups.length && a.beans.length === b.beans.length && a.shots.length === b.shots.length, `„${m}“ Setups ${b.setups.length}/${a.setups.length}, Bohnen ${b.beans.length}/${a.beans.length}, Bezüge ${b.shots.length}/${a.shots.length}`);
    await ctx2.close();
  }
  // Fall 17: Tastatur, Fokus, Kontrast in beiden Modi
  {
    const notes = []; let ok = true;
    for (const scheme of ['light', 'dark']) {
      const c = await browser.newContext({ colorScheme: scheme, viewport: { width: 1200, height: 900 } }); const p = await c.newPage(); await p.goto(URL);
      const reached = new Set(), noOutline = [];
      for (let i = 0; i < 60; i++) {
        await p.keyboard.press('Tab');
        const f = await p.evaluate(() => { const e = document.activeElement, cs = getComputedStyle(e); return { tag: e.tagName, href: e.getAttribute('href'), o: cs.outlineStyle + ' ' + cs.outlineWidth }; });
        if (f.href) reached.add(f.href); if (f.tag !== 'BODY' && !/solid 3px/.test(f.o)) noOutline.push(f.tag);
      }
      await p.focus('button[data-act=finish]'); await p.keyboard.press('Enter'); await p.focus('button[data-act=down]'); await p.keyboard.press('Enter');
      await p.focus('button[data-act=taste][data-k=sauer]'); await p.keyboard.press('Enter');
      const pairs = await p.evaluate(() => {
        const bgOf = e => { while (e) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\(0, 0, 0, 0\)|transparent/.test(c)) return c; e = e.parentElement; } return 'rgb(255,255,255)'; };
        const sel = ['button.primary', '.thumbs .down[aria-pressed=true]', '.chips button[aria-pressed=true]', 'label', '.small', 'nav a', '#recipe .src'];
        return sel.map(s => { const e = document.querySelector(s); return e ? [s, getComputedStyle(e).color, bgOf(e)] : [s, null, null]; });
      });
      await p.click('button[data-act=up]');
      const up = await p.evaluate(() => { const e = document.querySelector('.thumbs .up[aria-pressed=true]'); return [getComputedStyle(e).color, getComputedStyle(e).backgroundColor]; });
      pairs.push(['.thumbs .up[aria-pressed=true]', ...up]);
      const low = pairs.filter(([, f, b]) => f && contrastOf(f, b) < 4.5).map(([s, f, b]) => `${s} ${contrastOf(f, b).toFixed(2)}`);
      const allViews = ['#bezug', '#verlauf', '#setups', '#bohnen'].every(h => reached.has(h));
      ok = ok && allViews && !noOutline.length && !low.length;
      notes.push(`${scheme === 'dark' ? 'dunkel' : 'hell'}: Reiter per Tab ${allViews}, ohne sichtbaren Fokus ${noOutline.join(',') || 'keine'}, Kontrast unter 4,5: ${low.join(', ') || 'keiner'}`);
      await p.screenshot({ path: path.join(OUT, `fall17-${scheme}.png`), fullPage: true }); await c.close();
    }
    rec(17, ok, notes.join('; '));
  }
  // Fall 18: Flach, ohne Aroma
  {
    await pick('s-b', 'espresso', 'Beispielbohne Brasilien'); await fill({ dose: 18, yield: 36, time: 29, grind: 26, temp: 93 }); await finish();
    await page.click('button[data-act=down]'); await page.click('button[data-act=taste][data-k=flach]');
    const L = await sugg(); await choose(/Temperatur um 2 °C erhöhen/); const n = (await S()).next['s-b|espresso|b-1'];
    await pick('s-b', 'lungo', 'Beispielbohne Brasilien'); await fill({ dose: 18, yield: 54, time: 20, grind: 26, temp: 93 }); await finish();
    await page.click('button[data-act=down]'); await page.click('button[data-act=taste][data-k=flach]'); const L2 = await sugg();
    await go('#verlauf'); const hist = await page.textContent('#hist');
    const ok = L.includes('Temperatur um 2 °C erhöhen') && L.some(t => /Frische/.test(t)) && n?.temp === 95 && !L2.some(t => /Temperatur/.test(t)) && L2.some(t => /Feiner mahlen/.test(t)) && L2.some(t => /Frische/.test(t)) && /Flach, ohne Aroma/.test(hist);
    rec(18, ok, `passende Zeit: ${L.join(' | ')} → ${n?.temp} °C; zu schnell: ${L2.join(' | ')}`);
  }
  // Fall 19: Import mit Rückfrage
  {
    await go('#setups'); await page.click('button[data-act=export]'); const json = await page.inputValue('#io');
    const id = await addBean('Nur kurz da'); const n0 = (await S()).beans.length;
    await go('#setups'); await page.fill('#io', json); const btn = page.locator('button[data-act=import]');
    await btn.click(); const lab = (await btn.textContent()).trim(); const n1 = (await S()).beans.length;
    await btn.click(); const n2 = (await S()).beans.length;
    rec(19, /Wirklich/.test(lab) && n1 === n0 && n2 === n0 - 1, `nach 1. Klick „${lab}“, Bohnen ${n0} → ${n1} → ${n2}`);
  }
  // Fall 20: Temperaturgrenzen
  {
    await pick('s-b', 'espresso', 'Beispielbohne Äthiopien'); await fill({ dose: 18, yield: 36, time: 29, grind: 26, temp: 96 }); await finish();
    await page.click('button[data-act=down]'); await page.click('button[data-act=taste][data-k=sauer]'); const L = await sugg();
    const n0 = (await S()).shots.length; await fill({ temp: 101 }); await finish(); const m = await msg(); const n1 = (await S()).shots.length;
    await go('#setups'); await page.click('button[data-act=add-setup]'); const sid = (await S()).setups.at(-1).id;
    await page.selectOption(`#s-${sid}-tm`, 'pid'); await page.waitForTimeout(50);
    const tmin = await page.inputValue(`#s-${sid}-tMin`), tmax = await page.inputValue(`#s-${sid}-tMax`);
    const ok = !L.some(t => /Temperatur/.test(t)) && L.some(t => /Ausbeute erhöhen/.test(t)) && /Temperatur/.test(m) && n0 === n1 && tmin === '88' && tmax === '96';
    rec(20, ok, `96 °C sauer: ${L.join(' | ')}; 101 °C: „${m}“, Bezüge ${n0} → ${n1}; neues Setup ${tmin}–${tmax} °C`);
  }
  // Fall 21: unplausible Werte
  {
    const n0 = (await S()).shots.length;
    await pick('s-a', 'espresso', 'Beispielbohne Brasilien'); await fill({ dose: 0, yield: 150, time: 500, grind: 69, temp: 2 }); await finish();
    const m = await msg(), n1 = (await S()).shots.length;
    const inv = await page.$$eval('#actual [aria-invalid=true]', l => l.map(x => x.dataset.k).join(','));
    await go('#bohnen'); const id = (await S()).beans[0].id; const before = (await S()).beans[0].roastDate;
    const d = new Date(); d.setDate(d.getDate() + 1); const tomorrow = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    await setField(`#b-${id}-roastDate`, tomorrow); const err = (await page.textContent(`#err-${id}`)).trim(); const after = (await S()).beans[0].roastDate;
    const ok = n0 === n1 && /Dosis/.test(m) && /Ausbeute/.test(m) && /Zeit/.test(m) && inv === 'dose,yield,time' && /Zukunft/.test(err) && before === after;
    rec(21, ok, `„${m}“ markiert: ${inv}; Röstdatum morgen: „${err}“`);
  }
  // Fall 22: Startwerte nur aus gleicher Zubereitung
  {
    await reset(); await addBean('Bohne X');
    await pick('s-b', 'lungo', 'Bohne X'); await fill({ dose: 18, yield: 54, time: 35, grind: 20, temp: 92 }); await finish(); await page.click('button[data-act=up]');
    await pick('s-b', 'espresso', 'Bohne X'); const v = await vals(), s = await src();
    rec(22, v.dose == '18' && v.yield == '36' && v.time == '29' && v.grind == '26' && v.temp == '93' && /Faustregel/.test(s), `Espresso startet mit ${JSON.stringify(v)}, „${s}“`);
  }
  // Fall 23 und 24 (zweiter Teil): neues Setup mit 4 Stufen, ohne Espresso-Bereich
  let fall24b = '';
  {
    await go('#setups'); await page.click('button[data-act=add-setup]'); const sid = (await S()).setups.at(-1).id;
    await page.selectOption(`#s-${sid}-tm`, 'steps'); await page.waitForTimeout(50);
    await page.fill(`#s-${sid}-tempSteps`, '4'); await page.press(`#s-${sid}-tempSteps`, 'Tab');
    await pick(sid, 'espresso', 'Beispielbohne Brasilien'); const v = await vals();
    rec(23, v.temp == '2', `Startstufe ${v.temp} bei 4 Stufen`);
    fall24b = v.grind;
  }
  // Fall 24: Richtung „Größere Zahl = feiner“
  {
    await pick('s-a', 'espresso', 'Beispielbohne Brasilien'); await fill({ dose: 14, yield: 28, time: 36, grind: 69, temp: 2 }); await finish();
    await page.click('button[data-act=down]'); const L = await sugg();
    rec(24, L.some(t => /Gröber mahlen \(Mahlgrad 69 → 68\)/.test(t)) && fall24b === '21', `${L.join(' | ')}; neues Setup (Skala 1–40, ohne Bereich) startet bei Mahlgrad ${fall24b}`);
  }
  // Fall 25: feinste Stufe erreicht
  {
    await pick('s-a', 'espresso', 'Beispielbohne Brasilien'); await fill({ dose: 14, yield: 28, time: 18, grind: 70, temp: 2 }); await finish();
    await page.click('button[data-act=down]'); const L = await sugg();
    rec(25, !L.some(t => /Feiner mahlen/.test(t)) && L.includes('Dosis erhöhen (14 g → 14,5 g)') && L.some(t => /feinsten Stufe/.test(t)), L.join(' | '));
  }

  // Fall 26: Timer
  {
    await pick('s-a', 'espresso', 'Beispielbohne Brasilien');
    await page.click('#tbtn'); const lab1 = (await page.textContent('#tbtn')).trim();
    await page.waitForTimeout(700); const mid = (await page.textContent('#tm')).trim();
    await page.waitForTimeout(1500); await page.click('#tbtn');
    const t = await page.inputValue('#a-time'), shown = (await page.textContent('#tm')).trim(), info = await page.textContent('#barinfo'), lab2 = (await page.textContent('#tbtn')).trim();
    await page.click('#tbtn'); await page.waitForTimeout(150); const restart = (await page.textContent('#tm')).trim(); await page.click('#tbtn');
    const ok = lab1 === 'Timer stoppen' && /^0,\d s$/.test(mid) && t === '2' && /^2,\d s$/.test(shown) && info === 'zu schnell' && lab2 === 'Timer neu starten' && /^0,\d s$/.test(restart);
    rec(26, ok, `läuft: „${mid}“; nach Stopp Feld Zeit ${t}, Anzeige „${shown}“, Balken „${info}“, Knopf „${lab2}“; Neustart „${restart}“`);
  }
  // Fall 27: Ratio-Rechner
  {
    await pick('s-a', 'lungo', 'Beispielbohne Brasilien'); await fill({ dose: 14.5, yield: '' });
    const t = (await page.textContent('#target')).trim();
    await page.click('#tgbtn'); const y = await page.inputValue('#a-yield'); const r = (await page.textContent('#ratio')).trim();
    rec(27, t === 'Ziel bei 1 : 3: 43,5 g in 30–40 s' && y === '43.5', `„${t}“; Feld Ausbeute ${y}; „${r}“`);
  }

  // Fall 28: installierbar und offline nutzbar
  {
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } }); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(URL);
    const man = await p.evaluate(async () => { const l = document.querySelector('link[rel=manifest]'); const r = await fetch(l.href); return r.ok ? r.json() : null; });
    const icons = await p.evaluate(async () => { const hrefs = ['icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png']; return (await Promise.all(hrefs.map(h => fetch(h)))).every(r => r.ok); });
    await p.evaluate(() => navigator.serviceWorker.ready); await p.reload(); await p.waitForTimeout(200);
    const controlled = await p.evaluate(() => !!navigator.serviceWorker.controller);
    await c.setOffline(true); await p.reload(); await p.waitForTimeout(200);
    const offline = await p.evaluate(() => !!document.querySelector('#p-setup') && document.querySelector('#p-setup').options.length > 0);
    await c.setOffline(false);
    const ok = man && man.display === 'standalone' && man.name === 'DediPro' && man.icons.length === 2 && icons && controlled && offline && !errs.length;
    rec(28, ok, `Manifest: ${man ? man.name + ', ' + man.display : 'fehlt'}; Icons erreichbar: ${icons}; Service Worker aktiv: ${controlled}; startet offline: ${offline}; Fehler: ${errs.join(' / ') || 'keine'}`);
    await c.close();
  }

  console.log(`\nErgebnis: ${R.filter(r => r.ok).length} von ${R.length} bestanden. JavaScript-Fehler: ${errors.length ? errors.join(' / ') : 'keine'}. Screenshots: ${OUT}`);
  fs.writeFileSync(path.join(OUT, 'ergebnis.json'), JSON.stringify(R, null, 1));
  await browser.close(); server.close();
  process.exit(R.every(r => r.ok) && !errors.length ? 0 : 1);
})().catch(e => { console.error('ABBRUCH', e); process.exit(2); });
