import re, sys, os, zipfile, shutil
from PIL import Image

src, out, figdir = sys.argv[1], sys.argv[2], sys.argv[3]
FIGS = {7: 'ui 07.png', 10: 'ui 10.png'}
FIGS.update({n: f'ui {n}.png' for n in range(55, 80)})

work = os.path.join(os.path.dirname(out), '_work')
shutil.rmtree(work, ignore_errors=True)
zipfile.ZipFile(src).extractall(work)
docp = os.path.join(work, 'word', 'document.xml')
d = open(docp, encoding='utf-8').read()
rels = open(os.path.join(work, 'word', '_rels', 'document.xml.rels'), encoding='utf-8').read()
rid_of = {}
for m in re.finditer(r'<Relationship [^>]*>', rels):
    s = m.group(0)
    t = re.search(r'Target="([^"]+)"', s).group(1)
    rid_of[t] = re.search(r'Id="([^"]+)"', s).group(1)

def ptext(p):
    return ''.join(re.findall(r'<w:t[^>]*>([^<]*)</w:t>', p))

done, skipped = [], []
for n, fname in sorted(FIGS.items()):
    cand = [f for f in os.listdir(figdir) if re.sub(r'\s+', ' ', f.lower()) == fname]
    if not cand:
        skipped.append(n)
        continue
    fp = os.path.join(figdir, cand[0])
    media = f'media/image{n + 2}.png'
    rid = rid_of[media]
    im = Image.open(fp).convert('RGB')
    if n == 10:
        im = im.crop((0, 0, im.width, int(im.height * 0.62)))
        from PIL import ImageChops
        bbox = ImageChops.difference(im, Image.new('RGB', im.size, 'white')).getbbox()
        if bbox:
            im = im.crop((max(0, bbox[0] - 20), max(0, bbox[1] - 20), min(im.width, bbox[2] + 20), min(im.height, bbox[3] + 20)))
    w, h = im.size
    im.save(os.path.join(work, 'word', media))
    m = re.search(r'<w:drawing>(?:(?!</w:drawing>).)*?r:embed="%s"(?:(?!</w:drawing>).)*?</w:drawing>' % rid, d, flags=re.S)
    dr = m.group(0)
    cx = int(re.search(r'<wp:extent cx="(\d+)"', dr).group(1))
    cy = round(cx * h / w)
    dr2 = re.sub(r'(<wp:extent cx="\d+" cy=")\d+(")', r'\g<1>%d\2' % cy, dr)
    dr2 = re.sub(r'(<a:ext cx="\d+" cy=")\d+(")', r'\g<1>%d\2' % cy, dr2)
    d = d[:m.start()] + dr2 + d[m.end():]
    done.append(n)

def fix_paras(d, pred, old, new):
    out, pos = [], 0
    for m in re.finditer(r'<w:p[ >](?:(?!</w:p>).)*</w:p>', d, flags=re.S):
        p = m.group(0)
        if pred(ptext(p)) and old in p:
            p = p.replace(old, new)
        out.append(d[pos:m.start()]); out.append(p); pos = m.end()
    out.append(d[pos:])
    return ''.join(out)

for n in done:
    d = fix_paras(d, lambda t, n=n: t.startswith(f'Hình 2.{n}:'), '(ảnh chụp ứng dụng)', '(bản thiết kế)')
    d = fix_paras(d, lambda t, n=n: t.strip() == f'2.{n}.1. Giao diện ứng dụng', 'Giao diện ứng dụng', 'Bản thiết kế')

open(docp, 'w', encoding='utf-8').write(d)
if os.path.exists(out):
    os.remove(out)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for root, _, files in os.walk(work):
        for f in files:
            full = os.path.join(root, f)
            z.write(full, os.path.relpath(full, work).replace(os.sep, '/'))
shutil.rmtree(work)
print('replaced', done)
print('missing file', skipped)
