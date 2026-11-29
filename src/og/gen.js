// 카톡·SNS 공유 미리보기 사진(1200×630)을 만듭니다.  node src/og/gen.js
// - 허브: A안(안내서형)  → src/img/hub/og-a.jpg
// - 제품: C안(제품 한 개 + 코드·가격) → src/img/<카테고리>/og/<id>.jpg
// Playwright(크로미움)가 필요합니다.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const S = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(S, 'config.json')));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => n.toLocaleString('ko-KR') + '원';
const FONT = '<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">';
const img = (cat, file) => { const f = path.join(S, 'img', cat, file); return fs.existsSync(f) ? 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64') : ''; };

function productHtml(c, p) {
  const n = p.name.length, size = n <= 9 ? 64 : n <= 14 ? 54 : n <= 20 ? 46 : 38;
  return `<!doctype html><meta charset="utf-8">${FONT}<style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;font-family:"IBM Plex Sans KR";color:#1d2a22;word-break:keep-all;background:#f3f0e8;display:grid;grid-template-columns:560px 1fr}
.ph{background:#fff;display:grid;place-items:center;border-right:1px solid #cfc9ba}.ph img{max-width:84%;max-height:84%}
.t{padding:64px 60px 56px;display:flex;flex-direction:column}
.k{display:flex;justify-content:space-between;font-weight:700;font-size:22px;border-bottom:3px solid #1d2a22;padding-bottom:12px}.k span{color:${c.color}}
.d{font-size:24px;color:#59665d;margin-top:36px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
h1{font-size:${size}px;letter-spacing:-.03em;line-height:1.16;margin-top:8px;text-wrap:balance}
.codes{display:flex;gap:10px;margin-top:24px}.codes span{font:500 32px "IBM Plex Mono";padding:2px 13px;border:3px solid ${c.color};color:${c.color}}.codes span:first-child{background:${c.color};color:#fff}
.pr{display:flex;align-items:baseline;gap:16px;font-size:50px;font-weight:700;margin-top:auto;font-variant-numeric:tabular-nums}.pr small{font-size:22px;font-weight:500;color:#59665d}
</style><div class="ph">${p.image ? `<img src="${img(c.id, p.image.replace(/^img\//, ''))}">` : ''}</div>
<div class="t"><div class="k">AMWAY 제품 안내<span>${esc(c.name)}</span></div>${p.desc ? `<p class="d">${esc(p.desc)}</p>` : '<p class="d"></p>'}<h1>${esc(p.name)}</h1>
<div class="codes"><span>${esc(p.code)}</span>${p.sku ? `<span>${esc(p.sku)}</span>` : ''}</div>
<div class="pr">${won(p.price)}${p.options ? `<small>옵션 ${p.options.length}개</small>` : p.size ? `<small>${esc(p.size)}</small>` : ''}</div></div>`;
}

const HUB_PICK = { nutrition: '2696', beauty: '2668', 'personal-care': '3540', 'home-care': '1252', 'home-living': '1739', food: '5138' };
function hubHtml(total) {
  return `<!doctype html><meta charset="utf-8">${FONT}<style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;font-family:"IBM Plex Sans KR";color:#1d2a22;word-break:keep-all;background:#f3f0e8;padding:64px 72px;display:grid;grid-template-columns:1fr 432px;grid-template-rows:auto 1fr;gap:0 40px}
.top{grid-column:1/-1;display:flex;justify-content:space-between;border-bottom:3px solid #1d2a22;padding-bottom:14px;font-weight:700;font-size:22px}.top span{font:500 20px "IBM Plex Mono";color:#59665d}
.l{align-self:center}h1{font-size:76px;line-height:1.12;letter-spacing:-.03em}
p{font-size:28px;color:#59665d;margin-top:22px}
ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:10px 22px;margin-top:34px;font-size:24px;font-weight:500}li::before{content:"";display:inline-block;width:13px;height:13px;border-radius:50%;background:var(--d);margin-right:9px;vertical-align:2px}
.g{display:grid;grid-template-columns:repeat(3,136px);grid-auto-rows:136px;gap:12px;align-self:center}.g div{background:#fff;display:grid;place-items:center;border:1px solid #cfc9ba;overflow:hidden}.g img{max-width:118px;max-height:118px}
</style><div class="top">AMWAY 제품 안내<span>${total} PRODUCTS</span></div>
<div class="l"><h1>필요한 제품을<br>코드까지 한 번에</h1><p>제품명·코드로 찾고, 가격 보고, 바로 주문 문의</p>
<ul>${cfg.categories.map(c => `<li style="--d:${c.color}">${esc(c.name)}</li>`).join('')}</ul></div>
<div class="g">${cfg.categories.map(c => `<div><img src="${img(c.id, HUB_PICK[c.id] + '.jpg')}"></div>`).join('')}</div>`;
}

function catHtml(c, ps) {
  const withImg = ps.filter(p => p.image), subs = [...new Set(withImg.map(p => p.sub))];
  const pick = []; for (let i = 0; pick.length < 6 && i < withImg.length; i++) for (const s of subs) { const p = withImg.filter(x => x.sub === s)[i]; if (p && pick.length < 6) pick.push(p); }
  return `<!doctype html><meta charset="utf-8">${FONT}<style>
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;overflow:hidden;font-family:"IBM Plex Sans KR";color:#1d2a22;word-break:keep-all;background:#f3f0e8;padding:64px 72px;display:grid;grid-template-columns:1fr 432px;grid-template-rows:auto 1fr;gap:0 40px}
.top{grid-column:1/-1;display:flex;justify-content:space-between;border-bottom:3px solid #1d2a22;padding-bottom:14px;font-weight:700;font-size:22px}.top span{font:500 20px "IBM Plex Mono";color:${c.color}}
.l{align-self:center}h1{font-size:84px;line-height:1.1;letter-spacing:-.03em;color:${c.color}}
p{font-size:30px;color:#59665d;margin-top:20px}
ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px 10px;margin-top:30px}li{font-size:22px;font-weight:500;border:2px solid ${c.color};color:${c.color};padding:3px 12px}
.g{display:grid;grid-template-columns:repeat(3,136px);grid-auto-rows:136px;gap:12px;align-self:center}.g div{background:#fff;display:grid;place-items:center;border:1px solid #cfc9ba;overflow:hidden}.g img{max-width:118px;max-height:118px}
</style><div class="top">AMWAY 제품 안내<span>${ps.length} PRODUCTS</span></div>
<div class="l"><h1>${esc(c.name)}</h1><p>${esc(c.brands)}</p><ul>${[...new Set(ps.map(p => p.sub))].slice(0, 6).map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>
<div class="g">${pick.map(p => `<div><img src="${img(c.id, p.image.replace(/^img\//, ''))}"></div>`).join('')}</div>`;
}

(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
  let total = 0;
  for (const c of cfg.categories) {
    const D = JSON.parse(fs.readFileSync(path.join(S, 'data', c.id + '.json')));
    const out = path.join(S, 'img', c.id, 'og'); fs.mkdirSync(out, { recursive: true });
    for (const p of D.products) {
      await pg.setContent(productHtml(c, p), { waitUntil: 'networkidle' });
      await pg.screenshot({ path: path.join(out, p.id + '.jpg'), type: 'jpeg', quality: 82 });
      total++;
    }
    await pg.setContent(catHtml(c, D.products), { waitUntil: 'networkidle' });
    await pg.screenshot({ path: path.join(S, 'img', c.id, 'og-cat.jpg'), type: 'jpeg', quality: 85 });
    console.log(c.id, D.products.length);
  }
  fs.mkdirSync(path.join(S, 'img', 'hub'), { recursive: true });
  await pg.setContent(hubHtml(total), { waitUntil: 'networkidle' });
  await pg.screenshot({ path: path.join(S, 'img', 'hub', 'og-a.jpg'), type: 'jpeg', quality: 85 });
  await b.close();
})();
