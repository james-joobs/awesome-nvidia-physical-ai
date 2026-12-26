# NVIDIA PhysicsNeMo

[← 프로젝트 홈](../../README.ko.md) · [English](../en/physicsnemo.md)

PhysicsNeMo는 물리 시스템의 동작을 학습하는 모델을 만들고 평가하는 프레임워크입니다. CFD 예제에서는 기존 시뮬레이션 결과로 대리 모델을 학습한 뒤 새로운 형상에서 압력과 속도 등을 예측합니다.

## AI는 해석 결과에서 무엇을 배우나요?

### 문제와 답을 짝지어 보여 줍니다

먼저 솔버로 여러 설계를 계산합니다. 모델은 형상과 조건을 문제로, 압력·속도·온도 같은 분포를 답으로 받아 둘 사이의 관계를 배웁니다. 이렇게 솔버의 답을 흉내 내는 모델을 **대리 모델**이라고 합니다. 학습을 마치면 새 설계의 결과를 한 번에 예측합니다.

### 배운 범위 안에서 써야 합니다

모델은 솔버처럼 힘이나 열의 균형을 다시 맞춰 보지 않습니다. 학습 데이터에 없던 조건을 넣어도 그럴듯한 답을 내놓을 수 있습니다. [부품 온도 실습](labs/heat-operator.md)에서는 한 가지 소재 조합만 배운 모델이 다른 조합에서 100% 넘게 틀렸습니다.

## 아키텍처

| 구성 요소 | 역할과 주고받는 데이터 |
|---|---|
| 학습 데이터와 데이터 파이프 | DoMINO 외부 공력 예제는 기하, 표면 물리량, 체적 물리량을 입력으로 받습니다. 점을 전처리하고 표본을 뽑으며 유입 속도 등의 조건을 추가할 수 있습니다. |
| 기하 표현과 국소 질의 | DoMINO는 기하에서 다중 스케일 표현을 만들고 국소 이웃 및 질의 좌표를 사용해 표면점이나 체적점의 물리량을 예측합니다. |
| 학습, 체크포인트와 추론 | 시뮬레이션 물리량으로 모델을 학습합니다. 추론에서는 체크포인트와 정규화 정보를 대상 STL 및 경계 조건에 적용해 표면 또는 체적 예측을 얻습니다. |
| 분석과 솔버 비교 | 점별 물리량과 항력처럼 적분해 얻는 값은 서로 다른 평가 기준입니다. 예제에는 대형 점 집합의 병렬 처리 설정도 들어 있습니다. |

아래 공식 자료를 참고해 그린 개념도입니다.

```mermaid
flowchart LR
    cfd["CFD 기준 물리량과 STL"]
    data["점 샘플링과 정규화"]
    model["DoMINO 기하 인코딩과 물리량 예측부"]
    stl["새 기하와 유동 조건"]
    out["표면·체적 물리량 예측"]
    eval["오차 지도와 적분 항력"]
    cfd --> data
    data --> model
    stl --> model
    model --> out
    out --> eval
```

### 공식 그림과 예시

![공식 DoMINO 결과는 공력 예제의 예측 물리량을 시각화합니다. 종합 점수와 함께 국소 물리량을 살펴볼 수 있습니다.](https://archive.docs.nvidia.com/physicsnemo/26.03/_images/domino_result_rtwt.jpg)

공식 DoMINO 결과는 공력 예제의 예측 물리량을 시각화합니다. 종합 점수와 함께 국소 물리량을 살펴볼 수 있습니다. [그림 출처와 원문 설명](https://archive.docs.nvidia.com/physicsnemo/26.03/physicsnemo/examples/cfd/external_aerodynamics/domino/README.html)

![공식 예제의 항력 비교는 대리 모델 예측값과 CFD 결과를 짝지어 보여 줍니다.](https://archive.docs.nvidia.com/physicsnemo/26.03/_images/drag-r2.jpg)

공식 예제의 항력 비교는 대리 모델 예측값과 CFD 결과를 짝지어 보여 줍니다. [그림 출처와 원문 설명](https://archive.docs.nvidia.com/physicsnemo/26.03/physicsnemo/examples/cfd/external_aerodynamics/domino/README.html)

## neuraloperator와 어떻게 고르나요?

[neuraloperator](https://github.com/neuraloperator/neuraloperator)는 신경 연산자(neural operator)를 모아 둔 PyTorch 라이브러리입니다. 신경 연산자는 소재 배치나 열원 같은 분포를 통째로 읽고 온도나 압력 분포를 통째로 내놓는 모델입니다. 대표 모델인 FNO는 PhysicsNeMo에도 있습니다. neuraloperator는 NVIDIA 제품이 아니며 별도의 오픈소스 프로젝트입니다.

| 하려는 일 | 먼저 볼 도구와 이유 |
|---|---|
| 격자 데이터로 FNO를 처음 학습해 보기 | **neuraloperator**: 모델과 학습 코드에 집중한 작은 라이브러리입니다. TFNO, UNO, GINO 같은 변형도 들어 있습니다. |
| 차량처럼 복잡한 형상의 유동 예측하기 | **PhysicsNeMo**: STL과 점 데이터를 다루는 DoMINO 등 분야별 예제가 있습니다. |
| 큰 데이터를 여러 GPU로 학습하기 | **PhysicsNeMo**: 데이터 파이프와 분산 학습 기능을 함께 제공합니다. |

두 라이브러리의 FNO로 같은 문제를 풀어 봤습니다. [부품 온도 실습](labs/heat-operator.md)에서 오차와 계산 시간을 기존 해석과 비교해 보세요.

## 워크플로 예시

1. 차량 기하 기준으로 학습·시험 데이터를 나눕니다. CFD 샘플을 기하점과 표면·체적 타깃 배열로 가공합니다. 추론에서도 같은 단위, 기준 속도와 정규화를 씁니다.
2. DoMINO 예제를 학습하고 별도로 남긴 STL과 유입 속도로 체크포인트를 실행합니다. 차체 압력과 후류 단면 속도를 시각화합니다.
3. 대리 모델로 설계안을 비교하기 전에 기준 CFD 계산과 추정 항력·고오차 유동 영역을 대조합니다.

## 검증할 항목

- 항력이 비슷해도 국소 오차가 있을 수 있습니다. 표면 압력, 후류, 힘 추정값을 분리해 평가합니다.
- 학습에 포함한 기하 계열과 유동 조건 범위를 기록합니다. 메시 밀도나 입력 조건이 달라지면 정확도를 다시 확인합니다.

## 공개 범위와 라이선스

프레임워크 코드는 Apache-2.0입니다. 체크포인트와 데이터셋의 조건은 배포별로 확인합니다.

## 관련 가이드

[Warp](nvidia-warp.md) · [OSMO](osmo.md) · [부품 온도 실습: AI와 기존 해석 비교](labs/heat-operator.md)

## 공식 자료

- [PhysicsNeMo 저장소](https://github.com/NVIDIA/physicsnemo)
- [프레임워크 소개](https://docs.nvidia.com/physicsnemo/latest/overview.html)
- [DoMINO 학습·평가 예제](https://archive.docs.nvidia.com/physicsnemo/26.03/physicsnemo/examples/cfd/external_aerodynamics/domino/README.html)
- [neuraloperator 저장소](https://github.com/neuraloperator/neuraloperator)
