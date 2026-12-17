# SimReady

[← 프로젝트 홈](../../README.ko.md) · [English](../en/simready.md)

<p align="center">
  <img src="../../assets/project-marks/simready-overview.webp" width="400" alt="선반, 팔레트, 상자가 배치된 SimReady 개요의 물류창고 장면"><br>
  <sub><a href="https://docs.omniverse.nvidia.com/simready/latest/index.html">NVIDIA SimReady 공식 개요의 대표 물류창고 이미지</a></sub>
</p>

SimReady는 시뮬레이션 용도에 따라 OpenUSD 에셋이 갖춰야 할 조건을 정리한 규격입니다. 로봇 팔에는 정확한 관절체와 가동 범위, 조작 소품에는 충돌·질량 정보, 인식용 에셋에는 의미 라벨이 필요할 수 있습니다.

## 그림으로 잘 보이는 물체가 시뮬레이션에서도 잘 작동할까요?

### 렌더러·물리 엔진·카메라가 읽는 속성

| 속성 | 읽는 곳 | 작업대에서의 역할 |
| --- | --- | --- |
| 메시와 시각 재질 | 렌더러 | 상판의 모양과 색을 나타냅니다. |
| 충돌 형상 | 물리 엔진 | 떨어지는 물체가 상판 어디에 닿을지 정합니다. |
| 클래스 라벨 | 의미 분할 어노테이터 | 카메라 픽셀을 작업대 등 지정한 범주로 구분합니다. |

SimReady는 이런 속성을 용도에 맞춰 작성하고 검증하기 위한 콘텐츠 요구사항입니다. 에셋의 겉모습만으로는 렌더링한 모양과 물리 형상이 일치하는지 판단하기 어렵습니다. 간단한 접촉 실험으로 확인해 보세요.

### 화면이 같아도 결과가 달라지는 예

[SimReady 비교 장면의 기록](../../labs/physics/recorded.json)에서 두 탐침의 최종 중심 높이는 약 0.844m와 0.984m입니다. 높이 차이 0.14m를 눈으로만 추정하기보다, 시뮬레이터 좌표를 읽고 충돌 형상을 겹쳐 봅니다. 학습 데이터까지 만들려면 동일 물체의 클래스 라벨이 기대한 픽셀에 붙는지도 별도로 확인합니다. [충돌체 실습](labs/physics.md) · [NVIDIA SimReady 명세](https://docs.omniverse.nvidia.com/simready/latest/)

## 아키텍처

| 구성 요소 | 역할과 주고받는 데이터 |
|---|---|
| 작성한 USD 콘텐츠 | 원본 CAD가 기하 정보를 제공합니다. 에셋을 제작하며 계층, 단위, 재질과 물리 스키마나 의미 라벨 같은 도메인 정보를 추가합니다. |
| 프로파일과 피처 | 이름이 붙은 프로파일이 런타임 용도에 필요한 기능 집합을 지정합니다. 에셋 요구사항을 결정할 때 프로파일 버전을 고정합니다. |
| 검증과 런타임 | 검증기는 작성한 USD 속성을 선택 프로파일과 비교합니다. 런타임에서는 실제 장면에서 에셋이 예상대로 동작하는지 따로 시험합니다. |

아래 공식 자료를 참고해 그린 개념도입니다.

```mermaid
flowchart LR
    cad["원본 CAD 또는 OpenUSD 기하"]
    author["콜라이더·관절·재질 작성"]
    profile["대상 SimReady 프로파일 선택"]
    check["USD 검증과 동작 시험"]
    asset["장면 합성용 버전 에셋"]
    cad --> author
    profile --> author
    author --> check
    check --> asset
```

### 공식 그림과 예시

![NVIDIA의 명세 그림은 OpenUSD 코어·도메인 데이터와 SimReady 콘텐츠 요구사항의 관계를 보여 줍니다.](https://docs.omniverse.nvidia.com/simready/latest/_images/usd-multi-part-specification.png)

NVIDIA의 명세 그림은 OpenUSD 코어·도메인 데이터와 SimReady 콘텐츠 요구사항의 관계를 보여 줍니다. [그림 출처와 원문 설명](https://docs.omniverse.nvidia.com/simready/latest/simready-faq.html)

![NVIDIA YuMi 물리 오버레이는 충돌 형상과 관절 축을 보여 줍니다. 시각 메시와 별도로 이 속성들을 검증할 수 있습니다.](https://developer-blogs.nvidia.com/wp-content/uploads/2026/10/image1-6.webp)

NVIDIA YuMi 물리 오버레이는 충돌 형상과 관절 축을 보여 줍니다. 시각 메시와 별도로 이 속성들을 검증할 수 있습니다. [그림 출처와 원문 설명](https://developer.nvidia.com/blog/5-steps-to-create-simready-assets-for-robotics-with-frontier-ai-models)

## 워크플로 예시

1. NVIDIA YuMi 예제에서 CAD를 열고 관절 하나를 골라 회전축을 확인하세요. 렌더링용 재질과 충돌체를 붙이고, 질량·관성처럼 제조사 자료가 필요한 값은 출처를 남깁니다.
2. 로봇용 프로파일로 USD를 검사한 뒤 Isaac Sim에서 손가락을 움직입니다. 손가락이 같이 움직이는지, 물체를 들어 옮길 때 손가락과 물체가 어디에서 닿는지 확인하세요.
3. 검증한 에셋을 실제 작업 스테이지에 참조합니다. 에셋 리비전, 프로파일 버전, 시뮬레이터 버전을 기록해 같은 조건으로 다시 시험할 수 있게 합니다.

## 검증할 항목

- 로봇을 제어할 에셋이라면 충돌체, 길이 단위, 관절 속성이 있는지 로봇용 프로파일로 확인하세요.
- USD 검사에 통과한 뒤 최종 장면에서 관절을 움직여 보세요. 화면에서 기대한 방향으로 돌고 물체가 닿는 위치가 맞는지 확인합니다.

## 공개 범위와 라이선스

명세, 검증 도구, 개별 에셋의 조건은 서로 다릅니다. Foundation과 해당 에셋 카드를 확인합니다.

## 관련 가이드

[SimReady Foundation](simready-foundation.md) · [SimReady Central Library](simready-central-library.md) · [Isaac Sim](isaac-sim.md) · [OpenUSD](openusd.md)

## 공식 자료

- [공식 SimReady FAQ와 프로파일 모델](https://docs.omniverse.nvidia.com/simready/latest/simready-faq.html)
- [YuMi CAD의 시뮬레이션 변환 예제](https://developer.nvidia.com/blog/5-steps-to-create-simready-assets-for-robotics-with-frontier-ai-models)
- [SimReady Foundation 명세](https://github.com/NVIDIA/simready-foundation)
