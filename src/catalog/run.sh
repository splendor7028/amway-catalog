#!/usr/bin/env bash
# 새 카탈로그 PDF로 제품 정보·사진을 다시 만듭니다.
# 사용법: bash src/catalog/run.sh /경로/새카탈로그.pdf
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"; export REPO
PDF="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
WORK="$(mktemp -d)"; cp "$REPO"/src/catalog/{ex.py,conv.py,newimg.py,imgovr.json} "$WORK"/
cp "$REPO"/src/data -r "$WORK/data_before"
cd "$WORK" && ln -s "$PDF" cat.pdf
python3 -W ignore ex.py                     # 1) PDF에서 제품명·코드·가격·설명 추출
rm -rf "$REPO/src/img"; python3 -W ignore conv.py   # 2) 카테고리별 data/*.json 생성
python3 -W ignore newimg.py "$REPO/src/img" # 3) 제품 사진만 추출(마크·글씨 제거)
cd "$REPO"
node src/og/gen.js                          # 4) 카톡 미리보기 사진
node src/build.js                           # 5) 7개 사이트 페이지 생성
python3 - "$WORK/data_before" <<'P'
import json,sys,glob,os
old={};new={}
for f in glob.glob(sys.argv[1]+'/*.json'):
    for p in json.load(open(f))['products']: old[p['code']]=(p['name'],p['price'])
for f in glob.glob('src/data/*.json'):
    for p in json.load(open(f))['products']: new[p['code']]=(p['name'],p['price'])
print('\n[새 제품]');[print(' ',c,*new[c]) for c in new if c not in old]
print('[빠진 제품]');[print(' ',c,*old[c]) for c in old if c not in new]
print('[가격 변경]');[print(' ',c,new[c][0],old[c][1],'→',new[c][1]) for c in new if c in old and old[c][1]!=new[c][1]]
P
echo "작업 폴더: $WORK  (확인 후 커밋·푸시하면 자동 배포)"
