// node src/build.js  →  hub/ 와 카테고리별 폴더를 다시 만듭니다
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..'),S=__dirname;
const cfg=JSON.parse(fs.readFileSync(path.join(S,'config.json')));
const data={};cfg.categories.forEach(c=>data[c.id]=JSON.parse(fs.readFileSync(path.join(S,'data',c.id+'.json'))));
const all=cfg.categories.flatMap(c=>data[c.id].products.map(p=>({id:p.id,name:p.name,brand:p.brand,code:p.code,sku:p.sku,desc:p.desc,sub:p.sub,cat:c.id})));
const css=fs.readFileSync(path.join(S,'style.css'),'utf8'),js=fs.readFileSync(path.join(S,'app.js'),'utf8');
const page=(title,desc,color,payload)=>`<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title><meta name="description" content="${desc}"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta name="theme-color" content="#f3f0e8">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' fill='${encodeURIComponent(color)}'/><text x='16' y='22' font-size='16' text-anchor='middle' fill='white' font-family='sans-serif' font-weight='700'>A</text></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;700&family=IBM+Plex+Mono:wght@500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css"></head><body><div id="app"></div>
<script>window.CATALOG=${JSON.stringify(payload)}</script><script src="app.js"></script></body></html>`;
const out=(dir,html)=>{const d=path.join(R,dir);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(path.join(d,'index.html'),html);fs.writeFileSync(path.join(d,'style.css'),css);fs.writeFileSync(path.join(d,'app.js'),js);const im=path.join(S,'img',dir);if(fs.existsSync(im)){fs.rmSync(path.join(d,'img'),{recursive:true,force:true});fs.cpSync(im,path.join(d,'img'),{recursive:true})}};
const base={orderUrl:cfg.orderUrl,chatUrl:cfg.chatUrl,hubUrl:cfg.hubUrl,categories:cfg.categories};
out('hub',page('암웨이 제품 안내','카테고리별 암웨이 제품을 코드와 가격까지 한 번에','#1d2a22',{...base,mode:'hub',all}));
cfg.categories.forEach(c=>out(c.id,page(`${c.name} · 암웨이 제품 안내`,`${c.brands} 제품 안내`,c.color,{...base,mode:c.id,data:data[c.id]})));
console.log('built: hub,',cfg.categories.map(c=>c.id).join(', '));
