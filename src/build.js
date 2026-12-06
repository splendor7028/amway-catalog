// node src/build.js  →  hub/ 와 카테고리별 폴더를 다시 만듭니다.
// 모든 화면을 미리 HTML로 만들어 두기 때문에 네이버·구글 로봇이 내용을 그대로 읽을 수 있습니다.
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), S = __dirname;
const cfg = JSON.parse(fs.readFileSync(path.join(S, 'config.json')));
const data = {};
cfg.categories.forEach(c => { data[c.id] = JSON.parse(fs.readFileSync(path.join(S, 'data', c.id + '.json'))); data[c.id].products.forEach(p => p.imgPath = p.image ? `/${c.id}/${p.image}` : ''); });
const css = fs.readFileSync(path.join(S, 'style.css'), 'utf8'), js = fs.readFileSync(path.join(S, 'app.js'), 'utf8');
const ver = require('crypto').createHash('md5').update(css + js).digest('hex').slice(0, 8);
const today = new Date().toISOString().slice(0, 10);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const won = n => n ? n.toLocaleString('ko-KR') + '원' : '';
const BOTTLE = '<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="38" y="18" width="44" height="12" rx="3" fill="currentColor" opacity=".35"/><rect x="32" y="30" width="56" height="74" rx="8" fill="currentColor" opacity=".18"/><rect x="38" y="52" width="44" height="26" rx="2" fill="currentColor" opacity=".3"/></svg>';
const pic = (p, eager) => p.imgPath ? `<img src="${esc(p.imgPath)}" alt="${esc(p.name)} 제품 사진"${eager ? '' : ' loading="lazy"'} width="720" height="720">` : BOTTLE;
const FABS = `<div class="fabs"><a class="fab buy" href="${esc(cfg.orderUrl)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>회원 구매</a><a class="fab" href="${esc(cfg.chatUrl)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.8 5.3 4.6 6.7l-1 3.6c-.1.4.3.7.6.5l4.3-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.6 10-8S17.5 3 12 3z"/></svg>카톡 구매 문의</a></div><div class="toast" role="status" aria-live="polite"></div>`;
const codes = p => (p.options || p.size) ? `<div class="codes"><i>${p.options ? `옵션 ${p.options.length}개` : esc(p.size)}</i></div>` : '';
// 카탈로그 문구에 섞인 PV·BV 표기를 지웁니다
const noPV = t => String(t ?? '').replace(/\s*PV\s*[\d,]+/g, '').replace(/\s*BV\s*[\d,]+/g, '').replace(/\s{2,}/g, ' ').trim();
const ASK = (big) => `<a class="ask-btn${big ? ' big' : ''}" href="${esc(cfg.chatUrl)}" target="_blank" rel="noopener"><svg class="kk" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.8 5.3 4.6 6.7l-1 3.6c-.1.4.3.7.6.5l4.3-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.6 10-8S17.5 3 12 3z"/></svg>카톡 문의</a>`;
const priceRow = (p, inCard) => `${p.price ? `<b>${won(p.price)}</b>` : '<b class="ask">가격은 문의해 주세요</b>'}${inCard ? `<span class="ask-btn" role="link" tabindex="0" data-chat="${esc(cfg.chatUrl)}"><svg class="kk" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.8 5.3 4.6 6.7l-1 3.6c-.1.4.3.7.6.5l4.3-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.6 10-8S17.5 3 12 3z"/></svg>카톡 문의</span>` : ASK(true)}`;
const clip = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;

function page({ title, desc, url, image, color, verify, ld, body, extraHead = '' }) {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(url)}">
<meta name="robots" content="index,follow">
${verify ? `<meta name="naver-site-verification" content="${esc(verify)}">` : ''}
<meta property="og:type" content="website"><meta property="og:site_name" content="암웨이 제품 안내">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(url)}">${image ? `<meta property="og:image" content="${esc(image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f3f0e8">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='${encodeURIComponent(color)}'/><text x='16' y='22' font-size='16' text-anchor='middle' fill='white' font-family='sans-serif' font-weight='700'>A</text></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css?v=${ver}">${extraHead}
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}
</head><body>${body}${FABS}<script src="/app.js?v=${ver}" defer></script></body></html>`;
}

const REDIRECTS = Object.fromEntries(['1019','4173','1047'].map(id => [`/nutrition/p/${id}/`, `/food/p/${id}/`]));
const ALL_URLS = [];
const page404 = (color, home) => page({ title: '찾는 제품이 없어요 | 암웨이 제품 안내', desc: '페이지를 찾을 수 없습니다.', url: home, color,
  body: `<div class="wrap"><div class="top"><b>AMWAY 제품 안내</b><a class="r" href="${esc(cfg.hubUrl)}/">← 전체 카테고리</a></div><main class="nf"><p class="nf-code">404</p><h1>찾는 제품이 없어요</h1><p>제품이 다른 카테고리로 옮겨졌거나 판매가 끝났을 수 있어요. 전체 제품에서 다시 찾아보거나 카톡으로 물어보세요.</p><div class="nf-btns"><a class="ask-btn big" href="${esc(cfg.hubUrl)}/">전체 제품 보기</a><a class="ask-btn" href="${esc(cfg.chatUrl)}" target="_blank" rel="noopener">카톡 구매 문의</a></div></main></div>` }).replace('<meta name="robots" content="index,follow">', '<meta name="robots" content="noindex">');
const SRC_NOTE = '암웨이 카탈로그 2026 가을호(VOL.75) 기준 소비자가입니다. 개인 사업자가 운영하는 제품 안내 사이트이며 암웨이 공식 사이트가 아닙니다.';
const priceRange = ps => { const v = ps.map(p => p.price).filter(Boolean); return v.length ? `${won(Math.min(...v))}~${won(Math.max(...v))}` : ''; };
const LLMS = {};
{
  const all = cfg.categories.flatMap(c => data[c.id].products.map(p => ({ c, p })));
  LLMS.hub = {
    short: `# 암웨이 제품 안내 (카탈로그 2026 가을호)\n\n> 암웨이 전 제품 ${all.length}개를 6개 카테고리로 나눠 소비자가와 함께 정리한 안내 사이트입니다. ${SRC_NOTE}\n\n## 카테고리\n${cfg.categories.map(c => `- [${c.name}](${c.url}/): ${c.brands} 등 ${data[c.id].products.length}개, ${priceRange(data[c.id].products)}. 세부 분류: ${data[c.id].subs.join(', ')}`).join('\n')}\n\n## 구매 방법\n- 회원 구매: ${cfg.orderUrl}\n- 카카오톡 구매 문의(비회원 포함): ${cfg.chatUrl}\n\n## 전체 제품 목록\n- [llms-full.txt](${cfg.hubUrl}/llms-full.txt): 제품명, 카테고리, 소비자가, 상세 페이지 주소\n`,
    full: `# 암웨이 전 제품 목록 (카탈로그 2026 가을호 기준 소비자가)\n\n${SRC_NOTE}\n\n${cfg.categories.map(c => `## ${c.name} (${c.url}/)\n${data[c.id].products.map(p => `- ${p.name} | ${p.sub} | ${won(p.price)}${p.size ? ' | ' + p.size : ''}${p.desc ? ' | ' + p.desc : ''} | ${c.url}/p/${p.id}/`).join('\n')}`).join('\n\n')}\n`
  };
  for (const c of cfg.categories) {
    const D = data[c.id];
    LLMS[c.id] = { short: `# 암웨이 ${c.name} 제품 가격 (카탈로그 2026 가을호)\n\n> ${c.brands} 등 암웨이 ${c.name} ${D.products.length}개 제품의 소비자가 안내입니다(${priceRange(D.products)}). ${SRC_NOTE}\n\n${D.subs.map(sub => `## ${sub}\n${D.products.filter(p => p.sub === sub).map(p => `- [${p.name}](${c.url}/p/${p.id}/): ${won(p.price)}${p.desc ? ' — ' + p.desc : ''}`).join('\n')}`).join('\n\n')}\n\n## 다른 카테고리\n- [전체 카테고리](${cfg.hubUrl}/)\n- 구매 문의: ${cfg.chatUrl}\n` };
  }
}
const FAQ = (total) => [
  ['암웨이 카탈로그 2026 가을호 제품 가격은 어디서 볼 수 있나요?', `이 사이트에서 암웨이 카탈로그 2026 가을호(VOL.75) 기준 ${total}개 제품의 소비자가를 건강기능식품, 뷰티, 퍼스널케어, 홈케어, 홈리빙, 푸드 6개 카테고리로 나눠 볼 수 있습니다.`],
  ['암웨이 제품은 어떤 카테고리로 나뉘나요?', cfg.categories.map(c => `${c.name}(${c.brands})`).join(', ') + '로 나뉩니다.'],
  ['암웨이 회원이 아니어도 제품을 살 수 있나요?', '네. 회원이 아니어도 카카오톡 오픈채팅으로 구매 문의를 하시면 안내해 드립니다. 회원은 회원 구매 페이지에서 바로 주문할 수 있습니다.'],
  ['뉴트리라이트 제품은 몇 가지가 있나요?', `건강기능식품 카테고리에서 종합영양, 프로바이오틱스, 비타민·미네랄, 단백질, 기능성 건강, 뉴트리키즈 등 ${data.nutrition ? data.nutrition.products.length : ''}개 제품을 볼 수 있습니다.`],
  ['가격은 정확한가요?', '암웨이 카탈로그 2026 가을호(VOL.75)에 적힌 소비자가 기준입니다. 가격과 구성은 바뀔 수 있으니 구매 전에 문의해 주세요.']
];
// 모든 페이지를 허브 사이트(hub/) 하나에 씁니다. 카테고리는 hub/<id>/ 아래에 들어갑니다.
const ROOT = path.join(R, 'hub');
function writeSite(dir, files, siteUrl) {
  const d = dir === 'hub' ? ROOT : path.join(ROOT, dir);
  if (dir === 'hub') { for (const c of cfg.categories) fs.rmSync(path.join(ROOT, c.id), { recursive: true, force: true }); }
  fs.mkdirSync(d, { recursive: true });
  for (const [rel, html] of Object.entries(files)) { const f = path.join(d, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); }
  const im = path.join(S, 'img', dir);
  fs.rmSync(path.join(d, 'img'), { recursive: true, force: true });
  if (fs.existsSync(im)) fs.cpSync(im, path.join(d, 'img'), { recursive: true });
  if (LLMS[dir]) { fs.writeFileSync(path.join(d, 'llms.txt'), LLMS[dir].short); if (LLMS[dir].full) fs.writeFileSync(path.join(d, 'llms-full.txt'), LLMS[dir].full); }
  const urls = Object.keys(files).filter(f => f.endsWith('index.html')).map(f => siteUrl + '/' + f.replace(/index\.html$/, ''));
  ALL_URLS.push(...urls);
  return urls.length;
}
function finishSite() {
  const H = cfg.hubUrl;
  fs.writeFileSync(path.join(ROOT, 'style.css'), css);
  fs.writeFileSync(path.join(ROOT, 'app.js'), js);
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ALL_URLS.map(u => `<url><loc>${esc(u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  const bots = ['Yeti', 'Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot'];
  fs.writeFileSync(path.join(ROOT, 'robots.txt'), `# 검색엔진과 AI 검색 모두 수집을 허용합니다\n${bots.map(b => `User-agent: ${b}\nAllow: /\n`).join('\n')}\nUser-agent: *\nAllow: /\n\nSitemap: ${H}/sitemap.xml\n`);
  fs.writeFileSync(path.join(ROOT, '404.html'), page404('#1d2a22', H + '/'));
  fs.writeFileSync(path.join(ROOT, 'vercel.json'), JSON.stringify({ cleanUrls: true, trailingSlash: true, redirects: Object.entries(REDIRECTS).map(([source, destination]) => ({ source, destination, permanent: true })), headers: [{ source: '/(.*)/img/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] }, { source: '/img/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] }] }, null, 2));
  // 예전 카테고리 사이트 6개: 모든 주소를 허브의 새 주소로 영구 이동
  for (const c of cfg.categories) {
    const d = path.join(R, c.id);
    fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'vercel.json'), JSON.stringify({ redirects: [{ source: '/:path*', destination: `${c.url}/:path*`, permanent: true }] }, null, 2));
    fs.writeFileSync(path.join(d, 'index.html'), `<!doctype html><meta charset="utf-8"><title>${esc(c.name)} · 암웨이 제품 안내</title><link rel="canonical" href="${esc(c.url)}/"><meta http-equiv="refresh" content="0;url=${esc(c.url)}/"><a href="${esc(c.url)}/">${esc(c.name)} 페이지로 이동</a>`);
  }
  console.log('total', ALL_URLS.length, 'pages in hub');
}

const V = cfg.naverVerification || {};
// 제품 코드별 블로그 글: src/blog.json  { "2696": [{ "title": "...", "url": "https://blog.naver.com/...", "date": "2026.11.30" }] }
const BLOG = fs.existsSync(path.join(S, 'blog.json')) ? JSON.parse(fs.readFileSync(path.join(S, 'blog.json'))) : {};
const blogBox = p => { const list = BLOG[p.code] || []; if (!list.length) return '';
  return `<section class="blog"><h2>관련 블로그 글</h2><ul>${list.map(b => `<li><a href="${esc(b.url)}" target="_blank" rel="noopener"><span class="bt">${esc(b.title)}</span><span class="bm">네이버 블로그${b.date ? ' · ' + esc(b.date) : ''}</span><span class="ba" aria-hidden="true">→</span></a></li>`).join('')}</ul></section>`; };
const hubTop = `<div class="top"><b>AMWAY 제품 안내</b><span class="r">${cfg.categories.length} CATEGORIES</span></div>`;

// ---------- 허브 ----------
{
  const cats = `<ul class="cats">${cfg.categories.map(c => `<li><a href="${esc(c.url)}/" style="--dot:${c.color}"><i></i><div><strong>${esc(c.name)}</strong><small>${esc(c.brands)}</small></div><em>${data[c.id].products.length} →</em></a></li>`).join('')}</ul>`;
  const hub = {
    cats: Object.fromEntries(cfg.categories.map(c => [c.id, { name: c.name, url: c.url }])),
    all: cfg.categories.flatMap(c => data[c.id].products.map(p => ({ id: p.id, name: p.name, code: p.code, cat: c.id, q: [p.name, p.code, p.sku, p.desc, p.sub, ...(p.options || []).map(o => o.code)].join(' ').toLowerCase() })))
  };
  const total = hub.all.length;
  const body = `<div class="wrap">${hubTop}<main class="hub"><h1>필요한 제품을<br>가격까지 한 번에</h1><p class="lead">카테고리를 고르거나 제품명으로 찾아보세요. 전체 ${total}개 제품.</p>
<input id="q" class="search" type="search" placeholder="제품명으로 검색" aria-label="제품 검색" autocomplete="off">
<div id="out">${cats}</div>
<section class="faq"><h2>자주 묻는 질문</h2>${FAQ(total).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
<p class="about">암웨이 카탈로그(카다로그) 2026 가을호(VOL.75)를 기준으로 뉴트리라이트, 아티스트리, 지앤에이치, 이스프링 등 전 제품의 소비자가를 카테고리별로 정리했습니다. 개인이 운영하는 제품 안내 페이지이며, 가격과 구성은 바뀔 수 있으니 구매 전에 문의해 주세요.</p></main></div><script>window.HUB=${JSON.stringify(hub).replace(/</g, '\\u003c')}</script>`;
  const n = writeSite('hub', {
    'index.html': page({
      title: '암웨이 카탈로그 2026 가을호 | 전 제품 가격 한눈에', desc: `암웨이 카탈로그 2026 가을호 기준 뉴트리라이트, 아티스트리, 지앤에이치, 이스프링 등 ${total}개 제품 가격을 카테고리별로 정리했습니다.`,
      url: cfg.hubUrl + '/', image: cfg.hubUrl + '/img/og-a.jpg', color: '#1d2a22', verify: V.hub, body,
      ld: { '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebSite', name: '암웨이 제품 안내', alternateName: ['암웨이 카탈로그', '암웨이 카다로그'], url: cfg.hubUrl + '/', inLanguage: 'ko', description: `암웨이 카탈로그 2026 가을호 기준 ${total}개 제품 가격 안내` },
        { '@type': 'ItemList', name: '암웨이 제품 카테고리', itemListElement: cfg.categories.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: c.url + '/' })) },
        { '@type': 'FAQPage', mainEntity: FAQ(total).map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
      ] }
    })
  }, cfg.hubUrl);
  console.log('hub', n, 'pages');
}

// ---------- 카테고리 ----------
for (const c of cfg.categories) {
  const D = data[c.id], files = {};
  const style = `<style>:root{--c:${c.color};--ct:${c.tint}}</style>`;
  const abs = p => p.image ? `${c.url}/${p.image}` : '';
  const tabs = `<nav class="tabs" aria-label="카테고리">${cfg.categories.map(o => `<a href="${esc(o.url)}/"${o.id === c.id ? ' aria-current="page"' : ''}>${esc(o.name)}</a>`).join('')}</nav>`;
  const head = `<header class="sticky"><div class="top"><b>AMWAY 제품 안내</b><a class="r" href="${esc(cfg.hubUrl)}/">← 전체 카테고리</a></div>${tabs}</header>`;

  // 목록
  const cards = D.products.map((p, i) => `<a class="item" href="/${c.id}/p/${encodeURIComponent(p.id)}/" data-sub="${esc(p.sub)}" data-q="${esc([p.name, p.code, p.sku, p.desc, p.sub, ...(p.options || []).map(o => o.code)].join(' ').toLowerCase())}"><div class="ph">${pic(p, i < 4)}</div><div><p class="d">${esc(p.desc)}</p><h3>${esc(p.name)}</h3>${codes(p)}<div class="row2">${priceRow(p, true)}</div></div></a>`).join('');
  files['index.html'] = page({
    title: `${c.name} 제품 가격 | 암웨이 카탈로그 2026 가을호`,
    desc: `암웨이 카탈로그 2026 가을호 기준 ${c.brands} 등 ${c.name} ${D.products.length}개 제품 가격을 한 번에 확인하세요.`,
    url: c.url + '/', image: `${c.url}/img/og-cat.jpg`, color: c.color, extraHead: style,
    ld: { '@context': 'https://schema.org', '@graph': [
      { '@type': 'CollectionPage', name: `암웨이 ${c.name} 제품 가격`, url: c.url + '/', inLanguage: 'ko', description: `암웨이 카탈로그 2026 가을호 기준 ${c.name} ${D.products.length}개 제품 소비자가(${priceRange(D.products)})`, isPartOf: { '@type': 'WebSite', name: '암웨이 제품 안내', url: cfg.hubUrl + '/' } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: '전체', item: cfg.hubUrl + '/' }, { '@type': 'ListItem', position: 2, name: c.name, item: c.url + '/' }] },
      { '@type': 'ItemList', name: c.name, itemListElement: D.products.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${c.url}/p/${p.id}/`, name: p.name })) }
    ] },
    body: `<div class="wrap">${head}<div class="intro"><h1>${esc(c.name)}</h1><p>${esc(c.brands)} · ${D.products.length}개</p><p class="summary">암웨이 ${esc(c.name)} 제품 ${D.products.length}개를 ${esc(D.subs.join(', '))}로 나눠 정리했어요. 카탈로그 2026 가을호 기준 소비자가는 ${esc(priceRange(D.products))}입니다.</p><input id="q" class="search" type="search" placeholder="제품명으로 검색" aria-label="제품 검색" autocomplete="off"></div>
<div class="chips" role="group" aria-label="세부 분류">${['전체', ...D.subs].map((s, i) => `<button type="button" aria-pressed="${i === 0}" data-sub="${esc(s)}">${esc(s)}</button>`).join('')}</div>
<div class="list" id="list">${cards}<p class="empty" id="empty" hidden>찾는 제품이 없어요. 카톡 구매 문의로 물어보세요.</p></div><p class="src list-src">카탈로그 2026 가을호(VOL.75) 기준 소비자가 · 개인 사업자가 운영하는 제품 안내 페이지이며, 암웨이 공식 사이트가 아닙니다.</p></div>`
  });

  // 상세
  for (const p of D.products) {
    const secs = (p.sections || []).map(x => ({ title: noPV(x.title), items: x.items.map(noPV).filter(Boolean) })).filter(x => x.title || x.items.length).map(x => `${x.title ? `<h2>${esc(x.title)}</h2>` : ''}${x.items.length ? `<ul>${x.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}`).join('');
    const opts = p.options ? `<h2>옵션별 가격</h2><table class="opts"><tbody>${p.options.map(o => `<tr><td><span class="oc">${esc(noPV([o.label, o.size].filter(Boolean).join(' · ')) || '기본')}</span></td><td>${won(o.price)}</td><td>${ASK(false)}</td></tr>`).join('')}</tbody></table>` : '';
    const url = `${c.url}/p/${p.id}/`;
    const desc = clip(`${p.name}${p.desc ? ' - ' + p.desc : ''}. 소비자가 ${won(p.price)}${p.size ? ', ' + p.size : ''}. 가격을 확인하고 바로 구매 문의하세요.`, 155);
    files[`p/${p.id}/index.html`] = page({
      title: `${p.name} 가격 | ${c.name}`, desc, url, image: `${c.url}/img/og/${p.id}.jpg`, color: c.color, extraHead: style,
      ld: {
        '@context': 'https://schema.org', '@graph': [
        { '@type': 'Product', name: p.name, sku: p.code, mpn: p.sku, brand: { '@type': 'Brand', name: 'Amway' }, category: `${c.name} > ${p.sub}`,
          ...(p.desc ? { description: p.desc } : {}), ...(p.image ? { image: abs(p) } : {}),
          offers: p.options ? { '@type': 'AggregateOffer', priceCurrency: 'KRW', lowPrice: Math.min(...p.options.map(o => o.price)), highPrice: Math.max(...p.options.map(o => o.price)), offerCount: p.options.length, url } : { '@type': 'Offer', priceCurrency: 'KRW', price: p.price, url } },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: '전체', item: cfg.hubUrl + '/' }, { '@type': 'ListItem', position: 2, name: c.name, item: c.url + '/' }, { '@type': 'ListItem', position: 3, name: p.name, item: url }] }
      ] },
      body: `<div class="wrap"><header class="sticky"><div class="top"><b>AMWAY 제품 안내</b><a class="r" href="/${c.id}/">← ${esc(c.name)}</a></div></header>
<main class="dt"><div class="hero">${pic(p, true)}</div><div class="body">
<nav class="crumb" aria-label="위치"><a href="${esc(cfg.hubUrl)}/">전체</a> › <a href="/${c.id}/">${esc(c.name)}</a> › ${esc(p.sub)}</nav>
<p class="d">${esc(p.desc)}</p><h1>${esc(p.name)}</h1>${codes(p)}
<div class="price">${priceRow(p)}</div>${p.options ? `<p class="note">옵션 ${p.options.length}개 · 아래에서 옵션별 가격을 확인하세요</p>` : ''}
${opts}${secs}
<p class="summary">${esc(p.name)}은(는) 암웨이 ${esc(c.name)} › ${esc(p.sub)} 제품이에요. 카탈로그 2026 가을호 기준 소비자가는 ${p.options ? esc(priceRange(p.options)) + `(옵션 ${p.options.length}개)` : esc(won(p.price))}${p.size && !p.options ? `, 용량은 ${esc(p.size)}` : ''}입니다.</p>
${blogBox(p)}
<p class="src">카탈로그 2026 가을호(VOL.75) 기준 소비자가입니다. 가격과 구성은 바뀔 수 있으니 주문 전에 확인해 주세요.<br>개인 사업자가 운영하는 제품 안내 페이지이며, 암웨이 공식 사이트가 아닙니다.</p></div></main></div>`
    });
  }
  const n = writeSite(c.id, files, c.url);
  console.log(c.id, n, 'pages');
}
finishSite();
