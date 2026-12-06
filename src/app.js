// 미리 만들어진(정적) 페이지 위에서 검색·필터·코드 복사만 담당합니다.
(function(){
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// 예전 주소(?p=2696)로 들어오면 새 주소(/p/2696/)로 보냅니다
const old=new URLSearchParams(location.search).get('p');
if(old){location.replace(location.pathname.replace(/\/$/,'')+'/p/'+encodeURIComponent(old)+'/');return;}

function toast(t){const el=$('.toast');if(!el)return;el.textContent=t;el.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('on'),1600)}
document.addEventListener('click',e=>{const b=e.target.closest('.copy');if(!b)return;e.preventDefault();e.stopPropagation();
  const v=b.dataset.code;
  const fallback=()=>{const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove()};
  (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).catch(fallback)
  .finally(()=>{b.classList.add('done');b.textContent='복사됨';toast(`코드 ${v} 복사됨`);setTimeout(()=>{b.classList.remove('done');b.textContent='코드 복사'},1500)})});

// 목록 카드 안의 '구매 문의' → 오픈채팅 (카드 링크로 넘어가지 않게)
document.addEventListener('click',e=>{const b=e.target.closest('.ask-btn[data-chat]');if(!b)return;e.preventDefault();e.stopPropagation();window.open(b.dataset.chat,'_blank','noopener')},true);
document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.ask-btn[data-chat]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();window.open(b.dataset.chat,'_blank','noopener')}});

// 카테고리 목록: 세부 분류 + 검색
const list=$('#list');
if(list){
  const cards=$$('#list .item'), empty=$('#empty'), q=$('#q'); let sub='전체';
  const draw=()=>{const k=q.value.trim().toLowerCase();let n=0;
    cards.forEach(c=>{const ok=(sub==='전체'||c.dataset.sub===sub)&&(!k||c.dataset.q.includes(k));c.hidden=!ok;if(ok)n++});
    empty.hidden=n>0};
  $('.chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sub=b.dataset.sub;$$('.chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
  q.addEventListener('input',draw);
}

// 허브: 전체 제품 검색
const out=$('#out');
if(out&&window.HUB){
  const H=window.HUB, q=$('#q'), cats=out.innerHTML;
  const draw=()=>{const k=q.value.trim().toLowerCase();if(!k){out.innerHTML=cats;return}
    const r=H.all.filter(p=>p.q.includes(k));
    out.innerHTML=r.length?`<ul class="results">${r.map(p=>{const c=H.cats[p.cat];return `<li><a href="${esc(c.url)}/p/${encodeURIComponent(p.id)}/"><span>${esc(p.name)}</span><small>${esc(c.name)} →</small></a></li>`}).join('')}</ul>`:`<p class="empty">“${esc(k)}”에 맞는 제품이 없어요. 비회원 구매(오픈채팅)로 물어보세요.</p>`};
  q.addEventListener('input',draw);
}
})();
