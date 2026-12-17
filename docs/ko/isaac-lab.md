# Isaac Lab

[← 프로젝트 홈](../../README.ko.md) · [English](../en/isaac-lab.md)

<p align="center">
  <img src="../../assets/project-marks/isaac-lab.jpg" width="384" alt="Isaac Lab의 가상 지형에서 이동하는 로봇"><br>
  <sub><a href="https://github.com/isaac-sim/IsaacLab">Isaac Lab 공식 저장소 대표 이미지</a></sub>
</p>

Isaac Lab에서는 같은 작업을 여러 시뮬레이션 환경에서 동시에 실행해 로봇 정책을 학습합니다. 학습 환경에서 관측값, 행동, 보상, 초기화 조건을 정의합니다. 선택한 백엔드는 물리 시뮬레이션이 한 스텝 진행될 때마다 관절 상태와 센서 값을 계산합니다.

## 로봇 512대가 동시에 연습하면 정책은 어떻게 배우나요?

### 환경과 정책을 연결하는 한 스텝

과제는 로봇이 어떤 **관측**을 받고 무엇을 **행동**으로 보낼지 정합니다. 정책이 관절 동작을 내면 물리 엔진이 상태를 갱신합니다. 환경은 새 관측, 보상, 초기화가 필요한지 알려주는 종료 정보를 돌려줍니다. 학습 알고리즘은 여러 환경에서 모은 시퀀스를 이용해 정책 가중치를 갱신합니다.

### 배열의 첫 번째 축 확인하기

Microduck 실습은 512개 환경을 동시에 실행합니다. 한 스텝에서 환경별 관측값을 한 행씩 쌓으면 배열의 크기를 `[512, 관측 항목 수]`로 읽을 수 있습니다. 예를 들어 7번 환경에서 제한 시간이 지나면 그 환경의 에피소드만 초기화됩니다. 나머지 환경은 계속 연습합니다. 저장된 체크포인트는 학습한 정책의 가중치를 담습니다. Isaac Lab 과제 설정, Newton 물리 계산, RSL-RL 정책 갱신을 구분하면 어느 단계의 로그를 볼지 정할 수 있습니다. [Microduck 실습](labs/microduck.md) · [Isaac Lab 공식 문서](https://isaac-sim.github.io/IsaacLab/main/)

## Isaac Lab 3.0

**3.0.0 정식 릴리스**는 물리·렌더링·시각화 백엔드가 공통 작업 API를 쓰도록 구성합니다. 기본 설치에서는 지원되는 작업을 Omniverse Kit 없이 Newton으로 실행할 수 있습니다. 전체 PhysX·RTX 구성, ROS 브리지 또는 Kit 도구가 필요한 작업에는 Isaac Sim 6.2를 추가합니다. 호환되는 작업에서는 OvPhysX와 OVRTX도 별도 백엔드로 선택할 수 있습니다. [Isaac Lab 3.0.0 릴리스](https://github.com/isaac-sim/IsaacLab/releases/tag/v3.0.0) · [백엔드 프리셋](https://docs.nvidia.com/isaaclab/concepts/backends-and-presets)

이 릴리스의 대상 환경은 Python 3.12, CUDA 13.0용 PyTorch 2.11, Newton 1.6.1, Warp 1.17.0입니다. 특히 Isaac Sim을 함께 설치할 때는 설치 안내에 있는 검증된 버전의 의존성을 설치하세요. [Isaac Lab 3.0 설치 가이드](https://docs.nvidia.com/isaaclab/isaac-lab/installation)

## 아키텍처

| 구성 요소 | 역할과 주고받는 데이터 |
|---|---|
| `InteractiveScene`과 백엔드 | 장면 설정으로 에셋과 센서를 선언하고 환경별 사본을 구성합니다. 백엔드 프리셋으로 작업에 사용할 물리·렌더링·장면 도구를 선택합니다. |
| `ManagerBasedRLEnv` | 매니저는 작업 설정으로 행동을 구동 목표로 바꾸고 관측, 보상, 종료, 이벤트를 만듭니다. 전체 환경을 다시 작성하지 않고 항목을 재사용하거나 센서를 교체할 수 있습니다. |
| `DirectRLEnv` | 작업 코드에서 행동 적용, 관측·보상 생성, 환경 리셋 루틴을 직접 구현해 실행 루프를 세밀하게 제어합니다. |
| 정책 러너 | 학습 스택은 배치 환경 인터페이스를 사용해 정책 체크포인트를 만듭니다. 시뮬레이터 하위 스텝과 정책 스텝의 주기는 다를 수 있습니다. |

아래 공식 자료를 참고해 그린 개념도입니다.

```mermaid
flowchart LR
    task["작업 항목과 장면 설정"]
    env["Isaac Lab 환경과 장면"]
    sim["선택한 시뮬레이션 백엔드"]
    policy["정책 또는 학습 러너"]
    ckpt["정책 체크포인트와 지표"]
    task --> env
    env --> sim
    sim --> env
    env --> policy
    policy --> env
    policy --> ckpt
```

### 공식 그림과 예시

![Isaac Lab 공식 백엔드 구성도는 환경이 사용하는 인터페이스와 백엔드별 구현의 연결을 보여 줍니다.](https://raw.githubusercontent.com/isaac-sim/IsaacLab/main/docs/source/_static/concepts/backend-architecture-light.svg)

Isaac Lab 공식 백엔드 구성도는 환경이 사용하는 인터페이스와 백엔드별 구현의 연결을 보여 줍니다. [그림 출처와 원문 설명](https://isaac-sim.github.io/IsaacLab/develop/source/concepts/backends_and_presets.html)

## 워크플로 예시

1. 카트폴 환경을 하나만 띄우세요. 카트 위치와 막대 각도를 읽고, 구동 명령을 보냈을 때 두 값이 어떻게 바뀌는지 봅니다. 에피소드가 끝나면 리셋된 초기값도 확인하세요.
2. 로봇 팔 도달 작업으로 옮긴 뒤 목표 자세와 현재 자세를 관측값으로 정합니다. 관절 행동을 적용했을 때 팔 끝이 목표에 가까워지면 거리 보상이 어떻게 바뀌는지 확인합니다. 환경을 늘리기 전에 종료 조건과 초기 배치를 정하세요.
3. 저장한 체크포인트를 같은 시드로 재생해 기준을 잡습니다. 목표 자세나 물리 설정을 하나씩 바꾸고 목표 도달 여부와 관절 움직임을 비교하세요.

## 검증할 항목

- PhysX와 Newton을 바꿔 쓸 때는 이 과제의 센서, 구동기, 제약을 새 백엔드와 릴리스가 지원하는지 먼저 확인하세요.
- 다른 시뮬레이터나 실제 로봇에 정책을 붙인다면 관측 배열의 순서와 정규화, 관절 이름·순서, 명령을 보내는 주기를 맞추세요.

## 공개 범위와 라이선스

Isaac Lab 코드는 BSD-3-Clause입니다. 백엔드, 정책 가중치, 에셋에는 별도 조건이 적용됩니다. [Isaac Lab 3.0 라이선스 원문](https://github.com/isaac-sim/IsaacLab/blob/v3.0.0/LICENSE)

## 관련 가이드

[Isaac Sim](isaac-sim.md) · [Newton](newton.md) · [Isaac Lab-Arena](isaac-lab-arena.md) · [Isaac RLPT](isaac-rlpt.md) · [Microduck](microduck.md)

## 공식 자료

- [Isaac Lab 저장소](https://github.com/isaac-sim/IsaacLab)
- [백엔드 선택과 프리셋](https://isaac-sim.github.io/IsaacLab/develop/source/concepts/backends_and_presets.html)
- [매니저 기반 환경 튜토리얼](https://isaac-sim.github.io/IsaacLab/main/source/tutorials/03_envs/create_manager_rl_env.html)
- [Newton 백엔드 인터페이스](https://docs.nvidia.com/isaaclab/concepts/newton)
