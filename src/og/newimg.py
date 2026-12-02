# 제품 사진을 '사진 파일만' 남긴 페이지에서 다시 잘라냅니다 (글자·선·벡터 마크 제거)
# python3 newimg.py <출력폴더>
import pymupdf as f, json, sys, os, io
from PIL import Image, ImageChops
OUT = sys.argv[1]
src = json.load(open('imgsrc.json'))
orig = f.open('cat.pdf'); clean = f.open('cat.pdf')
done = set()
def clean_page(n):
    if n in done: return
    p = clean[n - 1]
    p.add_redact_annot(p.rect)
    p.apply_redactions(images=f.PDF_REDACT_IMAGE_NONE, graphics=f.PDF_REDACT_LINE_ART_REMOVE_IF_COVERED, text=f.PDF_REDACT_TEXT_REMOVE)
    done.add(n)
def rasters(n):
    p = orig[n - 1]; W, H = p.rect.width, p.rect.height; out = []
    for x, *_ in p.get_images(full=True):
        for r in p.get_image_rects(x):
            if r.width < 18 or r.height < 18: continue
            if r.width > W * .8 and r.height > H * .5: continue
            if r.x1 < 42 or r.x0 > W - 42: continue  # 옆면 카테고리 표시
            if max(r.width, r.height) / max(min(r.width, r.height), 1) > 12: continue
            out.append(r)
    return out
def area(r): return max(r.width, 0) * max(r.height, 0)
OVR = json.load(open('imgovr.json')) if os.path.exists('imgovr.json') else {}
for key, (pg, bb, name) in src.items():
    clip = None; X = OVR.get(key + '#x', {})
    if key in OVR: pg, bb = OVR[key][:2]; clip = OVR[key][2] if len(OVR[key]) > 2 else None
    if not bb: continue
    B = f.Rect(bb); E = B + (-8, -8, 8, 8)
    rs = rasters(pg)
    cand = [r for r in rs if area(r & E) >= .5 * area(r) or area(r & B) >= .5 * area(B)]
    if not cand:
        c = f.Point((B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2)
        rs2 = sorted(rs, key=lambda r: abs((r.x0 + r.x1) / 2 - c.x) + abs((r.y0 + r.y1) / 2 - c.y))
        cand = rs2[:1]
    if not cand: continue
    m = max(area(r) for r in cand)
    keep = [r for r in cand if area(r) >= .15 * m]
    U = keep[0]
    for r in keep[1:]: U = U | r
    Wp = orig[pg - 1].rect.width
    U = U & f.Rect(44, 0, Wp - (X.get('right', 44)), 10000)
    if clip: U = U & f.Rect(clip)
    clean_page(pg)
    for er in X.get('erase', []): clean[pg - 1].draw_rect(f.Rect(er), color=(1, 1, 1), fill=(1, 1, 1))
    pix = clean[pg - 1].get_pixmap(clip=U, matrix=f.Matrix(3, 3))
    im = Image.open(io.BytesIO(pix.tobytes('png'))).convert('RGB')
    bg = Image.new('RGB', im.size, (255, 255, 255))
    diff = ImageChops.difference(im, bg).convert('L').point(lambda v: 255 if v > 18 else 0)
    box = diff.getbbox()
    if box and not X.get('keepwhite'): im = im.crop(box)
    elif X.get('keepwhite'): im = im
    # 가장자리에 떨어져 있는 작은 조각(선·마크) 제거: 행/열 방향으로 내용 덩어리를 나눠 작은 덩어리는 버림
    def bands(prof, total):
        runs = []; start = None
        for i, v in enumerate(prof + [0]):
            if v and start is None: start = i
            if not v and start is not None: runs.append([start, i, 0]); start = None
        for r in runs: r[2] = sum(prof[r[0]:r[1]])
        gap = max(3, int(len(prof) * .02))
        merged = []
        for r in runs:
            if merged and r[0] - merged[-1][1] <= gap: merged[-1][1] = r[1]; merged[-1][2] += r[2]
            else: merged.append(r)
        keep = [r for r in merged if r[2] >= .06 * total]
        return (keep[0][0], keep[-1][1]) if keep else (0, len(prof))
    for _ in range(0 if X.get('nobands') else 2):
        m = ImageChops.difference(im, Image.new('RGB', im.size, (255, 255, 255))).convert('L').point(lambda v: 1 if v > 18 else 0)
        w, h = im.size; px = m.load()
        rows = [sum(px[x, y] for x in range(0, w, 2)) for y in range(h)]
        tot = sum(rows) or 1
        y0, y1 = bands(rows, tot)
        cols = [sum(px[x, y] for y in range(y0, y1, 2)) for x in range(w)]
        x0, x1 = bands(cols, sum(cols) or 1)
        im = im.crop((x0, y0, x1, y1))
    w, h = im.size; pad = int(max(w, h) * .06)
    canvas = Image.new('RGB', (w + pad * 2, h + pad * 2), 'white'); canvas.paste(im, (pad, pad))
    canvas.thumbnail((720, 720))
    os.makedirs(os.path.join(OUT, key.split('/')[0]), exist_ok=True)
    canvas.save(os.path.join(OUT, key + '.jpg'), quality=82, optimize=True)
print('ok')
