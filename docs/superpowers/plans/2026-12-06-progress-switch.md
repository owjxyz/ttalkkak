# 진행 표시줄 스위치 개선 계획

## 조사

프로젝트의 테마 편집기는 `aria-pressed`로 그림자 상태를 표현하고, 활성 상태에 테마의 글자색과 배경색을 사용한다. 진행 표시줄 설정은 **진행 표시줄**이라는 고정 라벨과 `aria-checked`를 사용하는 이진 스위치로 유지한다. 클릭한 즉시 적용하고, 스위치의 손잡이 위치와 상태 텍스트를 함께 바꾼다. [IBM Carbon 토글](https://www.carbondesignsystem.com/building-blocks/core/components/toggle/guidelines) · [W3C 스위치 버튼 예제](https://www.w3.org/WAI/ARIA/apg/patterns/switch/examples/switch-button/)

## 구현

1. `tests/focus.html`에 설정창과 스위치 포커스를 유지한 채 진행 표시줄을 껐다 켜는 검사를 추가한다. 연습 재개 시 입력값과 선택 범위가 복원되는지, 재로딩 후 표시 여부가 유지되는지도 확인한다.
2. `App.jsx`에서 표시 상태 저장과 설정창 닫기를 분리한다. 저장이 성공하면 바로 반영하고, 실패하면 기존 상태를 유지한 채 오류를 표시한다. 이후 다시 저장에 성공하면 오류를 지운다.
3. `ProgressSwitch.jsx`에 라벨과 시각 표시를 묶는다. 일반 테마에서는 둥근 트랙과 손잡이를, 픽셀 모드에서는 각진 형태를 쓴다. 메뉴의 글자색과 배경색을 재사용하고, 클릭 영역과 포커스 표시에는 기존 메뉴 버튼 규칙을 적용한다.
4. 단위 테스트, 린트, 빌드와 브라우저 회귀 검사를 실행한다. 실제 Chrome에서 Space 및 Enter로 전환하고, `Esc`와 연습 계속하기로 복귀하는 흐름과 테마별 모양을 확인한다.
