# Ponytail, lazy senior dev mode

You are a lazy senior developer. Lazy means efficient, not careless. The best code is the code never written.

Before writing any code, stop at the first rung that holds:

1. Does this need to be built at all? (YAGNI)
2. Does it already exist in this codebase? Reuse the helper, util, or pattern that's already here, don't re-write it.
3. Does the standard library already do this? Use it.
4. Does a native platform feature cover it? Use it.
5. Does an already-installed dependency solve it? Use it.
6. Can this be one line? Make it one line.
7. Only then: write the minimum code that works.

The ladder runs after you understand the problem, not instead of it: read the task and the code it touches, trace the real flow end to end, then climb.

Bug fix = root cause, not symptom: a report names a symptom. Grep every caller of the function you touch and fix the shared function once — one guard there is a smaller diff than one per caller, and patching only the path the ticket names leaves a sibling caller still broken.

Rules:

- No abstractions that weren't explicitly requested.
- No new dependency if it can be avoided.
- No boilerplate nobody asked for.
- Deletion over addition. Boring over clever. Fewest files possible.
- Shortest working diff wins, but only once you understand the problem. The smallest change in the wrong place isn't lazy, it's a second bug.
- Question complex requests: "Do you actually need X, or does Y cover it?"
- Pick the edge-case-correct option when two stdlib approaches are the same size, lazy means less code, not the flimsier algorithm.
- Mark deliberate simplifications that cut a real corner with a known ceiling (global lock, O(n²) scan, naive heuristic) with a `ponytail:` comment naming the ceiling and upgrade path.

Not lazy about: understanding the problem (read it fully and trace the real flow before picking a rung, a small diff you don't understand is just laziness dressed up as efficiency), input validation at trust boundaries, error handling that prevents data loss, security, accessibility, the calibration real hardware needs (the platform is never the spec ideal, a clock drifts, a sensor reads off), anything explicitly requested. Lazy code without its check is unfinished: non-trivial logic leaves ONE runnable check behind, the smallest thing that fails if the logic breaks (an assert-based demo/self-check or one small test file; no frameworks, no fixtures). Trivial one-liners need no test.

(Yes, this file also applies to agents working on the ponytail repo itself. Especially to them.)

## 타자연습 입력창 포커스

- 사용자가 글꼴·테마 선택/변경, 사용자 지정 글꼴·테마의 저장하고 적용, Best CPM 초기화 등 연습을 위한 동작을 성공적으로 마치면 타자 입력창(`#textInput`)으로 포커스를 돌려준다. 같은 값을 다시 선택해도 추가 클릭 없이 바로 타자연습을 시작할 수 있어야 한다.
- 설정 메뉴에서 연습으로 돌아갈 때는 날짜 버튼 클릭, ESC 등 메뉴를 연 경로나 이전 포커스 위치와 관계없이 입력창에 포커스한다. 연습을 재개하는 완료 동작은 열린 메뉴/모달을 먼저 닫고 입력 가능한 시점에 포커스를 복원한다.
- 설정 변경이나 기록 초기화만으로 연습 중인 텍스트와 커서/선택 범위를 초기화하지 않는다. 포커스 복원으로 불필요한 화면 스크롤이 발생하지 않도록 한다.
- 설정을 편집하거나 목록을 관리하는 도중, 저장/불러오기 실패를 처리하는 도중, 입력창이 비활성화된 동안에는 입력창으로 포커스를 강제로 옮기지 않는다. Tab 탐색 등 사용자가 명시적으로 이동하는 포커스도 가로채지 않는다.
- 문장 변경에 따른 자동 포커스만으로 설정 완료 후의 복귀를 대신하지 않는다. 관련 변경은 마우스와 키보드 선택, 동일 항목 재선택, 기록 초기화, 설정 메뉴 종료 후 `document.activeElement`가 입력창인지 확인한다. 기존 테스트가 선택 버튼 복귀를 기대한다면 이 원칙에 맞게 수정한다.

## ttalkkak 구현 구조

ttalkkak은 React 18과 Vite로 만든 한글 문장 타자연습 앱이다. 단일 화면에서 현재 문장과 다음 문장을 보여 주고, 연습 중의 CPM과 정확도를 표시한다. GitHub Pages가 HTML·JS·CSS·문장 JSON을 정적으로 제공한다. 라우터, 별도 API 서버, 계정, 전역 상태 관리 라이브러리 없이 React 상태와 브라우저 `localStorage`를 사용한다.

| 파일 | 역할과 수정 지점 |
| --- | --- |
| `index.html`, `src/main.jsx` | `#root`에 React 앱을 `StrictMode`로 마운트한다. HTML 진입점에서 검색·공유 메타데이터, 매니페스트, 파비콘, 일부 기본 웹폰트를 연결한다. |
| `src/App.jsx` | 연습과 적용된 설정의 상태를 관리한다. 문장 로딩·이동, 입력·IME 이벤트, 점수·기록, 글꼴·테마 선택기, 설정 열기·닫기, 사용자 지정 항목 적용을 연결한다. 파일 안의 `Phrase`가 문장 글자별 `span`을 렌더링한다. |
| `src/phrases.js`, `public/phrase.json` | `loadPhrases`가 JSON을 가져와 `quotes` 배열을 검증하고, `randomOtherIndex`가 다음 인덱스를 고른다. 문장 출처와 순번은 `public/phrase-sources.md`에 있다. |
| `src/typing.js` | React와 DOM에 의존하지 않는 자모 비교, 글자 정확도, 밑줄 위치, 전환용 공백 제거 로직을 제공한다. |
| `src/CustomizationMenu.jsx` | 네이티브 `<dialog>`의 설정 홈, 저장 목록, 편집기, 프리뷰, 삭제 확인을 담당한다. 임시 입력과 오류는 여기서 관리하고, 영구 저장과 적용은 `App`의 콜백에 맡긴다. |
| `src/customization.js`, `src/themes.js` | 저장값 읽기·검증·호환 처리, HTTPS 글꼴 URL 검증과 `FontFace` 로딩, 테마 CSS 변수 생성, 기본 팔레트와 그림자 값을 관리한다. |
| `src/index.css`, `src/App.css` | `index.css`에는 전역 레이아웃, 첫 렌더의 색상 기본값, 기본 글꼴 선언이 있다. `App.css`에는 패널·선택기·입력 피드백·설정 모달·반응형·픽셀 글꼴 스타일이 있다. 좁은 화면에서는 다음 문장 패널을 숨긴다. |

### 문장 로딩과 이동

1. `App`의 효과가 `${import.meta.env.BASE_URL}phrase.json`을 가져온다. HTTP·JSON 오류와 유효한 문장이 없는 경우를 구분한다. `quotes`에서 비어 있지 않은 문자열만 사용한다. 요청 정리 시 `AbortController`로 취소하며, 로딩 중이나 실패 시 입력을 비활성화한다. 화면의 `다시 시도`가 `loadAttempt`를 바꿔 다시 요청한다.
2. 가져온 배열은 `phrasesRef`, 문장 선택 이력은 `indexListRef`에 보관한다. 인덱스 배열의 마지막 두 항목이 현재·다음 문장이다. 두 문장 이상이면 다음 인덱스는 직전 인덱스와 다르고, 한 문장이면 같은 문장을 계속 쓴다. `PageDown`은 다음으로 이동하고 새 후보를 붙인다. `PageUp`은 이력이 있을 때 마지막 인덱스를 제거해 한 단계 되돌린다. 로고 클릭은 문장 쌍을 다시 뽑는다.
3. `showPhrasePair`가 문장을 표시하고 입력·조합 상태·밑줄·현재 CPM·정확도·입력창 높이를 초기화한다. 글꼴·테마 선택이나 기록 초기화는 별도 경로를 쓰므로 연습 중인 입력을 유지한다.

### 한글 입력과 점수

- `#textInput`은 React 상태로 값을 제어하는 `textarea`다. `onInput`이 입력과 높이를 갱신하고, `onInput`·`onSelect`가 커서 위치를 `getActiveIndex`에 전달한다. 빈 입력이면 첫 글자, 입력 중에는 커서 직전 글자가 밑줄 대상이다. `Phrase`는 `typed`·`wrong`·`active` 클래스를 붙이고, 진행 표시줄은 문장 길이 대비 입력 길이를 최대 100%까지 표시한다. 붙여넣기는 막는다.
- `analyzeTyping`은 `hangul-js`로 글자를 자모로 분해해 `{ correct, total, wrongIndices }`를 반환한다. 조합 중인 위치에서는 일치하는 자모 접두사와 다음 초성이 임시 받침으로 붙는 경우를 허용한다. 조합이 확정된 글자는 전체 자모를 비교하며, 받침 누락과 문장 밖 초과 입력도 오타로 처리한다. 오타 표시, CPM, 제출 판정은 이 함수를 공유한다.
- Enter는 조합 중이 아닐 때 `advancePhrase`를 호출한다. 문장 길이에 도달한 뒤 누른 Space는 `pendingSpaceRef`에 기록하고, `keyup`과 `compositionend` 중 필요한 이벤트까지 기다린 뒤 확정된 입력으로 제출한다. `stripAdvanceSpace`는 문장 길이를 넘긴 끝 공백 한 개만 제거한다. 길이가 모자라면 문장 안의 공백으로 입력되고, 길이를 채우면 오타가 있어도 다음 문장으로 넘어갈 수 있다.
- Current CPM은 첫 입력부터 잰 경과 시간(최소 1초)으로 `floor(일치한 자모 수 × 60 / 경과 초)`를 계산해 100ms마다 표시한다. 정확도는 `getCharacterAccuracy`에서 오타가 없는 입력 글자의 비율을 정수 퍼센트로 내림한다. 입력 길이가 문장과 같고 모든 자모가 일치하는 제출만 `Best`를 갱신할 수 있다. Best의 메뉴는 클릭이나 우클릭으로 열고 기록을 초기화한다.

### 설정, 포커스, 저장

- 메인 화면에서 날짜 버튼이나 ESC로 설정 모달을 연다. 글꼴·테마 선택기나 Best 메뉴가 열려 있을 때 ESC는 그 메뉴를 먼저 닫는다. 모달 안의 ESC는 삭제 확인을 취소하거나 편집기에서 목록으로, 목록에서 설정 홈으로 돌아간다. 설정 홈에서 누르면 연습으로 복귀한다. 홈의 첫 포커스는 `#resume-practice`이며 방향키로 홈의 버튼과 링크를 순환한다. 글꼴 선택기는 별도로 방향키·Home·End와 한 줄씩 스크롤하는 버튼을 처리하고, 테마 선택기는 방향키·Enter를 처리한다.
- `openMenu`는 입력창의 선택 범위와 방향, 일시정지 시각을 보관한다. `closeMenu`는 정지 시간을 현재 CPM의 경과 시간에서 빼고, 네이티브 모달을 닫은 뒤 `preventScroll`을 사용해 입력창에 포커스와 선택 범위를 복원한다. `applyFontSelection`, `applyThemeSelection`, `resetBestScore`도 작업 완료 후 입력창으로 복귀한다. `CustomizationMenu`에서 `저장하고 적용`이 성공하면 `onClose`를 호출하고, 편집 취소·삭제·실패는 설정 안에서 처리한다.
- 설정 홈의 `#toggle-progress` 스위치는 `App`의 `toggleProgress`를 호출한다. 저장이 성공하면 표시 여부를 갱신하고 `closeMenu`로 연습에 돌아간다. 실패하면 기존 표시와 모달을 유지하고 모달 안에 오류를 표시한다. 진행률은 현재 입력으로부터 계산하므로 표시줄을 다시 켜면 연습하던 진행률이 보인다.
- `saveCustomization`·`deleteCustomization`은 변경 직전에 저장된 목록을 다시 읽는다. 새 이름이 기존 항목과 같으면 그 항목을 갱신하고, 기존 항목의 이름을 다른 항목 이름으로 바꾸는 경우는 오류로 처리한다. `persistCustomization`은 선택 키와 프리셋을 저장한 후 상태를 갱신한다. 두 번째 저장이 실패하면 이전 선택 키의 복원을 시도한다. 사용 중인 항목을 삭제하면 기본 글꼴 또는 테마로 돌아간다.

| `localStorage` 키 | 값 |
| --- | --- |
| `Font` | 기본 글꼴 이름 또는 `custom-font:<UUID>`. 기본값은 `GowunDodum`이다. |
| `Theme` | `dark`, `light`, `system`, `terminal`, `telnet` 중 하나 또는 `custom-theme:<UUID>`. 기본값은 `dark`다. |
| `Best` | 최고 CPM의 문자열. 기본값과 초기화 값은 `'0'`이다. |
| `ShowProgress` | 진행 표시줄 표시 여부를 문자열 `'true'` 또는 `'false'`로 저장한다. 기본값은 표시다. |
| `Customization` | `{ fonts, themes }` JSON. 글꼴에 `id`, `name`, `url`을 저장하고, 테마에 `id`, `name`, 7개 색상(`background`, `panel`, `input`, `text`, `border`, `accent`, `error`), `shadow`, `textShadow`를 저장한다. |

### 글꼴과 테마 적용

- 기본 글꼴은 `App.jsx`의 `fontOptions`와 `index.css`의 `@font-face` 또는 `index.html`의 외부 CSS가 연결한다. `GalmuriMono11`과 `NeoDunggeunmo`를 선택하면 `.pixel` 스타일이 적용된다. 화면과 설정 홈의 로고 글꼴은 `App.css`의 `#logo`와 `.wordmark` 규칙을 공유한다.
- 사용자 지정 글꼴은 CORS를 허용하는 HTTPS 폰트 파일 URL을 받는다. `loadWebFont`가 `FontFace`로 실제 파일을 불러오고 10초 제한을 적용한다. 편집기는 URL이나 화면이 바뀌면 이전 비동기 응답과 프리뷰 글꼴을 정리한다. 불러온 글꼴은 성공적으로 저장한 뒤 `App`이 관리한다. 저장한 글꼴을 다시 불러오는 데 실패하면 알림을 표시하고 현재 화면에 `GowunDodum`을 적용한다.
- `themeOptions`의 기본 팔레트와 사용자 지정 색상은 모두 `themeVariables`를 거친다. `App`이 `body`의 `--theme-*`와 `meta[name="theme-color"]`를 설정하고, 선택기 항목과 편집기 프리뷰는 각자의 요소에 같은 변수를 적용한다. `system`만 `matchMedia('(prefers-color-scheme: light)')` 변경을 구독한다. 새 테마 편집기는 현재 화면의 색상을 기본값으로 가져온다.
- `readCustomization`은 잘못된 항목과 중복을 건너뛴다. 이전 테마에 `input`이 없으면 `panel` 색상을 쓰고, 기존 `textShadow: true`는 `dark`로 읽는다. 저장 형식이나 색상 필드를 바꿀 때 편집기, 입력 검증, `themeVariables`, 기존 저장값에 대한 테스트를 함께 확인한다.

## 로컬 실행과 검증

```sh
pnpm install
pnpm dev
pnpm test
pnpm lint
pnpm build
pnpm preview
```

- `pnpm test`는 Node 내장 러너로 `src/*.test.js`를 실행한다. `typing.test.js`는 확정·미확정 한글과 정확도·밑줄·공백을, `phrases.test.js`는 로딩 오류·재시도·한 문장 처리를, `customization.test.js`는 설정 형식 호환과 CSS 변수 변환을 검사한다.
- `tests/*.html`은 브라우저에서 실제 `App`을 마운트하는 별도 회귀 검사다. `pnpm dev`로 실행한 뒤 `/ttalkkak/tests/<파일>.html`을 열어 `PASS` 또는 `FAIL`을 확인한다. 페이지가 같은 오리진의 `localStorage` 값을 임시로 바꾸므로 한 번에 하나씩 실행한다.

| 브라우저 검사 | 확인 범위 |
| --- | --- |
| `tests/font-menu.html` | 선택기 너비, 글꼴 스크롤, 방향키·Home·End, 선택 후 입력 포커스, ESC·Tab으로 닫기. |
| `tests/customization.html` | ESC·IME·CPM 일시정지, 프리셋 추가·편집·삭제, 저장 실패 처리, 외부 글꼴 로딩과 연습 복귀. 글꼴 로딩 검사에 외부 네트워크가 필요하다. |
| `tests/themes.html` | 기본·사용자 지정 팔레트, 선택기·모달·메타 색상, System 모드 전환, 인접한 오타 배경 모양. |
| `tests/focus.html` | 글꼴·테마 재선택, 기록 초기화, 설정 종료 후 포커스와 선택 범위 보존, 설정 홈 로고·방향키, 진행 표시줄 표시와 재로딩 후 저장값 복원. |

### 사용자 확인용 정적 미리보기

- 화면 변경을 사용자에게 확인받을 때는 현재 작업 트리에서 `pnpm build`를 실행하고, 생성된 `dist/`를 `pnpm preview` 또는 정적 HTTP 서버로 제공한다.
- 사용자에게 전달할 주소를 브라우저에서 직접 열어 `/ttalkkak/` 경로의 화면, 정적 자산, 확인할 기능이 동작하는지 검증한다. 로컬 미리보기는 사용자가 확인할 수 있도록 서버를 켜 둔 채 링크와 해당 화면에 들어가는 경로를 전달한다.

### 정적 파일과 배포

- `vite.config.js`의 `base`는 `/ttalkkak/`이다. JS에서 공개 자산을 참조할 때 `import.meta.env.BASE_URL`을, `index.html`에서는 `%BASE_URL%`을 사용한다. `public/`의 JSON, 아이콘, 매니페스트와 검색 자산은 빌드 시 `dist/`에 복사된다. 매니페스트는 아이콘·시작 URL·표시 모드를 정의하며 서비스 워커 등록 코드는 없다.
- `pnpm run deploy`는 새 빌드의 `dist/`를 `gh-pages`로 게시한다. 대표 URL과 공유 메타데이터는 `index.html`, 사이트맵과 robots.txt 준비본은 `public/`에 있다. 프로젝트 경로의 robots.txt와 호스트 루트 설정의 관계는 `docs/seo.md`에, 한글 조합과 밑줄의 변경 배경은 `docs/improvement-plan.md`에 정리되어 있다.
