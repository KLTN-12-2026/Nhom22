/* =========================================================================
   Bộ điều khiển trình chiếu: chuyển slide, bước bấm, đếm số, người trình bày.
   Không dùng thư viện ngoài để file chạy được offline bằng cách mở trực tiếp.
   ========================================================================= */
(() => {
  'use strict';
  const params = new URLSearchParams(location.search);
  const STATIC = params.has('static');          // chế độ xuất PDF/ảnh
  if (STATIC) document.documentElement.classList.add('static');

  const stage = document.getElementById('stage');
  const slides = [...document.querySelectorAll('.slide')];
  const NOTES = JSON.parse(document.getElementById('notes').textContent);
  let cur = 0;        // slide hiện tại
  let step = 0;       // số bước bấm đã mở trong slide hiện tại
  let presenter = null;
  const startedAt = { deck: null, slide: Date.now() };

  /* ---------- Sơ đồ kiến trúc (slide 8) dựng bằng script cho gọn ---------- */
  (function buildArch() {
    const box = document.getElementById('arch');
    if (!box) return;
    let order = 0;
    // N: một khối; mỗi khối hiện lần lượt nhờ --d tăng dần
    const N = (x, y, w, h, t, s, c = '', d) => `<div class="node ${c} an k-pop" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--d:${d ?? (order++ * .12)}s">${t}<span>${s}</span></div>`;
    let h = '';
    h += N(0, 240, 170, 96, 'Trình duyệt', 'máy tính · điện thoại');
    h += N(220, 240, 160, 96, 'Nginx', 'HTTPS, proxy');
    h += N(450, 80, 260, 96, 'Next.js 16', 'React 19 · giao diện', 'p');
    h += N(450, 240, 260, 96, 'Spring Boot 4', 'Java 21 · REST API', 'p');
    h += N(300, 470, 200, 92, 'MySQL 8.4', 'dữ liệu, hàng đợi tác vụ', 's');
    h += N(530, 470, 180, 92, 'Redis', 'phiên, giới hạn tần suất', 's');
    h += N(740, 470, 200, 92, 'RustFS (S3)', 'ảnh, âm thanh', 's');
    [['DeepSeek', 'AI văn bản'], ['Azure Speech', 'giọng đọc, chấm phát âm'], ['VNPay', 'thanh toán sandbox'], ['Google · Email', 'OAuth, SMTP']]
      .forEach((e, i) => h += N(830, i * 104, 270, 84, e[0], e[1], 'e', 1 + i * .1));
    // L: đường nối vẽ dần + chấm chạy dọc đường (dữ liệu đang chảy)
    const L = (d, dash, delay) => `<path class="draw an" pathLength="1" d="${d}" fill="none" stroke="${dash ? '#9aa3c4' : '#62677a'}" stroke-width="2.5" style="--d:${delay}s;--t:.9s" marker-end="url(#ah${dash ? 'd' : ''})"/>`
      + `<path class="flow-line" d="${d}" fill="none" stroke="${dash ? '#9aa3c4' : '#3549bb'}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`;
    let s = `<svg width="1110" height="580" style="position:absolute;left:0;top:0;overflow:visible"><defs>
      <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0L10,5L0,10z" fill="#62677a"/></marker>
      <marker id="ahd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0L10,5L0,10z" fill="#9aa3c4"/></marker></defs>`;
    s += L('M170 288 L218 288', 0, .5) + L('M380 272 C 410 272, 410 128, 448 128', 0, .6) + L('M380 298 L448 298', 0, .65);
    s += L('M560 336 C 560 400, 400 400, 400 468', 0, .8) + L('M600 336 L620 468', 0, .85) + L('M640 336 C 640 400, 840 400, 840 468', 0, .9);
    for (let i = 0; i < 4; i++) s += L(`M710 288 C 770 288, 770 ${i * 104 + 42}, 828 ${i * 104 + 42}`, 1, 1.2 + i * .1);
    s += `<text x="392" y="190" font-size="18" fill="#62677a" font-family="Archivo Variable" font-weight="700">/</text><text x="384" y="326" font-size="18" fill="#62677a" font-family="Archivo Variable" font-weight="700">/api/</text></svg>`;
    box.innerHTML = s + h;
  })();

  /* ---------- Co giãn sân khấu 1920×1080 cho vừa cửa sổ ---------- */
  function fit() {
    if (document.body.classList.contains('overview')) return;
    const k = Math.min(innerWidth / 1920, innerHeight / 1080);
    stage.style.transform = `translate(${-960 * k}px, ${-540 * k}px) scale(${k})`;
  }
  addEventListener('resize', fit);

  /* ---------- Bước bấm trong một slide ---------- */
  const frags = (i) => [...slides[i].querySelectorAll('[data-f]')];
  const maxStep = (i) => frags(i).reduce((m, el) => Math.max(m, +el.dataset.f), 0);
  function applyStep(i, n) {
    frags(i).forEach((el) => {
      const f = +el.dataset.f;
      el.classList.toggle('on', f <= n);
      el.classList.toggle('past', f < n);
    });
    // Riêng slide bốn nút: tô nút đang được "bấm"
    slides[i].querySelectorAll('.rate').forEach((el) => el.classList.toggle('on', +el.dataset.f === n));
  }

  /* ---------- Đếm số tăng dần (data-count) ---------- */
  const fmt = (v) => v.toLocaleString('vi-VN');
  function countUp(slide) {
    slide.querySelectorAll('[data-count]').forEach((el) => {
      const target = +el.dataset.count;
      if (STATIC) { el.textContent = fmt(target); return; }
      const t0 = performance.now() + 450, dur = 1500;
      el.textContent = '0';
      const tick = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / dur));
        el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 4))));  // easeOutQuart
        if (p < 1 && slide.classList.contains('active')) requestAnimationFrame(tick);
        else el.textContent = fmt(target);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- Chuyển slide ---------- */
  function go(i, dir = 1, toStep = 0) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur && slides[i].classList.contains('active')) { step = toStep; applyStep(i, step); sync(); return; }
    const prev = slides[cur];
    slides.forEach((s) => s.classList.remove('enter-f', 'enter-b', 'leave-f', 'leave-b', 'leaving'));
    if (prev && prev !== slides[i]) {
      prev.classList.remove('active');
      prev.classList.add('leaving', dir > 0 ? 'leave-f' : 'leave-b');
      setTimeout(() => prev.classList.remove('leaving', 'leave-f', 'leave-b'), 750);
    }
    cur = i; step = toStep;
    const s = slides[i];
    // Gỡ rồi gắn lại class để hiệu ứng .an chạy lại mỗi lần vào slide
    void s.offsetWidth;
    s.classList.add('active', dir > 0 ? 'enter-f' : 'enter-b');
    document.body.classList.toggle('is-dark', !!s.dataset.dark);
    applyStep(i, step);
    countUp(s);
    startedAt.slide = Date.now();
    if (!startedAt.deck && i > 0) startedAt.deck = Date.now();
    history.replaceState(null, '', '#' + (i + 1));
    sync();
  }
  function next() {
    if (step < maxStep(cur)) { step++; applyStep(cur, step); sync(); }
    else if (cur < slides.length - 1) go(cur + 1, 1);
  }
  function prev() {
    if (step > 0) { step--; applyStep(cur, step); sync(); }
    else if (cur > 0) go(cur - 1, -1, maxStep(cur - 1));
  }

  /* ---------- Thanh tiến độ, trợ giúp ---------- */
  const bar = document.getElementById('progress');
  const hud = document.getElementById('hud');
  function sync() {
    bar.style.width = ((cur + 1) / slides.length * 100) + '%';
    const ms = maxStep(cur);
    hud.textContent = `${cur + 1} / ${slides.length}` + (ms ? ` · bước ${step}/${ms}` : '') + ' · phím ? để xem hướng dẫn';
    renderPresenter();
  }

  /* ---------- Cửa sổ người trình bày (phím P) ----------
     Mở một cửa sổ trống cùng nguồn gốc rồi ghi nội dung trực tiếp, nên chạy được cả khi mở file:// */
  function openPresenter() {
    if (presenter && !presenter.closed) { presenter.focus(); return; }
    presenter = window.open('', 'vl-presenter', 'width=1100,height=760');
    if (!presenter) { alertBox('Trình duyệt chặn cửa sổ bật lên. Hãy cho phép pop-up rồi bấm P lại.'); return; }
    presenter.document.write(`<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Người trình bày · VocabLearning</title>
      <style>body{margin:0;font:18px/1.55 'Segoe UI',system-ui,sans-serif;background:#1d2027;color:#eee;display:grid;grid-template-rows:auto 1fr auto;height:100vh}
      header{display:flex;gap:24px;align-items:center;padding:14px 22px;background:#262a33;border-bottom:1px solid #383d48}
      header b{font-size:22px}.clk{margin-left:auto;font:700 30px ui-monospace,Consolas,monospace;color:#f2b32b}.sl{font:600 18px ui-monospace,monospace;color:#aab8ff}
      main{overflow:auto;padding:22px 30px;font-size:24px;line-height:1.6;white-space:pre-wrap}
      main .tg{display:inline-block;background:#3549bb;color:#fff;border-radius:6px;padding:0 10px;font-size:17px;margin-bottom:8px}
      footer{display:flex;gap:16px;align-items:center;padding:12px 22px;background:#262a33;border-top:1px solid #383d48;color:#a2aabc}
      button{font:600 16px inherit;padding:10px 18px;border-radius:8px;border:1px solid #4a5060;background:#2f3440;color:#fff;cursor:pointer}
      .warn{color:#ff8a7a}</style></head><body>
      <header><b id="t"></b><span class="sl" id="s"></span><span id="st"></span><span class="clk" id="c">00:00</span></header>
      <main id="n"></main>
      <footer><button id="pv">◀ Lùi</button><button id="nx">Tiếp ▶</button><button id="rs">Đặt lại giờ</button><span id="nt"></span></footer></body></html>`);
    presenter.document.close();
    const d = presenter.document;
    d.getElementById('nx').onclick = () => next();
    d.getElementById('pv').onclick = () => prev();
    d.getElementById('rs').onclick = () => { startedAt.deck = Date.now(); startedAt.slide = Date.now(); };
    d.addEventListener('keydown', onKey);
    renderPresenter();
  }
  function renderPresenter() {
    if (!presenter || presenter.closed) return;
    const d = presenter.document, s = slides[cur];
    d.getElementById('t').textContent = `${cur + 1}. ${s.dataset.title}`;
    const ms = maxStep(cur);
    d.getElementById('s').textContent = ms ? `bước ${step}/${ms}` : '';
    d.getElementById('st').textContent = `dự kiến ~${fmtTime(+s.dataset.time)}`;
    d.getElementById('n').innerHTML = (NOTES[cur] || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/\[(BẤM[^\]]*)\]/g, '<span class="tg">$1</span>');
    const nx = slides[cur + 1];
    d.getElementById('nt').textContent = nx ? `Tiếp theo: ${nx.dataset.title}` : 'Slide cuối';
  }
  const fmtTime = (sec) => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, '0')}`;
  setInterval(() => {
    if (!presenter || presenter.closed) return;
    const el = presenter.document.getElementById('c');
    const total = startedAt.deck ? (Date.now() - startedAt.deck) / 1000 : 0;
    const onSlide = (Date.now() - startedAt.slide) / 1000;
    el.textContent = `${fmtTime(total)} · slide ${fmtTime(onSlide)}`;
    el.className = 'clk' + (onSlide > +slides[cur].dataset.time * 1.3 ? ' warn' : '');
  }, 500);

  function alertBox(msg) { hud.textContent = msg; hud.style.opacity = 1; setTimeout(() => hud.style.opacity = '', 3000); }

  /* ---------- Bàn phím, chuột, cảm ứng ---------- */
  function onKey(e) {
    const k = e.key;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter', 'n'].includes(k)) { e.preventDefault(); next(); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace', 'p'].includes(k) && k !== 'p') { e.preventDefault(); prev(); }
    else if (k === 'Home') go(0, -1);
    else if (k === 'End') go(slides.length - 1, 1);
    else if (k === 'P' || k === 'p' || k === 's' || k === 'S') openPresenter();
    else if (k === 'f' || k === 'F') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (k === 'b' || k === 'B' || k === '.') document.getElementById('black').classList.toggle('on');
    else if (k === 'o' || k === 'O' || k === 'Escape') toggleOverview(k === 'Escape' ? false : undefined);
    else if (k === '?' || k === 'h' || k === 'H') document.getElementById('help').classList.toggle('show');
    else if (/^[0-9]$/.test(k)) { jumpBuf += k; clearTimeout(jumpT); jumpT = setTimeout(() => { go(+jumpBuf - 1, +jumpBuf - 1 >= cur ? 1 : -1); jumpBuf = ''; }, 600); }
  }
  let jumpBuf = '', jumpT;
  function toggleOverview(force) {
    const on = force ?? !document.body.classList.contains('overview');
    document.body.classList.toggle('overview', on);
    if (!on) fit();
    else slides[cur].scrollIntoView({ block: 'center' });
  }
  document.addEventListener('keydown', onKey);
  stage.addEventListener('click', (e) => {
    if (document.body.classList.contains('overview')) {
      const s = e.target.closest('.slide');
      if (s) { toggleOverview(false); go(slides.indexOf(s), 1); }
      return;
    }
    if (e.clientX < innerWidth * 0.18) prev(); else next();
  });
  document.getElementById('help').addEventListener('click', (e) => e.currentTarget.classList.remove('show'));
  let tx = null;
  addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  addEventListener('touchend', (e) => { if (tx === null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) (dx < 0 ? next : prev)(); tx = null; });

  /* ---------- Khởi động ---------- */
  if (STATIC) {
    // Xuất: mỗi slide là một trang, hiện trạng thái cuối, không hiệu ứng
    document.body.classList.add('print');
    slides.forEach((s) => { s.classList.add('active'); applyStep(slides.indexOf(s), 99); countUp(s); });
    return;
  }
  fit();
  const start = Math.max(0, (parseInt(location.hash.slice(1), 10) || 1) - 1);
  cur = start;
  go(start, 1);
  // Bấm P sớm: gợi ý một lần
  setTimeout(() => alertBox('Phím → để tiếp · P mở cửa sổ người trình bày · F toàn màn hình · ? hướng dẫn'), 800);
})();
