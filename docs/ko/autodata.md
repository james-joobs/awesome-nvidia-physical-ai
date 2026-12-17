# AutoData

[← 목록으로](../../README.ko.md) · [English](../en/autodata.md)

<p align="center">
  <img src="../../assets/project-marks/autodata-generation.webp" width="400" alt="여러 G1 로봇이 시뮬레이션에서 병렬로 물체를 집어 옮기는 시연 데이터를 생성하는 장면"><br>
  <sub><a href="https://isaac-sim.github.io/AutoData/main/pages/workflows/humanoid_dexmimicgen/step_3_generate_dataset.html">AutoData 공식 가이드의 G1 데이터 생성 예시 이미지</a></sub>
</p>

AutoData는 로봇이 작업에 성공한 시연 몇 건을 바탕으로 시뮬레이션에서 다양한 궤적을 만듭니다. 작업 정의에서 장면 초기화 방법, 기준 물체, 성공 판정 조건을 지정합니다. 생성 데이터셋에는 시뮬레이터에서 시연을 실행하며 얻은 로봇 행동과 관측이 들어갑니다.

## 원본 시연 한 건이 다른 배치의 시연으로 어떻게 바뀔까요?

### 작업을 구간으로 나누면 달라진 물체 위치에 대응할 수 있습니다

예를 들어 큐브 집기·이동·놓기 시연을 나눕니다. MimicGen 방식은 집기 구간의 팔 동작을 큐브 기준으로 표현하고, 달라진 큐브 위치에 맞춰 다시 계산할 수 있습니다. 로봇이 그 동작을 시뮬레이터에서 실행한 다음 성공 조건을 평가합니다. 남긴 에피소드에는 프레임 순서대로 관측과 행동이 들어가며, 작업 정의에 따라 별도 성공 기록을 붙일 수 있습니다.

### 생성 수와 성공 수를 같이 읽기

[우리 실험의 요약](../../labs/robot-motion/recorded.json)에서 `num_attempts=6`, `num_success=3`, `num_failures=3`입니다. `demo_0`의 `recorded_frames=253`은 저장한 길이이고, `first_success_frame=243`은 성공이 처음 나타난 프레임입니다. 학습 데이터가 어떤 초기 배치에 몰리는지 보려면 성공한 시연뿐 아니라 원본 장면 조건과 탈락 기록도 비교합니다. [경로 계획·시연 생성 실습](labs/robot-motion.md) · [AutoData 공식 프로젝트](https://github.com/isaac-sim/AutoData)

## 아키텍처와 데이터 흐름

| 구성 요소 | 입력·처리·출력 |
|---|---|
| **원본 시연** | 주석이 달린 에피소드에서 하위 작업 경계, 기준 물체, 엔드 이펙터의 시연 동작을 읽습니다. 하위 작업을 기준 물체에 대한 상대 자세로 표현하면 물체가 다른 위치에 있을 때도 재사용할 수 있습니다. |
| **생성 알고리즘** | MimicGen은 새 초기 배치에 맞게 물체 기준 구간을 변환하고 재생합니다. SkillGen은 변환된 구간을 실행하기 전에 cuRobo로 해당 구간까지의 이동을 계획합니다. |
| **시뮬레이션과 작업 검증** | 시뮬레이터가 목표 동작을 실행하고 작업 정의가 종료 및 성공 조건을 검사합니다. 결과는 실제 시뮬레이션 관측과 행동이 담긴 롤아웃입니다. |

![공식 그림은 시연 입력, 생성 로직, 시뮬레이션을 분리해 보여줍니다. 시연 구간을 새 배치에서 재사용할 때도 작업 정의와 시뮬레이터가 관여합니다.](https://raw.githubusercontent.com/isaac-sim/AutoData/main/docs/images/System_Architecture.svg)

공식 그림은 시연 입력, 생성 로직, 시뮬레이션을 분리해 보여줍니다. 시연 구간을 새 배치에서 재사용할 때도 작업 정의와 시뮬레이터가 관여합니다. [공식 그림 출처](https://github.com/isaac-sim/AutoData)

![저장소의 시연 영상은 장면 조건을 바꿔 생성한 롤아웃을 보여줍니다. 달라진 시작 배치와 실제 실행된 경로를 비교해 볼 수 있습니다.](https://media.githubusercontent.com/media/isaac-sim/AutoData/main/docs/images/autodata.gif)

저장소의 시연 영상은 장면 조건을 바꿔 생성한 롤아웃을 보여줍니다. 달라진 시작 배치와 실제 실행된 경로를 비교해 볼 수 있습니다. [공식 그림 출처](https://github.com/isaac-sim/AutoData)

## 적용 예시

1. 성공한 집어 옮기기 궤적을 준비하고 파지 및 배치 구간의 경계와 기준 물체를 표시합니다.
2. 장면을 초기화할 때 물체나 고정구 위치를 바꿉니다. 장면의 장애물을 고려해 보간 또는 경로 계획을 이용한 이동 방식을 선택합니다.
3. 통과한 시연을 재생하고, 데이터셋 설정·작업 성공 조건·에셋 버전을 생성 시연과 함께 보관합니다.

## 검증할 항목

- 성공 시연 수를 시작 위치별로 나눠 보세요. 상자가 로봇 팔 끝에 가까울 때만 성공한다면, 멀리 있거나 회전된 배치의 시연이 학습 데이터에 드물게 들어갑니다.
- 팔이 물체에 접근하는 구간과 집는 동작이 이어지는 프레임을 재생하세요. 경로가 튀는지, 그리퍼가 너무 일찍 닫히는지, 팔이 물체와 충돌했는지 확인합니다.

## 공식 자료와 이용 조건

저장소 코드는 Apache-2.0입니다. 사용하는 구성에 포함된 Isaac Sim과 cuRobo 구성 요소의 조건은 별도로 확인합니다.

- [저장소와 공식 그림](https://github.com/isaac-sim/AutoData)
- [생성 알고리즘 설명](https://isaac-sim.github.io/AutoData/main/pages/concepts/algorithms.html)

## 관련 가이드

[MimicGen](mimicgen.md) · [SkillGen](skillgen.md) · [cuRobo](curobo.md) · [Isaac Sim](isaac-sim.md)
