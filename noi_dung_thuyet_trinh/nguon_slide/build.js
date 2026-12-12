// Dựng bộ slide: ghép CSS/HTML/JS, nhúng font + ảnh + kịch bản thành MỘT file HTML chạy offline.
// Dùng: node build.js   → dist/VocabLearning_BaoVe_Nhom22.html
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, 'src');
const OUT = path.join(__dirname, 'dist');
fs.mkdirSync(OUT, { recursive: true });

const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const b64 = (file) => fs.readFileSync(file).toString('base64');
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };

// ---- Font: nhúng các file woff2 mà CSS của fontsource trỏ tới ----
function inlineFontCss(cssFile) {
  const dir = path.dirname(cssFile);
  return fs.readFileSync(cssFile, 'utf8')
    .replace(/url\(\.\/files\/([^)]+?\.woff2)\)\s*format\('woff2(-variations)?'\)(,\s*url\([^)]+\)\s*format\('woff'\))?/g,
      (_, f, v) => `url(data:font/woff2;base64,${b64(path.join(dir, 'files', f))}) format('woff2${v || ''}')`);
}
const NM = path.join(__dirname, 'node_modules');
const fonts = [
  path.join(NM, '@fontsource-variable/archivo/standard.css'),
  path.join(NM, '@fontsource/gentium-book-plus/400.css'),
  path.join(NM, '@fontsource/gentium-book-plus/700.css'),
  path.join(NM, '@fontsource/gentium-book-plus/400-italic.css'),
].map(inlineFontCss).join('\n');

// ---- Kịch bản: mỗi mục "## n · ..." là ghi chú của slide n ----
function parseNotes(md) {
  const body = md.replace(/<!-- META -->[\s\S]*?<!-- \/META -->/, '');
  const parts = body.split(/^## /m).slice(1);
  return parts.map((p) => {
    const [head, ...rest] = p.split('\n');
    const time = (head.match(/~([^\n]+)$/) || [])[1] || '';
    const text = rest.join('\n').trim()
      .replace(/\*\*\[BẤM\]\*\*/g, '[BẤM]')
      .replace(/\*\*(.+?)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\n{3,}/g, '\n\n');
    return `[${time.trim()}]\n${text}`;
  });
}
const notes = parseNotes(read('kich_ban.md'));

// ---- Ghép slide; thay linh vật bằng SVG nội tuyến để chớp mắt, vẫy xúc tu ----
const mascotSvg = read('a/mascot.svg').replace('<svg ', '<svg style="width:100%;height:auto;display:block" ');
let slides = read('slides.html').replace(/%%MASCOT%%/g, mascotSvg);

// Kiểm tra số bước [BẤM] khớp với số bước trên slide, tránh đọc lệch
const sections = slides.split('<section').slice(1);
if (sections.length !== notes.length) throw new Error(`Số slide (${sections.length}) khác số mục kịch bản (${notes.length})`);
sections.forEach((s, i) => {
  const steps = new Set([...s.matchAll(/data-f="(\d+)"/g)].map((m) => +m[1]));
  const max = steps.size ? Math.max(...steps) : 0;
  const cues = (notes[i].match(/\[BẤM\]/g) || []).length;
  if (max !== cues) console.warn(`! Slide ${i + 1}: ${max} bước trên slide nhưng ${cues} lần [BẤM] trong kịch bản`);
});

// ---- Nhúng ảnh: mọi src="a/..." thành data URI (ảnh dùng nhiều lần chỉ mã hóa một lần qua biến CSS thì phức tạp; giữ đơn giản) ----
const cache = {};
slides = slides.replace(/src="a\/([^"]+)"/g, (_, f) => {
  const file = path.join(SRC, 'a', f);
  if (!fs.existsSync(file)) throw new Error('Thiếu ảnh: ' + f);
  cache[f] ??= `data:${MIME[path.extname(f).toLowerCase()]};base64,${b64(file)}`;
  return `src="${cache[f]}"`;
});

const html = `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>VocabLearning · Bảo vệ khóa luận Nhóm 22</title>
<style>${fonts}</style>
<style>${read('deck.css')}</style>
<style>${read('parts.css')}</style>
<style>
/* Xuất PDF: mỗi slide một trang 1920×1080 */
@page{size:1920px 1080px;margin:0}
body.print,html.static{overflow:visible;height:auto}
body.print #stage{position:static;transform:none;width:1920px;height:auto}
body.print .slide{position:relative;visibility:visible;break-after:page}
body.print .slide:last-of-type{break-after:auto}
body.print #help,body.print #black{display:none!important}
body.print .slide-bg{display:block}
body.print #progress,body.print #hud{display:none}
</style>
</head>
<body>
<div id="stage">
${slides}
</div>
<div id="progress"></div>
<div id="hud"></div>
<div id="black"></div>
<div id="help"><div>
<b style="font-size:20px">Điều khiển</b><br>
<kbd>→</kbd><kbd>Space</kbd> bước tiếp / slide sau<br>
<kbd>←</kbd> lùi lại<br>
<kbd>P</kbd> cửa sổ người trình bày (kịch bản + đồng hồ)<br>
<kbd>F</kbd> toàn màn hình · <kbd>B</kbd> màn đen<br>
<kbd>O</kbd> xem tất cả slide · gõ số rồi chờ để nhảy tới slide<br>
<kbd>Home</kbd> / <kbd>End</kbd> slide đầu / cuối
</div></div>
<script type="application/json" id="notes">${JSON.stringify(notes).replace(/</g, '\\u003c')}</script>
<script>${read('deck.js')}</script>
</body>
</html>`;

const outFile = path.join(OUT, 'VocabLearning_BaoVe_Nhom22.html');
fs.writeFileSync(outFile, html);
fs.writeFileSync(path.join(OUT, 'notes.json'), JSON.stringify(notes, null, 1));
console.log('wrote', outFile, (html.length / 1048576).toFixed(1) + ' MB', notes.length, 'notes');
