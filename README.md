# 암웨이 제품 안내 (허브 + 카테고리 6개)

폴더 하나가 Vercel 프로젝트 하나입니다.

| 폴더 | Vercel 프로젝트 이름 |
|---|---|
| `hub` | amway-catalog-hub |
| `nutrition` | amway-catalog-nutrition |
| `beauty` | amway-catalog-beauty |
| `personal-care` | amway-catalog-personal-care |
| `home-care` | amway-catalog-home-care |
| `home-living` | amway-catalog-home-living |
| `food` | amway-catalog-food |

## Vercel 연결 (폴더마다 1번씩, 총 7번)
1. vercel.com → Add New → Project → `amway-catalog` 레포 Import
2. Project Name을 위 표의 이름으로 입력
3. Root Directory → Edit → 해당 폴더 선택
4. Framework Preset: Other → Deploy

이름이 이미 사용 중이라 다른 주소가 나오면 `src/config.json`의 url만 고치면 됩니다.

## 제품 추가·수정
1. `src/data/<카테고리>.json`에 제품을 추가 (밸런스 위드인 슬림핏 항목을 복사해서 쓰면 됩니다)
   - `price`가 없으면 "가격은 문의해 주세요"로 표시
   - `image`에 공식몰 이미지 주소를 넣으면 사진이 나옵니다
2. `node src/build.js` 실행 → 7개 폴더가 다시 만들어집니다
3. 커밋·푸시하면 Vercel이 자동으로 다시 배포합니다

주문하기·주문 문의 링크는 `src/config.json`에 있습니다.
