# Isaac Lab-Arena

[← 프로젝트 홈](../../README.ko.md) · [English](../en/isaac-lab-arena.md)

Isaac Lab-Arena에서는 여러 작업에 공통으로 쓰는 요소를 조합해 로봇 정책을 평가할 환경을 만듭니다. 작업을 고정한 상태에서 장면, 로봇 기종 또는 정책을 바꿔 실패가 어느 조건과 관련 있는지 추적할 수 있습니다.

NVIDIA는 CoRL 2026에서 **0.4 개발자 프리뷰**를 발표했습니다. Arena의 재사용 가능한 평가 구성 요소와 병렬 실행을 기반으로 합니다. [NVIDIA 공식 발표](https://blogs.nvidia.com/blog/robotics-simulation-advancements-corl/)

## 같은 과제로 다른 로봇 정책을 어떻게 비교할까요?

### 과제 조건과 정책 어댑터

Arena에서는 장면·로봇·작업 지시와 성공 조건을 조합합니다. 정책 어댑터는 카메라·상태 입력과 모델 행동을 시뮬레이터 규약에 맞춥니다. 실행 뒤 Arena가 쓰는 JSONL의 한 줄은 시도 한 건입니다. 어떤 조건을 통과했는지는 `progress.events`로 따로 볼 수 있습니다.

### 들기와 놓기가 기록된 시점 읽기

[우리 예제의 실제 설정](../../labs/gr00t-placement/droid-70s.yaml)은 `droid_abs_joint_pos` 로봇 표현, 큐브, 그릇과 70초 상한을 지정합니다. [기록된 첫 시도](../../labs/gr00t-placement/recorded-70s.jsonl)에서는 스텝 442에 들기, 521에 놓기를 판정해 `success: true`를 남겼습니다. 다른 모델과 비교할 때 장면과 판정 조건을 맞추고, 조작이 도중에 어디까지 갔는지도 함께 기록합니다. [Arena 공식 저장소](https://github.com/isaac-sim/IsaacLab-Arena) · [GR00T 실습](labs/gr00t-placement.md)

## 아키텍처

| 구성 요소 | 역할과 주고받는 데이터 |
|---|---|
| 장면 (Scene) | 에셋 인스턴스, 배경, 조명을 제공합니다. 한 벤치마크에 여러 배치나 물체 변형을 포함할 수 있습니다. |
| 로봇 기종 및 구성(Embodiment) | 로봇 기술 정보, 행동, 관측과 센서를 지정합니다. 로봇을 바꾸면 정책에 제공하는 데이터 규약도 바뀝니다. |
| 작업 (Task) | 물체를 지정 영역으로 옮기는 등 달성할 결과를 정의합니다. 정책을 비교할 때는 성공 조건을 고정합니다. |
| `ArenaEnvBuilder`와 정책 평가 | 세 입력을 Isaac Lab ManagerBasedRLEnv로 컴파일해 등록합니다. 정책 어댑터와 평가 러너가 이 환경에서 행동을 입력하고 결과를 기록합니다. |

아래 공식 자료를 참고해 그린 개념도입니다.

```mermaid
flowchart LR
    scene["장면 에셋과 조명"]
    robot["로봇과 행동 규약"]
    task["작업과 성공 조건"]
    build["ArenaEnvBuilder"]
    env["등록된 Isaac Lab 환경"]
    policy["정책 어댑터"]
    metrics["지표와 에피소드 기록"]
    scene --> build
    robot --> build
    task --> build
    build --> env
    env --> policy
    policy --> env
    env --> metrics
```

### 공식 그림과 예시

![NVIDIA 구성도는 파트너 에셋과 작업 정의를 정책 평가 프레임워크에 연결합니다.](https://developer-blogs.nvidia.com/wp-content/uploads/2026/01/nvidia-isaac-lab-arena-architecture-png.webp)

NVIDIA 구성도는 파트너 에셋과 작업 정의를 정책 평가 프레임워크에 연결합니다. [그림 출처와 원문 설명](https://developer.nvidia.com/blog/simplify-generalist-robot-policy-evaluation-in-simulation-with-nvidia-isaac-lab-arena)

![Lightwheel 주방 작업 모음은 공통 작업 인터페이스에서 평가 장면을 바꿀 수 있는 사례입니다.](https://developer-blogs.nvidia.com/wp-content/uploads/2026/01/kitchen-environments-lightwheel-task-suites-isaac-lab-arena-png.webp)

Lightwheel 주방 작업 모음은 공통 작업 인터페이스에서 평가 장면을 바꿀 수 있는 사례입니다. [그림 출처와 원문 설명](https://developer.nvidia.com/blog/simplify-generalist-robot-policy-evaluation-in-simulation-with-nvidia-isaac-lab-arena)

## 워크플로 예시

1. 물체 놓기 과제를 만들고 그릇 안과 밖에 놓는 두 동작을 실행하세요. 성공 판정이 구분되면 정책이 받는 관측값과 로봇에 보낼 행동 배열의 형태를 맞춥니다.
2. `ArenaEnvBuilder`로 환경을 등록한 뒤 같은 정책을 고정 초기 배치와 처음 보는 배치에서 각각 실행합니다. 실패한 동작을 다시 확인할 수 있도록 영상과 초기 조건을 저장하세요.
3. 두 번째 정책이나 로봇을 추가할 때는 같은 장면과 성공 조건으로 비교하세요. 결과는 어느 장면에서 어떤 로봇이 성공했는지 확인할 수 있도록 남깁니다.

## 검증할 항목

- 두 모델을 비교하기 전에 에피소드 길이와 성공 기준을 맞춥니다. 정책 어댑터 버전, 시드, 행동 배열의 순서와 단위도 함께 기록하세요.
- 로봇이나 물리 백엔드를 바꾼다면 같은 과제의 카메라, 에셋, 행동 규약을 새 조합에서 지원하는지 확인하세요.

## 공개 범위와 라이선스

Arena 저장소는 Apache-2.0입니다. 시뮬레이터, 평가 콘텐츠, 에셋과 정책의 이용 조건은 별도입니다.

## 관련 가이드

[Isaac Lab](isaac-lab.md) · [Isaac GR00T](isaac-gr00t.md) · [Isaac Sim](isaac-sim.md)

## 공식 자료

- [Isaac Lab-Arena 소스](https://github.com/isaac-sim/IsaacLab-Arena)
- [장면·로봇·작업 조합](https://isaac-sim.github.io/IsaacLab-Arena/main/pages/concepts/environment/index.html)
- [공식 평가·벤치마크 예시](https://developer.nvidia.com/blog/simplify-generalist-robot-policy-evaluation-in-simulation-with-nvidia-isaac-lab-arena)
