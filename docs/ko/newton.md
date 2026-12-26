# Newton

[← 프로젝트 홈](../../README.ko.md) · [English](../en/newton.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../../assets/project-marks/newton-dark.png">
    <img src="../../assets/project-marks/newton-light.png" width="155" alt="Newton Physics 로고">
  </picture><br>
  <sub><a href="https://github.com/newton-physics/newton/blob/0ced8f8420d4ee1eab9ecfaee59e1354ef670348/docs/conf.py#L301-L304">Newton 공식 문서 로고</a></sub>
</p>

Newton은 로봇 시뮬레이션에 쓰는 Warp 기반 물리 엔진입니다. 선택한 솔버가 시간 스텝마다 충돌과 관절 움직임 등을 계산합니다. 로봇 학습에 필요한 관측값, 행동, 보상, 초기화 조건은 Isaac Lab 같은 학습 환경에서 정의합니다.

## Newton이 계산한 다음 자세는 어떤 데이터일까요?

### 충돌 검출과 솔버의 역할

물리 모델에는 강체, 충돌체, 관절, 초기 상태가 들어 있습니다. 먼저 현재 자세에서 어떤 물체끼리 닿는지 찾습니다. 현재 상태와 접촉 정보, 시간 간격을 XPBD 솔버에 전달하면 솔버가 다음 상태를 계산합니다. 이 결과가 다음 스텝의 입력입니다. 운동이 끝날 때까지 이 루프를 반복합니다. [Newton 공식 저장소](https://github.com/newton-physics/newton) · [실습의 스텝 코드](../../labs/physics/run_newton.py)

### 스텝과 좌표 읽기

`newton-poses.npy`에서는 `poses[120, 0, :3]`가 첫 번째 상자의 한 시점 위치 `[x, y, z]`입니다. 배열은 0번에 시작 자세부터 저장하므로 120Hz에서 인덱스 120은 1초에 해당합니다. 같은 초기 조건의 [저장된 비교](../../labs/physics/recorded.json)에서 2초 후 맨 위 상자의 높이는 PhysX 0.0860m, Newton 0.0859m입니다. 두 결과를 비교할 때는 같은 상자·시점을 선택하고, 높이 외에 수평 위치도 읽습니다. [물리 비교 실습](labs/physics.md)

## Newton 1.8

**Newton 1.8.0**은 접촉이 많은 강화학습 환경의 관절 강체를 위한 실험적 Steel 솔버, XPBD·VBD의 경로 지정 텐던, 변형체 접촉 및 렌더링 개선을 추가합니다. VBD 기본값과 불러온 관절의 감쇠 동작도 바뀌었으므로, 튜닝한 장면을 옮길 때 접촉과 궤적을 다시 비교합니다. [Newton 1.8.0 릴리스 및 마이그레이션 안내](https://github.com/newton-physics/newton/releases/tag/v1.8.0)

Isaac Lab 3.0과 Isaac Sim 6.2의 대상 버전은 Newton 1.6.1입니다. 시뮬레이터나 학습 환경에서 작업을 실행할 때는 해당 환경이 지정한 의존성 버전을 사용합니다. [Isaac Lab 3.0 릴리스](https://github.com/isaac-sim/IsaacLab/releases/tag/v3.0.0) · [Isaac Sim 6.2 릴리스 노트](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/overview/release_notes.html)

## 아키텍처

| 구성 요소 | 역할과 주고받는 데이터 |
|---|---|
| `ModelBuilder` → `Model` | 빌더에서 강체·관절·충돌 형상·접촉 매개변수를 정의하고 토폴로지와 모델 배열을 대상 장치에 생성합니다. |
| `State` / `Control` | State에는 위치·속도처럼 바뀌는 값이 들어가고 Control은 관절 목표나 구동력 같은 입력을 담습니다. 이 구조로 동일 토폴로지를 여러 스텝에서 재사용합니다. |
| `Contacts` / `SolverBase.step` | Newton이 생성한 접촉 데이터를 쓰는 솔버는 접촉 버퍼로 충돌 데이터를 받습니다. SolverMuJoCo, Featherstone, XPBD의 지원 기능과 접촉 계산 방식은 각각 다릅니다. |
| Warp 실행 계층 | 장치 배열과 커널이 계산을 수행합니다. 정책은 상위 시뮬레이션·학습 프레임워크가 전달하는 상태 일부를 관측으로 사용합니다. |

아래 공식 자료를 참고해 그린 개념도입니다.

```mermaid
flowchart LR
    asset["로봇 기술 파일과 접촉 설정"]
    model["ModelBuilder 및 Model"]
    state["스텝 t의 State"]
    control["구동기 Control"]
    contact["충돌 계산과 Contacts"]
    step["선택한 솔버의 스텝"]
    out["스텝 t + 1의 State"]
    asset --> model
    model --> contact
    model --> step
    state --> contact
    state --> step
    control --> step
    contact --> step
    step --> out
```

### 공식 그림과 예시

![NVIDIA 공식 아키텍처는 Warp와 OpenUSD 위에 Newton이 놓이고 솔버와 시뮬레이션 도구로 연결되는 구조를 보여 줍니다.](https://developer-blogs.nvidia.com/wp-content/uploads/2026/03/newton-architecture.webp)

NVIDIA 공식 아키텍처는 Warp와 OpenUSD 위에 Newton이 놓이고 솔버와 시뮬레이션 도구로 연결되는 구조를 보여 줍니다. [그림 출처와 원문 설명](https://developer.nvidia.com/blog/newton-adds-contact-rich-manipulation-and-locomotion-capabilities-for-industrial-robotics/)

![Newton 공식 URDF 예제의 관절 모델. 작업 스크립트를 붙이기 전 불러온 모델의 방향과 관절 움직임을 살펴볼 수 있습니다.](https://raw.githubusercontent.com/newton-physics/newton/main/docs/images/examples/example_basic_urdf.jpg)

Newton 공식 URDF 예제의 관절 모델. 작업 스크립트를 붙이기 전 불러온 모델의 방향과 관절 움직임을 살펴볼 수 있습니다. [그림 출처와 원문 설명](https://github.com/newton-physics/newton/blob/main/newton/examples/basic/example_basic_urdf.py)

## 워크플로 예시

1. 공식 URDF 예제를 열고 로봇 관절과 충돌체가 맞는지 봅니다. 관절 구동 방식, 바닥과 물체의 재질 속성, 물리 스텝 간격을 정하세요.
2. 물체를 집는 실험에서는 `Control`에 손가락 목표를 넣습니다. Newton 접촉을 사용하는 솔버라면 물리 스텝마다 계산한 접촉과 다음 `State`를 읽으세요. 손가락이 닫힌 시점에 물체가 함께 움직였는지 확인합니다.
3. 관절 궤적, 접촉, 물체 자세를 저장하세요. 독립 실행에서 예상한 접촉이 나왔으면 같은 모델을 Isaac Lab에 연결해 정책이 어떤 상태를 읽는지 봅니다.

## 검증할 항목

- 예제에 관절이나 변형체가 있다면 선택한 솔버가 그 물체와 접촉 방식을 지원하는지 기능표에서 확인하세요. 마찰이나 접촉 매개변수의 해석도 솔버마다 다를 수 있습니다.
- 같은 자세에서 시작해 물리 스텝 간격만 줄여 보세요. 손가락과 물체가 겹치는 깊이, 물체가 정지한 뒤 떨리는 정도, 구동력이 얼마나 달라졌는지 비교한 뒤 학습 궤적을 모읍니다.

## 공개 범위와 라이선스

Newton 저장소는 Apache-2.0을 사용합니다. 의존성과 로봇 에셋에는 별도 조건이 적용됩니다. [Newton 1.8 라이선스 원문](https://github.com/newton-physics/newton/blob/v1.8.0/LICENSE.md)

## 관련 가이드

[Warp](nvidia-warp.md) · [Isaac Lab](isaac-lab.md) · [MuJoCo Warp](mujoco-warp.md) · [Steel 실습: 솔버 속도와 정확도](labs/steel-solver.md) · [NeDO 실습: 학습된 솔버](labs/nedo-optimizer.md)

## 공식 자료

- [Newton 저장소와 예제](https://github.com/newton-physics/newton)
- [솔버 지원 범위와 스텝 인터페이스](https://newton-physics.github.io/newton/latest/solvers/index.html)
- [ModelBuilder API](https://newton-physics.github.io/newton/latest/api/_generated/newton.ModelBuilder.html)
- [Isaac Lab의 Newton 백엔드](https://docs.nvidia.com/isaaclab/concepts/newton)
