/* ============================================================
   نبيه — اختبار آلي: الأخطاء + الواجهة
   npm run test   (ولا: node qa/ui-test.js)
   يفحص: أخطاء JS، أيقونات غير مرئية، تباين ضعيف، تجاوز الشاشة،
   أزرار صغيرة، والـ12 نوع لغز + النوافذ + الخريطة + الدخول.
   ============================================================ */
const { chromium } = require('playwright');
const path = require('path');
const APP = 'file://' + path.resolve(__dirname, '../www/index.html');
const EXEC = process.env.CHROME || '/usr/bin/google-chrome';

const CONTRAST_MIN = 2.2;   /* أيقونة تحت هذا الحدّ = غير مرئية عملياً */

function report(title, list) {
  if (!list.length) { console.log('  ✓ ' + title); return 0; }
  console.log('  ✗ ' + title);
  [...new Set(list)].slice(0, 6).forEach(x => console.log('      - ' + x));
  return [...new Set(list)].length;
}

async function audit(p) {
  return await p.evaluate((MIN) => {
    const lum = c => {
      const m = c.match(/[\d.]+/g); if (!m) return 1;
      const [r, g, b] = m.slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
      return .2126 * r + .7152 * g + .0722 * b;
    };
    const ratio = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05); };
    const bgOf = el => {
      let n = el;
      while (n && n !== document.documentElement) {
        const cs = getComputedStyle(n);
        /* تدرّج لوني: ناخذو أوّل لون فيه */
        if (cs.backgroundImage && cs.backgroundImage !== 'none') {
          const m = cs.backgroundImage.match(/rgba?\([^)]+\)/);
          if (m) return m[0];
        }
        const bg = cs.backgroundColor;
        if (bg && !/rgba\(0,\s*0,\s*0,\s*0\)|transparent/.test(bg)) return bg;
        n = n.parentElement;
      }
      return 'rgb(247,242,255)';
    };
    const out = { invisible: [], tiny: [], overflow: [], small: [] };
    document.querySelectorAll('button, .lv, .chip, .tube').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;                  /* مخفي عن قصد */
      const svg = el.querySelector('svg');
      const name = (el.className || el.tagName).toString().slice(0, 34);
      if (svg) {
        const sr = svg.getBoundingClientRect();
        if (sr.width < 6 || sr.height < 6) out.tiny.push(name + ' (svg ' + Math.round(sr.width) + 'x' + Math.round(sr.height) + ')');
        const stroke = getComputedStyle(svg).color || getComputedStyle(el).color;
        const c = ratio(stroke, bgOf(svg.parentElement || el));   /* خلفية العنصر اللي فيه الأيقونة */
        if (c < MIN) out.invisible.push(name + ' تباين ' + c.toFixed(1) + ':1');
      }
      if (r.height < 40 && r.height > 0 && !/tube|nc\b/.test(name)) out.small.push(name + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      /* عنصر داخل شريط أفقي قابل للتمرير = طبيعي يخرج برّا */
      let sc = el.parentElement, scrollable = false;
      while (sc && sc !== document.body) { const ox = getComputedStyle(sc).overflowX; if (ox === 'auto' || ox === 'scroll') { scrollable = true; break; } sc = sc.parentElement; }
      if (!scrollable && (r.right > innerWidth + 2 || r.left < -2)) out.overflow.push(name);
    });
    return out;
  }, CONTRAST_MIN);
}

(async () => {
  const browser = await chromium.launch({ executablePath: EXEC, args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  let failures = 0;

  for (const scheme of ['light', 'dark']) {
    console.log('\n== الوضع: ' + scheme + ' ==');
    const p = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: scheme });
    const errors = [];
  const netNoise = /ERR_TUNNEL|ERR_INTERNET|ERR_NAME_NOT_RESOLVED|ERR_CONNECTION|Failed to load resource/;
    p.on('pageerror', e => errors.push('JS: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') if (!netNoise.test(m.text())) errors.push('console: ' + m.text()); });

    await p.goto(APP);
    await p.waitForTimeout(2300);

    /* شاشة الدخول */
    let a = await audit(p);
    failures += report('شاشة الدخول', [...a.invisible, ...a.tiny, ...a.overflow]);

    await p.evaluate(() => { createProfile('qa@test.com', 'QA'); S.free = true; S.coins = 500; saveGame(); screenHome(); });
    await p.waitForTimeout(400);
    a = await audit(p);
    failures += report('الرئيسية', [...a.invisible, ...a.tiny, ...a.overflow, ...a.small]);

    /* كل لعبة: مستوى ساهل، متوسّط وصعيب */
    const keys = await p.evaluate(() => GAMES.map(g => g.k));
    for (const k of keys) {
      for (const n of [2, 500, 960]) {
        await p.evaluate(([k, n]) => startLevel(k, n), [k, n]);
        await p.waitForTimeout(280);
        const info = await p.evaluate(() => ({
          empty: document.getElementById('area').children.length === 0,
          name: levelInfo(cur.g, cur.n).type.n,
          hint: !!(cur.inst && cur.inst.hint),
          solve: !!(cur.inst && cur.inst.solve)
        }));
        a = await audit(p);
        const bad = [...a.invisible, ...a.tiny, ...a.overflow, ...a.small];
        if (info.empty) bad.push('منطقة اللعب فارغة');
        if (!info.hint) bad.push('ما فماش مساعدة');
        if (!info.solve) bad.push('ما فماش حلّ آلي');
        failures += report(info.name + ' — مستوى ' + n, bad);
      }
    }

    /* المنيو والمسابقة */
    await p.evaluate(() => screenHome());
    await p.waitForTimeout(350);
    a = await audit(p);
    const menu = await p.evaluate(() => ({
      cards: document.querySelectorAll('.gcard').length,
      cats: document.querySelectorAll('.cattitle').length
    }));
    failures += report('منيو الألعاب', [
      ...(menu.cards >= 20 ? [] : ['الكروت ناقصة: ' + menu.cards]),
      ...(menu.cats >= 3 ? [] : ['الأقسام ناقصة']),
      ...a.invisible, ...a.tiny, ...a.overflow, ...a.small
    ]);
    await p.evaluate(() => openRanks());
    await p.waitForTimeout(400);
    a = await audit(p);
    failures += report('المسابقة', [...a.invisible, ...a.tiny, ...a.overflow, ...a.small]);
    await p.evaluate(() => closeSheet());

    /* التقدّم محفوظ لكل لعبة وحدها */
    const perGame = await p.evaluate(() => {
      gp('geo').s[5] = 3; gp('sudoku').s[7] = 2; saveGame();
      return { geo: gDone('geo'), sudoku: gDone('sudoku'), maze: gDone('maze'), stars: totalStars() };
    });
    failures += report('التقدّم لكل لعبة', [
      ...(perGame.geo === 1 && perGame.sudoku === 1 && perGame.maze === 0 ? [] : ['التقدّم متخلّط بين الألعاب']),
      ...(perGame.stars === 5 ? [] : ['حساب النجوم غالط: ' + perGame.stars])
    ]);

    /* دخول ماما السرّي */
    const mom = await p.evaluate(() => {
      const ok = momSecret('Amel', 'amel') && momSecret('آمال', 'Amel') && momSecret(' amal ', 'AMEL');
      const no = momSecret('Amel', 'x') || momSecret('ahmed', 'amel') || momSecret('', '');
      const hidden = !document.querySelector('.btn-mom');
      return { ok, no, hidden };
    });
    failures += report('دخول ماما السرّي', [
      ...(mom.ok ? [] : ['الكلمة السرّ ما تخدمش']),
      ...(mom.no ? ['يقبل دخول غالط'] : []),
      ...(mom.hidden ? [] : ['زرّ ماما مازال يبان للكلّ'])
    ]);

    /* النوافذ */
    for (const fn of ['openSettings', 'openProfile']) {
      await p.evaluate(f => { closeSheet(); screenHome(); window[f](); }, fn);
      await p.waitForTimeout(320);
      a = await audit(p);
      const scrolls = await p.evaluate(() => { const s = document.querySelector('.sheet'); return !s ? 'ما تفتحتش' : (s.scrollHeight > s.clientHeight + 4 && getComputedStyle(s).overflowY === 'visible' ? 'محتوى مقطوع' : null); });
      failures += report(fn, [...a.invisible, ...a.tiny, ...a.overflow, ...(scrolls ? [scrolls] : [])]);
      await p.evaluate(() => closeSheet());
    }

    /* الخريطة */
    await p.evaluate(() => openMap());
    await p.waitForTimeout(400);
    a = await audit(p);
    failures += report('خريطة المستويات', [...a.invisible, ...a.tiny, ...a.overflow]);

    failures += report('أخطاء JS', errors);
    await p.close();
  }

  console.log('\n' + (failures ? '❌ ' + failures + ' مشكلة' : '✅ كل الاختبارات نجحت'));
  await browser.close();
  process.exit(failures ? 1 : 0);
})();
