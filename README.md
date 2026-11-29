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
