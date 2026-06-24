# 부산 맛집 찾기

친구들과 부산 여행할 때, **내 위치 기준**으로 맛집을 거리순으로 보고 검색할 수 있는 웹앱입니다.

## 기능

- 내 위치(GPS) 기준 거리순 정렬
- 식당 이름 / 주요 메뉴 검색
- 네이버 지도에 맛집 위치 표시
- 네이버 플레이스 링크 연동
- 로그인·DB 없음 — `src/data/restaurants.ts`에 맛집 하드코딩

## 시작하기

### 1. 패키지 설치

```bash
npm install
```

### 2. 네이버 API 키 발급

두 가지 키가 필요합니다.

| 용도 | 발급처 | 환경변수 |
|------|--------|----------|
| 지도 표시 + 주소→좌표 | [네이버 클라우드 Maps](https://www.ncloud.com/product/applicationService/maps) | `NAVER_MAP_CLIENT_ID`, `NAVER_MAP_CLIENT_SECRET`, `NEXT_PUBLIC_NAVER_MAP_CLIENT_ID` |
| 장소 검색 + 네이버 링크 | [네이버 개발자센터](https://developers.naver.com/apps/#/list) | `NAVER_SEARCH_CLIENT_ID`, `NAVER_SEARCH_CLIENT_SECRET` |

> 지도 Client ID는 `NEXT_PUBLIC_NAVER_MAP_CLIENT_ID`에도 동일하게 넣어 주세요.  
> 네이버 클라우드 콘솔에서 **Web Dynamic Map** 서비스를 활성화하고, 사용 도메인에 `http://localhost:3000`을 등록하세요.

### 3. 환경변수 설정

```bash
cp .env.example .env.local
# .env.local 파일에 키 입력
```

### 4. 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) 에서 확인합니다.

## 맛집 추가하기

`src/data/restaurants.ts` 파일에 객체를 추가하면 됩니다.

```ts
{
  id: "unique-id",
  category: "밀면",           // 음식 종류
  name: "남천가야밀면",        // 가게 이름
  address: "부산 수영구 ...",  // 주소
  menus: ["밀면", "만두"],     // 주요 메뉴
  // 선택: 네이버에서 본 별점을 직접 넣을 수 있어요
  rating: 4.5,
  reviewCount: 320,
  // 선택: 네이버 플레이스 ID (URL에서 확인)
  naverPlaceId: "1234567890",
}
```

## 별점 안내

네이버 공식 검색 API에는 **별점 필드가 제공되지 않습니다.**  
그래서 앱에서는 아래 방식을 사용합니다.

1. `rating`, `reviewCount`를 데이터에 직접 입력 → 카드에 별표 표시
2. 미입력 시 → "네이버에서 별점 확인" 링크 표시 (네이버 지도 앱/웹으로 이동)

## 기술 스택

- Next.js (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- 네이버 지도 API
- 네이버 검색 API (로컬)

## 배포

Vercel 등에 배포할 때 환경변수를 동일하게 설정하고, 네이버 콘솔에 배포 도메인도 등록해 주세요.
