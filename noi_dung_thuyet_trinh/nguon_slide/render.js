// Chụp từng slide ở trạng thái cuối (?static) ra PNG/JPG, và xuất PDF. Dùng: node render.js [scale] [pdf]
const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const scale = Number(process.argv[2] || 1), pdf = process.argv[3] === 'pdf';
  fs.mkdirSync('out', { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file://' + path.resolve('dist/VocabLearning_BaoVe_Nhom22.html') + '?static');
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
  const n = await p.locator('section.slide').count();
  for (let i = 0; i < n; i++) { await p.evaluate((i) => window.scrollTo(0, i * 1080), i); await p.waitForTimeout(60); await p.screenshot({ clip: { x: 0, y: 0, width: 1920, height: 1080 }, path: `out/s${String(i + 1).padStart(2, '0')}.${scale > 1 ? 'jpg' : 'png'}`, ...(scale > 1 ? { type: 'jpeg', quality: 90 } : {}) }); }
  if (pdf) await p.pdf({ path: 'out/deck.pdf', width: '1920px', height: '1080px', printBackground: true, preferCSSPageSize: true });
  console.log('slides', n, 'fonts', await p.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + f.weight).join(',')), 'errors', errs);
  await b.close();
})();
