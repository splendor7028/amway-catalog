import json,re,os,pymupdf as f
from PIL import Image
import os
R=os.environ.get('REPO', os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
raw=[o for o in json.load(open('raw.json')) if not 234<=o['page']<=257 and '번들팩' not in o['name']]
# ---- 카탈로그 원본 대조 후 수동 수정 ----
def O(code,sku,label,size,price): return dict(code=code,sku=sku,label=label,size=size,price=price)
DX_TARGET={'title':'섭취 대상자','items':['인스턴트 중심의 불규칙한 식습관으로 고른 영양소 섭취가 어려운 분','야외 활동이 많거나 운동을 즐겨 필수영양소를 많이 소모하는 분','바쁜 일상에 지치고 에너지 소모가 많아 필수영양소를 많이 소모하는 성인','활기찬 생활을 즐기고 싶은 중·장년층','활동량이 많고 영양소를 충분히 섭취할 수 없는 청소년','영양 섭취에 더 신경 써야 하는 임산부 및 수유부']}
DX_RAW=[{'title':'주원료','items':['아세로라체리']},{'title':'부원료','items':['마리골드, 자몽, 강황, 양파, 알팔파, 레몬, 블랙커런트, 블루베리, 엘더베리, 토마토, 스위트오렌지, 만다린오렌지, 파슬리, 물냉이, 시금치, 포도, 로즈마리, 페퍼민트']}]
for o in raw:
    c=o['opts'][0]['code']
    if c in ('8843','8844'):
        o['secs']=[{'title':'구성 골드팩 124 정, 실버팩 124 정, 그린팩 124 정','items':[]},DX_TARGET]+DX_RAW
    if c=='8846':
        keep=[x for x in o['secs'] if x['title'].startswith('구성') or x['title']=='주의 사항']
        o['secs']=keep[:1]+[DX_TARGET]+DX_RAW+keep[1:]
if not any(o['opts'][0]['code']=='3056' for o in raw):
    raw.append(dict(page=56,cat='nutrition',sub='기능성',name='글루코헬스',desc='미리미리 챙기는 스마트한 혈당 습관',opts=[O('3056','319041K','','180 정',94000)],img=[37,61,159,245],
      secs=[{'title':'','items':['식후 혈당 상승 억제에 도움을 줄 수 있는 기능성을 인정받은 바나바잎 추출물을 함유한 제품입니다.']},{'title':'섭취 대상자','items':['미리미리 건강한 혈당 케어 방법을 찾는 분','평소 당, 탄수화물을 많이 섭취하는 분','건강한 대사 관리를 위한 영양이 필요한 분','적극적인 혈당 케어가 필수적인 중·장년층']}]))
for o in raw:
    c=o['opts'][0]['code']
    if c=='3940':
        o['name']='퓨처 글로우 래디언트 핏 쿠션 파운데이션 SPF50+/PA++++';o['img']=[51,89,190,252]
        o['opts']=[O('3940','127469K','본품 21호 맑고 투명한 피부 톤','30 g(15 g × 2)',54000),O('3943','127470K','본품 23호 차분한 피부 톤','30 g(15 g × 2)',54000),O('3928','127562K','리필 21호 맑고 투명한 피부 톤','15 g',24000),O('3929','127563K','리필 23호 차분한 피부 톤','15 g',24000)]
    if c=='3190':
        o['name']='퓨처 글로우 퍼펙트 핏 쿠션 파운데이션 SPF50+/PA++++';o['img']=[304,89,443,252]
        o['opts']=[O('3190','312741K','본품 21호 맑고 투명한 피부 톤','30 g(15 g × 2)',54000),O('3191','312742K','본품 23호 차분한 피부 톤','30 g(15 g × 2)',54000),O('3192','312743K','리필 21호 맑고 투명한 피부 톤','15 g',24000),O('3193','312744K','리필 23호 차분한 피부 톤','15 g',24000)]
    if c=='3709':
        o['img']=[28,85,390,245]
        o['opts']=[O('3709','126736R','골든 하베스트','8.8 g',47000),O('3605','126737D','피치 바스켓','8.8 g',47000),O('3606','126738D','베리 가든','8.8 g',47000)]
        blush=json.loads(json.dumps(o));blush['name']='고 바이브런트 크림 앤 파우더 블러쉬 듀오';blush['desc']='';blush['img']=[24,469,248,615];blush['secs']=[]
        blush['opts']=[O('3746','127472D','피치 데이즈','크림 5 g, 파우더 4 g',43000),O('3747','127473D','핑크 스프링 플링','크림 5 g, 파우더 4 g',43000)]
        raw.append(blush)
    if c=='3607': o['name']='고 바이브런트 펜슬 아이라이너'
    if c=='3610': o['name']='고 바이브런트 브로우 펜슬 앤 틴티드 젤'
    if c=='5287': o['opts']=[O('5287','276007K','A','600 ml',10100),O('5288','259117K','B','1700 ml',12800)]
    if c=='4173':
        for x,lab in zip(o['opts'],['카페라떼','초콜릿','밀크티']): x['label']=lab;x['size']='51 g × 14 포'
IMG={'5138':[63,75,124,197],'3896':[56,265,131,401],'5277':[69,443,117,570],'3616':[69,612,117,739],
 '3040':[164,29,218,197],'3650':[60,62,117,199],'3651':[60,422,117,559],'4134':[95,107,235,241],'4132':[95,107,235,241],'3759':[38,513,256,679],
 '3413':[60,88,250,282],'3414':[60,88,250,282],'1739':[75,12,225,203],'1737':[56,232,148,385],'2440':[319,245,407,377],
 '5152':[60,415,131,522],'5153':[230,422,295,521],'1478':[400,438,521,531]}
for o in raw:
    c=o['opts'][0]['code']
    if c in IMG: o['img']=IMG[c]
    if c=='2668': o['opts']=o['opts'][:1]
    if c in('1739','1737'): o['opts']=o['opts'][:1]
    if c=='2440' and o['page']==215: o['name']='엣모스피어 스카이 탈취 필터'
    if c in ('4132','4134') and '에버 퍼펙트' in o['name']:
        o['opts']=[dict(code='4132',sku='127832D',label='리필 101 쉘',size='12 g',price=43000),dict(code='4134',sku='127834D',label='리필 103 아이보리',size='12 g',price=43000),dict(code='4044',sku='127844D',label='케이스',size='',price=18000)]
H=re.compile(r'[가-힣]')
def clean(s): return re.sub(r'[\x00-\x1f​-‍﻿]','',s).strip()
def join_wrap(s): return s
SUBMAP={'에센셜오일':'에센셜 오일','뉴트리라이트제품맵':'종합영양','ＸＳ':'XS','엔바이뉴트리라이트':'n by 뉴트리라이트','기능성':'기능성 건강','비타민·무기질':'비타민·미네랄'}
def hl_sub(n):
    if '이스프링' in n: return '정수기'
    if '리플렉서' in n: return '건강기기'
    if 'KF94' in n or '필터' in n: return '마스크·필터'
    return '공기청정기'
def fixsub(o):
    if o['cat']=='home-living': return hl_sub(clean(o['name']))
    s=SUBMAP.get(o['sub'],o['sub'])
    if o['cat']=='food' and 70<=o['page']<=79: return '바디키'
    if o['page']==165: o['cat']='beauty'; return '에센셜 오일'
    if o['cat']=='home-living' and not s: return '마스크·필터' if ('필터' in o['name'] or 'KF94' in o['name']) else '공기청정기'
    return s
seen={};prods=[]
for o in raw:
    o['opts']=[dict(x,label=clean(x['label']),size=clean(x['size'])) for x in o['opts']]
    if o['opts'][0]['price']<5000 or '분석권' in o['name']: continue
    if len(o['name'])<5 and o['name'].isascii(): continue
    code=o['opts'][0]['code']
    if code in seen:
        if len(o['name'])>len(seen[code]['name']): seen[code]['name']=o['name']
        continue
    secs=[]
    for s in o['secs']:
        items=[]
        for it in s['items']:
            it=clean(it)
            it=re.sub(r'(?<=[가-힣]) (?=[가-힣])','\u0001',it)  # protect
            it=it.replace('\u0001',' ')
            if it: items.append(it)
        t=clean(s['title'])
        if t.startswith('제조업소명') or t.startswith('※'): continue
        if re.fullmatch(r'[A-Z .&]+',t):
            if items and secs: secs[-1]['items']+=items
            elif items: secs.append({'title':'','items':items})
            continue
        if t.startswith('사이즈') and any(x['title'].startswith('사이즈') for x in secs): continue
        if items or t: secs.append({'title':t,'items':items})
    p=dict(id=code,name=clean(o['name']),sub=fixsub(o),desc=clean(o['desc']),code=code,sku=o['opts'][0]['sku'],size=o['opts'][0]['size'],price=o['opts'][0]['price'],image='',sections=secs,page=o['page'],cat=o['cat'])
    if len(o['opts'])>1: p['options']=[{k:x[k] for k in ('code','sku','label','size','price')} for x in o['opts']]
    p['_img']=o['img']
    seen[code]=p;prods.append(p)
json.dump({p['cat']+'/'+p['id']:[p['page'],p['_img'],p['name']] for p in prods},open('imgsrc.json','w'),ensure_ascii=False)
d=f.open('cat.pdf')
cfg=json.load(open(R+'/src/config.json'))
for c in cfg['categories']:
    ps=[p for p in prods if p['cat']==c['id']]
    os.makedirs(f"{R}/src/img/{c['id']}",exist_ok=True)
    for p in ps:
        if p['_img']:
            rc=f.Rect(p['_img'])+(-3,-3,3,3)
            pix=d[p['page']-1].get_pixmap(clip=rc,matrix=f.Matrix(3,3))
            fn=f"{R}/src/img/{c['id']}/{p['id']}.jpg";pix.save(fn)
            im=Image.open(fn).convert('RGB');im.thumbnail((720,720));im.save(fn,quality=80,optimize=True)
            p['image']=f"img/{p['id']}.jpg"
    subs=[]
    for p in ps:
        if p['sub'] not in subs: subs.append(p['sub'])
    out=[{k:v for k,v in p.items() if not k.startswith('_') and k not in('cat','page')} for p in ps]
    json.dump({'subs':subs,'products':out},open(f"{R}/src/data/{c['id']}.json",'w'),ensure_ascii=False,indent=1)
    print(c['id'],len(ps),subs,'noimg',sum(1 for p in ps if not p['image']))
