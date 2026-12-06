# OpenUSD

[← 프로젝트 홈](../../README.ko.md) · [English](../en/openusd.md)

<p align="center">
  <img src="../../assets/project-marks/openusd.svg" width="106" alt="OpenUSD 로고"><br>
  <sub><a href="https://openusd.org/release/index.html">OpenUSD 공식 문서 로고</a></sub>
</p>

OpenUSD는 3D 장면을 여러 레이어에 나눠 작성하고 합성하는 시스템입니다. 합성된 장면은 스테이지에서 프림 단위로 탐색합니다. 프림의 속성과 설정은 파일이나 메모리에 독립된 레이어로 둘 수 있습니다.

## 여러 파일이 어떻게 하나의 USD 장면이 될까요?

### 에셋을 참조하고 장면에서 속성을 덧붙이기

**레이어**는 작성한 속성들을 담고, **스테이지**는 레이어와 참조를 해석해 시뮬레이터가 볼 장면을 구성합니다. 예를 들어 `workbench.usdc`에는 공유할 작업대 형상을 두고, 실험별 `workbench_scene.usd`에서는 그 에셋을 참조해 배치와 카메라를 정할 수 있습니다.

```text
workbench.usdc  ─┐
장면의 배치와 카메라 ─┴→ 구성된 Stage → Isaac Sim
```

### 경로와 단위 확인하기

`/World/Workbench/Tabletop`은 파일명이 아니라 합성된 장면 안의 프림 경로입니다. 다른 레이어가 같은 속성을 정하면 합성 규칙이 어느 값이 적용될지 결정합니다. 예를 들어 `metersPerUnit = 1`인 장면에서 상판 폭 `1.2`는 1.2m입니다. 에셋을 다른 스테이지에 참조할 때는 단위나 위쪽 축이 같은지, 프림 경로가 예상대로 열리는지 직접 확인하세요. [작업대 변환 실습](workflows/workbench-cad-to-isaac-sim.md) · [OpenUSD 레이어 참조 실습](https://openusd.org/release/tut_referencing_layers.html)

## 아키텍처

| 구성 요소 | 역할과 주고받는 데이터 |
|---|---|
| 레이어, 명세와 편집 대상 | 레이어는 프림과 프로퍼티의 작성 명세를 저장합니다. 스테이지의 편집 대상으로 값을 저장할 레이어를 정하므로 원본 에셋을 수정하지 않고 작업 레이어에서 값을 덮어쓸 수 있습니다. |
| 합성 아크 | 서브레이어는 여러 레이어의 설정을 쌓습니다. 참조로 내용을 특정 경로에 포함하고 페이로드는 필요할 때 로드할 콘텐츠를 표현합니다. 배리언트 세트는 장비 구성처럼 이름을 붙인 대안을 노출합니다. |
| 스테이지, 프림과 스키마 | 합성 스테이지가 여러 레이어의 설정을 해석해 프림과 프로퍼티를 제공합니다. 적용 스키마는 물리 속성과 같은 도메인별 정보를 추가하고 호환 런타임이 이를 해석합니다. |

아래 공식 자료를 바탕으로 이 가이드에서 재구성한 그림입니다.

```mermaid
flowchart LR
    assets["참조할 로봇과 장비 에셋"]
    layer["배치·작업 오버라이드 레이어"]
    comp["USD 합성과 값 해석"]
    stage["스테이지·프림 경로·스키마"]
    app["렌더러 또는 시뮬레이션 런타임"]
    assets --> comp
    layer --> comp
    comp --> stage
    stage --> app
```

### 공식 그림과 예시

![독립 레이어가 기하와 속성을 합성 장면에 제공하는 과정.](https://docs.nvidia.com/learn-openusd/latest/_images/Layers.png)

독립 레이어가 기하와 속성을 합성 장면에 제공하는 과정. [그림 출처와 원문 설명](https://docs.nvidia.com/learn-openusd/latest/composition-basics/layers.html)

![상위 레이어가 여러 서브레이어를 포함하는 예시. 순서는 같은 속성을 여러 곳에서 작성했을 때 어떤 값이 선택되는지에 영향을 줍니다.](https://docs.nvidia.com/learn-openusd/latest/_images/Sublayers.png)

상위 레이어가 여러 서브레이어를 포함하는 예시. 순서는 같은 속성을 여러 곳에서 작성했을 때 어떤 값이 선택되는지에 영향을 줍니다. [그림 출처와 원문 설명](https://docs.nvidia.com/learn-openusd/latest/composition-basics/layers.html)

## 워크플로 예시

1. 재사용할 로봇을 `/World/Robot`에 참조로 넣습니다. 장비 배치는 레이아웃 레이어에, 이번 시험에서 쓸 카메라 자세와 목표는 별도의 편집 레이어에 둡니다.
2. Isaac Sim이나 `pxr.Usd`에서 합성한 프림을 열어 보세요. 편집 레이어에서 카메라 높이를 바꾸고 최종 값이 따라 바뀌는지 확인합니다. 어느 레이어가 그 값을 정했는지도 확인하세요.
3. 필요한 환경만 불러와야 하면 페이로드를 사용합니다. 텍스처와 참조 파일을 함께 패키징한 뒤 다른 컴퓨터에서도 장면을 열어 보세요.

## 검증할 항목

- 장면을 열었는데 로봇이 너무 크거나 서 있는 방향이 틀리면 `metersPerUnit`과 위쪽 축부터 확인하세요. 프림이나 재질이 빠졌다면 참조 경로와 합성 결과를 봅니다.
- USD에 작성한 물리·센서 스키마를 대상 실행 환경이 읽을 수 있는지 확인하세요.

## 공개 범위와 라이선스

Pixar의 OpenUSD 구현에는 Apache-2.0의 상표 조항을 수정한 TOST 1.0이 적용됩니다. 에셋과 명세에는 별도 조건이 적용됩니다. [OpenUSD 라이선스 원문](https://github.com/PixarAnimationStudios/OpenUSD/blob/39c5ce8fa2255956c18c6ea34c33733980708acd/LICENSE.txt)

## 관련 가이드

[SimReady](simready.md) · [Omniverse](omniverse.md) · [Isaac Sim](isaac-sim.md)

## 공식 자료

- [Pixar OpenUSD 소개](https://openusd.org/release/intro.html)
- [레이어 작성과 순서](https://docs.nvidia.com/learn-openusd/latest/composition-basics/layers.html)
- [합성 아크](https://docs.nvidia.com/learn-openusd/latest/creating-composition-arcs/index.html)
- [OpenUSD 소스](https://github.com/PixarAnimationStudios/OpenUSD)
