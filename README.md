# 산들 · Sandeul

[![산들 바로가기](docs/assets/open.svg)](https://ariaworks.github.io/sandeul/)

**집에 있는 재료로 지금 만들 수 있는 칵테일을 찾는 웹 앱**

레시피마다 재료 목록을 대조해야 하는 수고를 줄이기 위해, 보유 재료와 레시피의 차이를 계산합니다. 바로 만들 수 있는 칵테일을 먼저 보여주고 다른 후보에는 빠진 재료를 표시합니다. 재료를 정하기 어렵다면 사진의 색감이나 여섯 가지 분위기로 탐색할 수 있습니다.

**React · TypeScript · Node.js · SQLite · Service Worker · WebAssembly**

| 도감 · 597종 | 추천 · 6가지 분위기 | 커뮤니티 · 레시피 공유 |
|:---:|:---:|:---:|
| ![도수와 분류 필터가 열린 도감](docs/assets/cocktails.png) | ![사진 또는 분위기를 고르는 화면](docs/assets/recommend.png) | ![레시피와 도감 등록 표시](docs/assets/community.png) |

## 시작하기

1. **추천 → 내 재료로**에서 재료를 고릅니다. 재료를 하나씩 더하면서 빠진 재료 목록과 바로 만들 수 있는 후보가 어떻게 바뀌는지 비교합니다.
2. **도감**에서 모히토를 검색합니다. 상세 화면에서 계량과 제조 순서를 확인하고 어울리는 안주 세 가지를 살펴봅니다.
3. **마이 → 로그인 → 빠른 로그인**에서 일반 회원을 선택합니다. 커뮤니티에 예시 레시피를 작성한 뒤 **도감 → 유저 레시피**에서 확인합니다.

> 가상 계정을 사용하세요. 실제 이메일, 비밀번호, 개인 사진이나 연락처를 입력하지 마세요. 공개 사이트의 관리자 역할도 누구나 체험할 수 있습니다.

## 구현에서 주목할 부분

| 문제 | 구현과 확인 방법 |
|---|---|
| 보유 재료가 일부만 일치해도 만들 수 있다고 오해하기 쉽다 | [추천 화면](src/pages/recommend.tsx)에서 누락 재료가 0개인 결과를 분리합니다. [API 테스트](tests/api-test.js)로 누락 개수에 따른 추천 순서를 확인합니다. |
| 정적 호스팅에서도 글 작성과 로그인을 지원해야 한다 | [서비스 워커](browser/service-worker.js)가 같은 경로의 API 요청을 받아 [공통 API](server/api.js)를 실행합니다. [SQLite 어댑터](browser/sqljs-driver.js)는 DB를 내보낸 뒤 기존 쿼리 객체를 다시 준비합니다. |
| 자동 답변 작업이 중복 처리되거나 실패할 수 있다 | [작업 처리기](server/services/jobs.js)에서 처리 권한에 만료 시간을 두고 재시도 횟수를 제한합니다. 테스트는 중복 실행과 연속 실패를 재현합니다. |
| 사진 기반 추천의 판단 기준을 설명하기 어렵다 | [추천 규칙](server/ai.js)은 사진의 색상 특성에 가까운 분위기를 고릅니다. 분위기와 재료의 연결은 [초기 SQL](db/seeds/community.sql)에 정의했습니다. 화면의 AI 추천은 규칙 기반입니다. |

## 프로젝트 구조

| 경로 | 역할 |
|---|---|
| `src/` | React 화면과 공통 UI, 라우팅 |
| `server/` | API, 백그라운드 작업, Node.js 실행 환경 |
| `browser/` | 서비스 워커와 브라우저용 SQLite 어댑터 |
| `db/` | 스키마, 초기 데이터(`seeds/`), 마이그레이션(`migrations/`) |
| `tests/` | API, 브라우저, 경로, 배포 파일 검증 |
| `scripts/` | GitHub Pages 빌드 후처리 |
| `docs/` | 화면 이미지(`assets/`)와 [설계 기록](docs/decisions/003-naming.md) |

## 실행 구조

~~~mermaid
flowchart LR
  UI["React · TypeScript"] -->|로컬| HTTP["Node HTTP"]
  UI -->|Pages| SW["Service Worker"]
  HTTP --> API["공통 API"]
  SW --> API
  API -->|Node| DB["SQLite 파일"]
  API -->|브라우저| WASM["sql.js · WebAssembly"]
  WASM --> IDB["IndexedDB"]
~~~

Pages에서는 브라우저마다 데이터가 분리됩니다. 같은 브라우저 프로필의 동일 출처에서는 저장 공간을 공유할 수 있습니다. 브라우저가 워커를 중지하면 예약 작업도 멈출 수 있습니다. 로컬 서버는 한 DB를 사용하므로 공유 환경에서의 동작을 확인할 때 적합합니다.

## 개발 환경 설정

Git과 Node.js 22.13 이상이 필요합니다. 저장소 루트에서 실행합니다.

~~~sh
npm ci
npm run dev
~~~

[로컬 앱 열기](http://127.0.0.1:3200) · 첫 실행에서 초기 SQL과 마이그레이션을 적용합니다.

| 명령 | 확인할 내용 |
|---|---|
| npm test | API, 권한 거부, 작업 재시도, 브라우저 요청 처리, 공개 파일 제외 규칙 등 23개 검사 |
| npm run build | TypeScript 검사와 서버용 프런트엔드 빌드 |
| npm run build:pages | 정적 앱과 서비스 워커 빌드, SQLite WebAssembly 파일 검증 1개 |
| npm run preview:pages | [정적 사이트 미리보기](http://127.0.0.1:4173) |

## 배포 중 발견한 문제

**빌드는 성공했지만 도감이 열리지 않았습니다.** Chrome에서 WebAssembly 요청의 응답을 확인하니 HTML 문서가 반환됐습니다. 브라우저 번들은 sql-wasm-browser.wasm을 요청했고 배포 스크립트는 sql-wasm.wasm을 복사했습니다.

[빌드 스크립트](scripts/finish-pages.js)가 브라우저용 파일을 같은 이름으로 복사하도록 수정했습니다. [회귀 테스트](tests/pages-test.js)는 실제 워커 번들에서 요청 파일명을 찾고 파일의 존재와 WebAssembly 형식을 검사합니다. 수정 후 정적 미리보기에서 도감 597종과 분위기 6개가 표시됐습니다.

## GitHub Pages에 게시

1. 저장소의 main 브랜치에 소스를 올립니다. 푸시와 PR에서는 [검증 작업](.github/workflows/pages.yml)이 실행됩니다.
2. 저장소의 **Settings → Pages → Source**에서 **GitHub Actions**를 선택합니다.
3. **Actions → Sandeul → Run workflow**에서 main을 선택합니다. 검증에 성공하면 dist-pages만 게시합니다.

로컬 데이터, 환경 설정, 서명 키와 빌드 결과는 Git 추적에서 제외합니다. [공개 범위와 설계 결정](docs/decisions/001-public-release.md)을 참고하세요. 로그인과 메일함은 가상 계정용입니다. Node 서버를 인터넷에 공개하거나 실제 회원 정보를 받는 용도로 사용하지 마세요.

## 데이터와 한계

- [TheCocktailDB](https://www.thecocktaildb.com/)의 칵테일 597종과 재료 330종, [TheMealDB](https://www.themealdb.com/)의 안주 48종을 정리한 SQL을 사용합니다.
- 상세 이미지와 영상은 외부 서비스에 연결됩니다. 네트워크 상태에 따라 표시되지 않을 수 있습니다. 자료와 이미지의 권리는 각 제공처에 있으며 재배포 전 이용 조건을 확인하세요.
- 일부 도수는 재료와 계량에 따른 추정값입니다. 얼음이 녹으면서 생기는 희석은 반영하지 않습니다.
