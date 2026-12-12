// Ghép ảnh slide (chụp từ bản HTML) thành PPTX dự phòng, kèm kịch bản trong phần Notes.
const pptxgen = require('pptxgenjs');
const notes = require('./dist/notes.json');
const pres = new pptxgen();
pres.layout = 'LAYOUT_WIDE';
pres.title = 'VocabLearning - Bảo vệ khóa luận Nhóm 22';
notes.forEach((n, i) => {
  const s = pres.addSlide();
  s.addImage({ path: `out/s${String(i + 1).padStart(2, '0')}.jpg`, x: 0, y: 0, w: 13.333, h: 7.5 });
  s.addNotes(n.replace(/\[BẤM\]/g, '[BẤM →]'));
});
pres.writeFile({ fileName: 'out/VocabLearning_BaoVe_Nhom22.pptx' }).then((f) => console.log('wrote', f));
