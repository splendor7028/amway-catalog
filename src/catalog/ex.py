import pymupdf as f, re, json, sys
d=f.open('cat.pdf')
def cat_of(pg):
    if 70<=pg<=79 or 84<=pg<=89 or 234<=pg<=257: return 'food'
    if 26<=pg<=71: return 'nutrition'
    if 104<=pg<=164: return 'beauty'
    if 165<=pg<=189: return 'personal-care'
    if 190<=pg<=212: return 'home-care'
    if 213<=pg<=233: return 'home-living'
CODE=re.compile(r'(\d{4,5})\s+(\d{5,6}[A-Z]?)\b')
PRICE=re.compile(r'([\d,]{3,})\s*원')
SKIP=re.compile(r'\[|\+ 전용|세트|기획|패키지|한정|증정|에디션|스티커|용기|디스펜서|케이스$|쇼핑백|카탈로그')
out=[];side_prev={}
for i in range(270):
    pg=i+1;c=cat_of(pg)
    if not c: continue
    p=d[i];W=p.rect.width
    L=[]
    for b in p.get_text('dict')['blocks']:
        for l in b.get('lines',[]):
            t=''.join(s['text'] for s in l['spans']).replace('​','').replace('‌','').replace('\xa0',' ').strip()
            if not t: continue
            s=max([s for s in l['spans'] if s['text'].strip() and s['text'].strip()!='\x08'],key=lambda s:s['size'],default=l['spans'][0])
            L.append(dict(x=l['bbox'][0],y=l['bbox'][1],y1=l['bbox'][3],x1=l['bbox'][2],sz=round(s['size'],1),b=('Bold' in s['font'] or 'Heavy' in s['font'] or 'Black' in s['font']),t=t))
    side=''.join(l['t'] for l in sorted([l for l in L if l['x']<26 and 6<l['sz']<7.5 and len(l['t'])<=2],key=lambda l:l['y']))
    sub=side.split('|')[0].replace('ㆍ','·').strip() or side_prev.get(c,'')
    side_prev[c]=sub
    names=sorted([l for l in L if 12.6<=l['sz']<=13.6 and l['b'] and not CODE.search(l['t']) and '원' not in l['t']],key=lambda l:(l['x'],l['y']))
    # merge wrapped names
    m=[]
    for n in names:
        if m and abs(m[-1]['x']-n['x'])<3 and 0<n['y']-m[-1]['y']<20: m[-1]['t']+=' '+n['t']; m[-1]['y1']=n['y1']
        else: m.append(dict(n))
    imgs=[r for r in (f.Rect(x['bbox']) for x in p.get_image_info()) if r.width<W*0.7 and r.width>25]
    for n in m:
        right=min([o['x']-6 for o in m if o['x']>n['x']+40 and abs(o['y']-n['y'])<200]+[W-20])
        left=max([o['x']+40 for o in m if o['x']<n['x']-40 and abs(o['y']-n['y'])<200]+[n['x']-30])
        left=min(left,n['x']-8)
        col=[o for o in m if n['x']-40<o['x']<right and o['y']>n['y']]
        yend=min([o['y']-8 for o in col]+[740])
        R=[l for l in L if n['x']-8<=l['x']<right and n['y']+8<=l['y']<yend and l is not n]
        codes=[];price=None;size='';opts=[]
        for l in sorted(R,key=lambda l:l['y']):
            mc=CODE.search(l['t'])
            if mc and l['sz']>11:
                lab=re.sub(r'^[A-Z]\s+','',l['t'][mc.end():].strip())
                sz=[o['t'] for o in R if abs(o['y']-l['y'])<6 and o is not l and 8.5<=o['sz']<=9.5]
                below=[o['t'] for o in R if 6<o['y']-l['y']<16 and o['sz']<8 and abs(o['x']-l['x'])<5]
                opts.append(dict(code=mc.group(1),sku=mc.group(2),label=(lab or (below[0] if below else '')).strip(),size=(sz[0] if sz else '').strip(),price=None))
            mp=PRICE.search(l['t'])
            if mp and l['sz']>11 and l['b']:
                v=int(mp.group(1).replace(',',''))
                for o in opts:
                    if o['price'] is None: o['price']=v
                price=v
        for o in opts:
            if o['price'] is None and price: o['price']=price
        opts=[o for o in opts if o['price']]
        if not opts: continue
        name=re.sub(r'\s+',' ',n['t'])
        if SKIP.search(name): continue
        desc=[l['t'] for l in L if abs(l['x']-n['x'])<3 and 0<n['y']-l['y']<16 and 8<=l['sz']<=9.2]
        # sections
        secs=[];cur=None
        body=[l for l in sorted(R,key=lambda l:l['y']) if 7.5<=l['sz']<=8.3]
        for l in body:
            t=l['t']
            if t.startswith('•'):
                t=t.lstrip('•').strip()
                if cur is None: cur={'title':'','items':[]};secs.append(cur)
                cur['items'].append(t)
            elif l['b'] and not t.startswith('*'):
                cur={'title':t,'items':[]};secs.append(cur)
            else:
                if cur is None: cur={'title':'','items':[]};secs.append(cur)
                if cur['items']:
                    pv=cur['items'][-1]
                    sep='' if (re.search(r'[가-힣]$',pv) and re.match(r'[가-힣]',t)) else ' '
                    cur['items'][-1]=pv+sep+t
                else: cur['items'].append(t)
        secs=[s for s in secs if s['items'] or s['title']]
        # image: images in column above name
        top=max([o['y1']+5 for o in m if abs(o['x']-n['x'])<40 and o['y']<n['y']]+[30]) if False else 30
        prevs=[o for o in m if abs(o['x']-n['x'])<40 and o['y']<n['y']]
        if prevs:
            pv=max(prevs,key=lambda o:o['y']);
            Rp=[l for l in L if n['x']-8<=l['x']<right and pv['y']<=l['y']<n['y']-20]
            top=max([l['y1'] for l in Rp]+[pv['y1']])
        cx0,cx1=left-20,right+20
        cand=[r for r in imgs if r.x1>cx0+20 and r.x0<cx1-20 and r.y1<=n['y']+25 and r.y0<n['y']-10 and r.y0>=top-15]
        cand=[r for r in cand if not (r.width<48 and r.height<48)]
        cand=[r for r in cand if (r.x0+r.x1)/2>=n['x']-25 and (r.x0+r.x1)/2<=right+5]
        bb=None
        if cand:
            # nearest vertical cluster
            yb=max(r.y1 for r in cand)
            cl=[r for r in cand if r.y1>=yb-60]
            for r in cl: bb=r if bb is None else bb|r
        if bb is None:
            pool=[r for r in imgs if not (r.width<48 and r.height<48) and r.y0<yend]
            if pool:
                def dist(r):
                    cx=min(max(n['x'],r.x0),r.x1);cy=min(max(n['y'],r.y0),r.y1)
                    return abs(cx-n['x'])+abs(cy-n['y'])
                best=min(pool,key=dist)
                if dist(best)<120: bb=best
        if bb is not None:
            capy=min([l['y'] for l in L if abs(l['x']-n['x'])<4 and n['y']-30<l['y']<=n['y'] and l['y']>bb.y0+20]+[bb.y1+1])
            bb=f.Rect(bb.x0,bb.y0,bb.x1,min(bb.y1,capy-1))
            # 사진 아래쪽에 겹친 글자(제품명·설명)는 잘라냄
            low=[l for l in L if l['sz']>=6 and l['x']<bb.x1-5 and l['x1']>bb.x0+5 and bb.y0+bb.height*0.6<l['y']<bb.y1]
            if low: bb=f.Rect(bb.x0,bb.y0,bb.x1,min(l['y'] for l in low)-2)
        out.append(dict(page=pg,cat=c,sub=sub,name=name,desc=desc[0] if desc else '',opts=opts,secs=secs,img=[bb.x0,bb.y0,bb.x1,bb.y1] if bb else None))
json.dump(out,open('raw.json','w'),ensure_ascii=False,indent=1)
from collections import Counter
print(len(out),Counter(o['cat'] for o in out),'noimg',sum(1 for o in out if not o['img']))
