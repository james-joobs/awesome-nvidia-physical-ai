# NVIDIA Warp

[← 프로젝트 홈](../../README.ko.md) · [English](../en/nvidia-warp.md)

<p align="center">
  <img src="../../assets/project-marks/warp-simulation.webp" width="400" alt="드론 경로, 공의 궤적, 경주차 주변의 공기 흐름을 보여 주는 Warp 시뮬레이션"><br>
  <sub><a href="https://github.com/NVIDIA/warp/blob/416577971d0c39e8ea2fbe6d0894229b749125cd/README.md">NVIDIA Warp 공식 저장소의 대표 시뮬레이션 이미지</a></sub>
</p>

Warp는 Python으로 작성한 수치 계산 커널을 CPU 또는 CUDA GPU에서 병렬 실행할 코드로 컴파일합니다. 배열, 기하 연산과 자동 미분을 제공해 시뮬레이션 프로젝트가 필요한 계산을 직접 구현할 수 있게 합니다.

## Python 코드가 어떻게 GPU에서 입자를 한꺼번에 움직일까요?

### Python에서 커널을 실행하기

Python은 데이터 배열과 함수를 준비하고, Warp의 **커널**이 각 입자의 계산을 병렬로 실행합니다. 입자 DEM 예제는 공간 격자에서 이웃을 찾고 접촉 힘을 계산해 위치와 속도를 갱신합니다. 화면에 보낼 좌표와 검사용 통계를 계산하는 좌표는 목적이 다릅니다.

### 전체 배열과 표시용 표본 읽기

[저장된 GPU 실행](../../labs/warp-particles/recorded.json)은 입자 `65536`개를 계산하고 `16384`개를 화면에 표시했습니다. 전체 위치 배열을 읽으면 `[65536, 3]`이며, 뷰어는 `points[::4]`로 네 개 중 하나를 선택합니다. 따라서 표시 개수를 줄여도 계산한 입자 수는 65,536개입니다. [Warp DEM 공식 코드](https://github.com/NVIDIA/warp/blob/main/warp/examples/core/example_dem.py) · [입자 실습](labs/warp-particles.md)

## Warp 1.19

**Warp 1.19.0**은 희소 행렬 조립 구조 재사용, 새 희소 전처리기, Surface Nets 메시 추출과 실험적 텍스처 샘플링 미분을 추가합니다. 유한요소 해석에서 희소 구조는 그대로 두고 계수만 반복해 갱신할 때 조립 구조를 재사용할 수 있습니다. Isaac Lab 3.0과 Isaac Sim 6.2의 대상 버전은 Warp 1.17.0입니다. [Warp 1.19.0 릴리스](https://github.com/NVIDIA/warp/releases/tag/v1.19.0) · [Isaac Lab 3.0 릴리스](https://github.com/isaac-sim/IsaacLab/releases/tag/v3.0.0) · [Isaac Sim 6.2 릴리스 노트](https://docs.isaacsim.omniverse.nvidia.com/6.2.0/overview/release_notes.html)

## 아키텍처

| 구성 요소 | 역할과 주고받는 데이터 |
|---|---|
| `@wp.kernel` / `wp.launch` | 커널에 논리 스레드 한 개가 수행할 작업을 정의합니다. 실행 호출에서 반복 차원과 타입이 지정된 배열 및 매개변수를 전달합니다. |
| 컴파일 및 캐시 | Warp가 Python 모듈의 커널과 함수를 대상 장치의 네이티브 코드로 변환합니다. 모듈 캐시로 같은 컴파일을 반복하는 비용을 줄입니다. |
| `wp.array`와 상호 운용 | 호스트 코드에서 배열을 만들고 배치 장치를 선택합니다. Warp/PyTorch 연결은 호환 메모리를 공유할 수 있어 프레임워크 사이에 버퍼를 넘길 때 장치와 동기화가 중요합니다. |
| `wp.Tape` | Tape가 미분 가능한 커널 호출과 배열 참조를 기록합니다. 역방향 커널은 필요한 순방향 값을 읽어 기울기 버퍼에 누적합니다. |

아래 공식 자료를 바탕으로 이 가이드에서 재구성한 그림입니다.

```mermaid
flowchart LR
    p["타입을 지정한 Python 커널"]
    c["모듈 컴파일과 캐시"]
    a["장치 배열"]
    k["순방향 병렬 실행"]
    loss["스칼라 손실"]
    t["Tape와 수반 커널"]
    g["입력 기울기"]
    p --> c
    c --> k
    a --> k
    k --> loss
    k --> t
    loss --> t
    t --> g
```

### 공식 그림과 예시

![Warp 공식 컴파일 흐름. 커널 선언을 장치 코드로 변환하며 Python 애플리케이션에서 배열 할당과 실행을 제어합니다.](https://nvidia.github.io/warp/latest/_images/compiler_pipeline.svg)

Warp 공식 컴파일 흐름. 커널 선언을 장치 코드로 변환하며 Python 애플리케이션에서 배열 할당과 실행을 제어합니다. [그림 출처와 원문 설명](https://nvidia.github.io/warp/latest/user_guide/programming_model.html)

![공식 Tape 그림은 순방향 커널 실행과 기울기를 전달하는 역방향 실행을 구분해 보여 줍니다.](https://nvidia.github.io/warp/latest/_images/tape.svg)

공식 Tape 그림은 순방향 커널 실행과 기울기를 전달하는 역방향 실행을 구분해 보여 줍니다. [그림 출처와 원문 설명](https://nvidia.github.io/warp/latest/user_guide/differentiability.html)

## 워크플로 예시

1. 스프링의 시작 위치와 속도, 강성 값을 배열에 넣습니다. 한 커널은 물체를 움직이고, 다른 커널은 마지막 위치를 관측값과 비교해 오차를 구합니다.
2. `wp.Tape` 안에서 두 커널을 실행한 뒤 오차에 대해 `backward`를 호출하세요. 강성을 바꾸면 오차가 어느 방향으로 변하는지 나타내는 기울기가 최적화기의 입력입니다.
3. 커널을 한 번 실행해 컴파일을 마친 뒤 반복 실행 시간을 재세요. 반복하는 커널 순서와 GPU에 올리는 배열을 고정한 다음 그래프 캡처를 적용해 차이를 비교합니다.

## 검증할 항목

- 커널이 같은 배열을 반복해서 덮어쓰는지 확인하세요. 역전파에서 이전 스텝의 값이 필요하다면 스텝별로 저장하거나 체크포인트에서 다시 계산합니다.
- 강성을 조금씩 바꿔 얻은 오차 차이로 기울기를 근사해 보세요. 이 값이 `wp.Tape`의 결과와 맞는지 작은 예제에서 확인한 뒤 스텝 수를 늘립니다.

## 공개 범위와 라이선스

Warp는 Apache-2.0을 사용합니다. 런타임과 GPU 요구사항은 릴리스에 따라 달라집니다. [Warp 1.19 라이선스 원문](https://github.com/NVIDIA/warp/blob/v1.19.0/LICENSE.md)

## 관련 가이드

[Newton](newton.md) · [MuJoCo Warp](mujoco-warp.md)

## 공식 자료

- [Warp 소스와 예제](https://github.com/NVIDIA/warp)
- [프로그래밍 모델과 컴파일러](https://nvidia.github.io/warp/latest/user_guide/programming_model.html)
- [자동 미분과 배열 수명](https://nvidia.github.io/warp/latest/user_guide/differentiability.html)
