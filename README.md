# 암웨이 제품 안내 (허브 + 카테고리 6개)

폴더 하나가 Vercel 프로젝트 하나입니다. `main` 브랜치에 푸시하면 7개 사이트가 자동으로 다시 배포됩니다.

| 폴더 | 주소 |
|---|---|
| `hub` | https://amway-catalog-hub.vercel.app |
| `nutrition` | https://amway-catalog-nutrition.vercel.app |
| `beauty` | https://amway-catalog-beauty.vercel.app |
| `personal-care` | https://amway-catalog-personal-care.vercel.app |
| `home-care` | https://amway-catalog-home-care.vercel.app |
| `home-living` | https://amway-catalog-home-living.vercel.app |
| `food` | https://amway-catalog-food.vercel.app |

제품 상세 주소는 `카테고리 주소/p/제품코드/` 입니다. (예: `/p/2696/`)

## 고치는 방법
위 7개 폴더는 `src/`에서 만들어지는 결과물이라 직접 고치지 않습니다.

1. `src/` 안의 파일을 고칩니다.
   - 제품 정보: `src/data/<카테고리>.json`
   - 버튼 링크·사이트 주소·네이버 소유 확인 코드: `src/config.json`
   - 디자인: `src/style.css`, 화면 구성: `src/build.js`
2. 제품을 추가·수정했다면 `node src/og/gen.js` 로 공유 미리보기 사진을 다시 만듭니다. (Playwright 필요)
3. `node src/build.js` 로 7개 폴더를 다시 만듭니다. 상세 페이지, sitemap.xml, robots.txt도 함께 만들어집니다.
4. 커밋하고 푸시하면 Vercel이 자동으로 배포합니다.

제품 정보와 사진은 암웨이 카탈로그 2026 가을호(VOL.75)에서 가져왔고, 가격은 소비자가 기준입니다.

## 새 카탈로그로 교체하기
1. 새 카탈로그 PDF를 준비합니다.
2. `bash src/catalog/run.sh 새카탈로그.pdf` 를 실행합니다. (Python `pymupdf`, `Pillow`, Node `playwright` 필요)
3. 끝에 출력되는 **새 제품 / 빠진 제품 / 가격 변경** 목록을 확인합니다.
4. 카테고리 페이지 범위가 바뀌었으면 `src/catalog/ex.py`의 `cat_of()`를, 잘못 잡힌 제품은 `src/catalog/conv.py`의 수동 수정 목록을, 사진 보정은 `src/catalog/imgovr.json`을 고칩니다.
5. 제목·안내 문구의 '2026 가을호(VOL.75)'를 새 호수로 바꿉니다. (`src/build.js`)
6. 커밋·푸시하면 7개 사이트가 자동으로 배포됩니다.

주의: 한 줄 설명(`desc`)은 카탈로그에서 다시 뽑히므로, 교체 후 비어 있는 설명을 다시 채워야 합니다. 블로그 링크(`src/blog.json`)는 제품 코드 기준이라 코드가 같으면 그대로 유지됩니다.
