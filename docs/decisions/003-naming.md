# ADR 003 · 프로젝트 이름과 파일 구조

산들의 저장소, npm 패키지, 브라우저 데이터베이스는 `sandeul`을 사용한다.
사용자가 보는 한국어 이름은 산들, 영문 이름은 Sandeul이다.

## 선택 기준

- 모든 파일을 하이픈으로 통일하면 찾기 쉽지만 TypeScript의 파일명 관례와 달라진다.
- 언어별 표기법을 적용하면 확장자에 따라 구분자가 달라지지만 각 도구의 관례를 유지할 수 있다.

두 번째 방식을 적용했다. 아래 디렉터리 구분은 산들의 실행 환경에 맞춘 결정이다.

- [TypeScript](https://google.github.io/styleguide/tsguide.html) 파일은 소문자와 밑줄을 쓴다. React 컴포넌트의 이름은 대문자로 시작한다.
- [JavaScript](https://google.github.io/styleguide/jsguide.html) 파일은 소문자와 하이픈을 쓰고 ES 모듈로 실행한다.
- [문서와 폴더](https://developers.google.com/style/filenames)는 소문자와 하이픈을 쓴다. README.md 및 도구에서 인식하는 설정 파일은 기존 규칙을 따른다.

## 영향

GitHub Pages 주소는 저장소 이름을 따른다. 새 브라우저 저장소는 기존 데이터를 가져오거나 삭제하지 않는다.
Node.js는 버전 번호를 기준으로 기존 마이그레이션을 인식한다. 초기 데이터 변경은 새 DB에만 적용된다.
테스트는 Git에 기록된 경로로 문서 링크와 파일명 대소문자를 확인한다.
