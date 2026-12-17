# Replicator

[← 프로젝트 홈](../../README.ko.md) · [English](../en/replicator.md)

Replicator는 시뮬레이션 장면을 촬영해 라벨이 붙은 합성 데이터셋을 만듭니다. 캡처 사이에 바뀌는 요소, 장면을 렌더링할 카메라, 계산할 라벨과 저장 형식을 설정합니다.

## 카메라 화면에서 RGB와 라벨 파일이 나오는 과정

### 렌더 프로덕트, 어노테이터, 라이터

`/World/SensorCamera`와 해상도 960 × 540를 묶어 렌더 프로덕트를 만듭니다. 여기에 RGB·카메라 평면 기준 깊이·의미 분할 어노테이터를 연결합니다. 각 어노테이터는 같은 프레임에서 서로 다른 정보를 읽습니다. 결과를 파일로 저장할 때는 라이터를 쓰거나 이 심화 실습처럼 Python으로 PNG·NumPy·JSON 파일을 직접 만들 수 있습니다.

### 장면 상태와 출력 파일 짝짓기

예를 들어 프레임 폴더 `03/`에서 `rgb.png`는 색, `depth_m.npy`는 각 픽셀의 깊이(m), `semantic_ids.npy`는 클래스 번호입니다. `semantic_labels.json`을 같이 읽어야 어떤 번호가 큐브인지 알 수 있습니다. 카메라·조명·물체의 위치를 바꿀 때는 설정과 프레임 번호도 함께 남깁니다. 그래야 마스크 면적이 줄어든 이유를 원래 장면과 대조할 수 있습니다. [12프레임 심화 실습](labs/replicator-outputs.md) · [Replicator 공식 캡처 예제](https://docs.isaacsim.omniverse.nvidia.com/latest/replicator_tutorials/tutorial_replicator_isaac_snippets.html)

## 아키텍처

| 구성 요소 | 역할과 주고받는 데이터 |
|---|---|
| USD 스테이지와 의미 라벨 | 물체·재질·카메라는 스테이지에 있습니다. 의미 라벨은 물체를 주석 생성기에 쓰는 클래스로 연결합니다. 물리를 진행해 흩뿌리거나 떨어뜨린 에셋을 안정시킨 뒤 캡처할 수 있습니다. |
| 무작위화와 오케스트레이터 | 튜토리얼은 자세·배치의 직접 수정과 이벤트로 실행하는 그래프 무작위화를 함께 사용합니다. 오케스트레이터 스텝으로 변경된 장면을 캡처할 때를 정합니다. |
| 렌더 프로덕트와 주석 생성기 | 렌더 프로덕트가 카메라를 캡처 파이프라인에 연결합니다. 주석 생성기가 렌더 결과와 장면 메타데이터에서 RGB·박스·분할 같은 데이터를 얻습니다. |
| 기록기 | 기록기가 렌더 프로덕트에 연결돼 선택한 스트림을 지정 형식으로 저장합니다. 여러 카메라에서 같은 캡처 스텝의 시점을 얻을 수 있습니다. |

아래 공식 자료를 참고해 그린 개념도입니다.

```mermaid
flowchart LR
    stage["USD 장면과 의미 라벨"]
    rand["자세·조명·재질 무작위화"]
    render["카메라 렌더 프로덕트"]
    anno["RGB와 주석 스트림"]
    writer["데이터셋 기록기"]
    qa["주석 시각화와 데이터 검증"]
    rand --> stage
    stage --> render
    render --> anno
    stage --> anno
    anno --> writer
    writer --> qa
```

### 공식 그림과 예시

![장면 기반 튜토리얼의 창고 캡처 워크플로와 렌더링 결과.](https://docs.isaacsim.omniverse.nvidia.com/latest/_images/isaac_tutorial_replicator_offline_data.png)

장면 기반 튜토리얼의 창고 캡처 워크플로와 렌더링 결과. [그림 출처와 원문 설명](https://docs.isaacsim.omniverse.nvidia.com/latest/replicator_tutorials/tutorial_replicator_scene_based_sdg.html)

![무작위화한 UR10 팔레타이징 장면에서 캡처한 데이터 예시.](https://docs.isaacsim.omniverse.nvidia.com/latest/_images/isaac_tutorial_replicator_palletizing_data.png)

무작위화한 UR10 팔레타이징 장면에서 캡처한 데이터 예시. [그림 출처와 원문 설명](https://docs.isaacsim.omniverse.nvidia.com/latest/replicator_tutorials/tutorial_replicator_ur10_palletizing.html)

## 워크플로 예시

1. 창고 튜토리얼에서 지게차, 팔레트, 상자를 카메라 화면에 놓고 클래스 라벨을 붙이세요. 먼저 프레임 한 장에서 카메라에 들어오는 물체를 확인합니다.
2. 무작위화 시드를 기록하고 물체 자세, 조명이나 재질을 바꿔 봅니다. 물체가 바닥에 멈출 때까지 시뮬레이션을 진행한 뒤 같은 프레임의 RGB와 박스 라벨을 저장하세요.
3. 저장한 사진에 박스를 겹쳐 보세요. 상자가 움직인 위치를 박스가 따라갔는지 확인한 뒤 촬영 수를 늘립니다. 장면이나 구성이 거의 같은 프레임은 학습용과 평가용에 걸쳐 들어가지 않게 묶습니다.

## 검증할 항목

- 상자 하나를 골라 사진 속 위치와 라벨이 맞는지 보세요. 라벨이 없다면 가려졌는지, 화면 밖에 있는지, 클래스 이름이 붙었는지 확인합니다. KITTI 형식은 학습기가 읽는 형식으로 변환해야 할 수 있습니다.
- 시드와 캡처 시각을 남기세요. 탐지기는 같은 기준으로 합성 검증 데이터와 실제 영상에서 평가합니다.

## 공개 범위와 라이선스

Replicator는 Omniverse/Isaac Sim 구성 요소로 배포됩니다. 확장, 렌더러, 에셋과 출력물의 조건은 배포판별로 확인합니다.

## 관련 가이드

[Isaac Sim](isaac-sim.md) · [SimReady](simready.md) · [CDF Simulation](cdf-simulation.md) · [TAO Toolkit](tao-toolkit.md)

## 공식 자료

- [장면 기반 합성 데이터 생성](https://docs.isaacsim.omniverse.nvidia.com/latest/replicator_tutorials/tutorial_replicator_scene_based_sdg.html)
- [UR10 팔레타이징 무작위화](https://docs.isaacsim.omniverse.nvidia.com/latest/replicator_tutorials/tutorial_replicator_ur10_palletizing.html)
- [장면 재사용·재구성 방식](https://docs.isaacsim.omniverse.nvidia.com/latest/replicator_tutorials/tutorial_replicator_sdg_workflows.html)
