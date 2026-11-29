(function(){
const C=window.CATALOG, $=s=>document.querySelector(s), root=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const won=n=>n?n.toLocaleString('ko-KR')+'원':'';
const BOTTLE='<svg viewBox="0 0 120 120" aria-hidden="true"><rect x="38" y="18" width="44" height="12" rx="3" fill="currentColor" opacity=".35"/><rect x="32" y="30" width="56" height="74" rx="8" fill="currentColor" opacity=".18"/><rect x="38" y="52" width="44" height="26" rx="2" fill="currentColor" opacity=".3"/></svg>';
const pic=p=>p.image?`<img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy" onerror="this.replaceWith(document.createRange().createContextualFragment(window.BOTTLE))">`:BOTTLE;window.BOTTLE=BOTTLE;
const fabs=`<div class="fabs"><a class="fab buy" href="${esc(C.orderUrl)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>주문하기</a><a class="fab" href="${esc(C.chatUrl)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3C6.5 3 2 6.6 2 11c0 2.8 1.8 5.3 4.6 6.7l-1 3.6c-.1.4.3.7.6.5l4.3-2.8c.5.1 1 .1 1.5.1 5.5 0 10-3.6 10-8S17.5 3 12 3z"/></svg>주문 문의</a></div><div class="toast" role="status" aria-live="polite"></div>`;
const match=(p,q)=>[p.name,p.brand,p.code,p.sku,p.desc,p.sub].join(' ').toLowerCase().includes(q);
function toast(t){const el=$('.toast');el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),1600)}
document.addEventListener('click',e=>{const b=e.target.closest('.copy');if(!b)return;e.preventDefault();
  const v=b.dataset.code;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).catch(()=>{const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove()})
  .finally(()=>{b.classList.add('done');b.textContent='복사됨';toast(`코드 ${v} 복사됨`);setTimeout(()=>{b.classList.remove('done');b.textContent='코드 복사'},1500)})});
const codes=p=>p.code?`<div class="codes"><span>${esc(p.code)}</span>${p.sku?`<span>${esc(p.sku)}</span>`:''}${p.options?`<i>옵션 ${p.options.length}개</i>`:p.size?`<i>${esc(p.size)}</i>`:''}</div>`:(p.size?`<div class="codes"><i>${esc(p.size)}</i></div>`:'');
const priceRow=(p,big)=>`${p.price?`<b>${won(p.price)}</b>`:'<b class="ask">가격은 문의해 주세요</b>'}${p.code?`<button class="copy" data-code="${esc(p.code)}">코드 복사</button>`:''}`;

if(C.mode==='hub'){
  document.title='암웨이 제품 안내';
  root.innerHTML=`<div class="wrap"><div class="top"><b>AMWAY 제품 안내</b><span class="r">${C.categories.length} CATEGORIES</span></div>
  <main class="hub"><h1>필요한 제품을<br>코드까지 한 번에</h1><p class="lead">카테고리를 고르거나 제품명·코드로 찾아보세요.</p>
  <label class="sr" for="q" hidden>제품 검색</label><input id="q" class="search" type="search" placeholder="제품명 또는 2696 같은 코드" autocomplete="off">
  <div id="out"></div></main></div>${fabs}`;
  const out=$('#out'),cats=`<ul class="cats">${C.categories.map(c=>`<li><a href="${esc(c.url)}" style="--dot:${c.color}"><i></i><div><strong>${esc(c.name)}</strong><small>${esc(c.brands)}</small></div><em>${C.all.filter(p=>p.cat===c.id).length} →</em></a></li>`).join('')}</ul>`;
  const draw=()=>{const q=$('#q').value.trim().toLowerCase();if(!q){out.innerHTML=cats;return}
    const r=C.all.filter(p=>match(p,q)),cat=id=>C.categories.find(c=>c.id===id);
    out.innerHTML=r.length?`<ul class="results">${r.map(p=>`<li><a href="${esc(cat(p.cat).url)}/?p=${encodeURIComponent(p.id)}"><span>${esc(p.name)}${p.code?` · ${esc(p.code)}`:''}</span><small>${esc(cat(p.cat).name)} →</small></a></li>`).join('')}</ul>`:`<p class="empty">“${esc(q)}”에 맞는 제품이 없어요. 주문 문의로 물어보세요.</p>`};
  $('#q').addEventListener('input',draw);draw();return;
}

const cat=C.categories.find(c=>c.id===C.mode), D=C.data;
document.documentElement.style.setProperty('--c',cat.color);document.documentElement.style.setProperty('--ct',cat.tint);
const tabs=`<nav class="tabs" aria-label="카테고리">${C.categories.map(c=>`<a href="${esc(c.url)}"${c.id===cat.id?' aria-current="page"':''}>${esc(c.name)}</a>`).join('')}</nav>`;
function render(){
  const id=new URLSearchParams(location.search).get('p'), p=id&&D.products.find(x=>x.id===id);
  scrollTo(0,0);
  if(p){
    document.title=`${p.name} · ${cat.name}`;
    const secs=(p.sections||[]).map(x=>`${x.title?`<h2>${esc(x.title)}</h2>`:''}${x.items.length?`<ul>${x.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul>`:''}`).join('');
    const opts=p.options?`<h2>옵션별 코드·가격</h2><table class="opts"><tbody>${p.options.map(o=>`<tr><td><span class="oc">${esc(o.code)}</span>${o.label||o.size?`<small>${esc([o.label,o.size].filter(Boolean).join(' · '))}</small>`:''}</td><td>${won(o.price)}</td><td><button class="copy" data-code="${esc(o.code)}">코드 복사</button></td></tr>`).join('')}</tbody></table>`:'';
    root.innerHTML=`<div class="wrap"><header class="sticky"><div class="top"><b>AMWAY 제품 안내</b><a class="r" href="./" data-nav>← ${esc(cat.name)}</a></div></header>
    <main class="dt"><div class="hero">${pic(p)}</div><div class="body"><p class="d">${esc(p.desc)}</p><h1>${esc(p.name)}</h1>${codes(p)}
    <div class="price">${priceRow(p)}</div>${p.options?`<p class="note">옵션 ${p.options.length}개 · 아래에서 코드를 확인하세요</p>`:''}
    ${opts}${secs}</div></main></div>${fabs}`;
    return;
  }
  document.title=`${cat.name} · 암웨이 제품 안내`;
  root.innerHTML=`<div class="wrap"><header class="sticky"><div class="top"><b>AMWAY 제품 안내</b><a class="r" href="${esc(C.hubUrl)}">← 전체 카테고리</a></div>${tabs}</header>
  <div class="intro"><h1>${esc(cat.name)}</h1><p>${esc(cat.brands)} · ${D.products.length}개</p><input id="q" class="search" type="search" placeholder="제품명 또는 코드 검색" aria-label="제품 검색" autocomplete="off"></div>
  <div class="chips" role="group" aria-label="세부 분류">${['전체',...D.subs].map((s,i)=>`<button aria-pressed="${i===0}" data-sub="${esc(s)}">${esc(s)}</button>`).join('')}</div>
  <div class="list" id="list"></div></div>${fabs}`;
  let sub='전체';const draw=()=>{const q=$('#q').value.trim().toLowerCase();
    const r=D.products.filter(p=>(sub==='전체'||p.sub===sub)&&(!q||match(p,q)));
    $('#list').innerHTML=r.length?r.map(p=>`<a class="item" href="?p=${encodeURIComponent(p.id)}" data-nav><div class="ph">${pic(p)}</div><div><p class="d">${esc(p.desc)}</p><h3>${esc(p.name)}</h3>${codes(p)}<div class="row2">${priceRow(p)}</div></div></a>`).join(''):'<p class="empty">찾는 제품이 없어요. 주문 문의로 물어보세요.</p>'};
  $('.chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sub=b.dataset.sub;document.querySelectorAll('.chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
  $('#q').addEventListener('input',draw);draw();
}
document.addEventListener('click',e=>{const a=e.target.closest('a[data-nav]');if(!a||e.target.closest('.copy')||e.metaKey||e.ctrlKey)return;e.preventDefault();history.pushState(null,'',a.getAttribute('href'));render()});
addEventListener('popstate',render);render();
})();
