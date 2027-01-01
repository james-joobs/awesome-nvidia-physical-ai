# 로봇 시연과 동작

[전체 목록](../../README.ko.md) · [English](../en/datasets-robot-demonstrations.md)

실제 로봇을 원격으로 조작한 시연과 시뮬레이션 궤적, 물체를 잡는 동작(파지), 벤치마크 작업을 모았습니다. 정책을 학습할 때는 로봇의 관측과 행동을 시간순으로 맞춰 작업 한 번의 기록을 에피소드 하나로 읽는 경우가 많습니다.

## 공식 카드의 스키마 비교

| 카드 | 제공 데이터 | 통합 시 확인 |
|---|---|---|
| [YAM FailureGen](#yam-bimanual) | 세 시점의 RGB 영상과 프레임마다 기록한 상태값 14개, 명령값 14개 | 릴을 건네는 순간의 두 그리퍼 값을 비교하세요. 종료 표시만으로 성공 여부를 알 수 없습니다 |
| [GR00T Teleop G1](#physicalai-robotics-gr00t-teleop-g1) | MP4, HDF5에 관측 및 행동 벡터 43차원. 카드 기준 640 × 480 RGB, 20 FPS | 전신과 손 관절의 순서를 확인하고 영상과 궤적을 짝지음 |
| [Manipulation Kitchen](#physicalai-robotics-manipulation-kitchen) | 서랍과 식기세척기 열기 등 시뮬레이션 작업의 LeRobot 형식. 카드에 행동 34차원, 물체 상태 관측 13차원과 카메라 스트림 명시 | 머리, 손목, 외부 카메라 중 정책에 쓸 시점을 고르고 관절 및 관측 정의를 맞춤 |
| [GraspGen](#physicalai-robotics-graspgen) | 물체 자산과 파지 데이터 | 그리퍼 형상, 물체 좌표계와 단위 확인 |
| [GR00T Eval](#physicalai-robotics-gr00t-eval) | 평가 자산과 작업 | 평가 규약을 확인하고 학습 데이터와 분리 |

![공식 시뮬레이션 주방의 월드 카메라 롤아웃](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Kitchen/resolve/main/assets/episode_000004_world.gif)

공식 주방 예제의 외부 월드 뷰입니다. 카드의 머리와 손목 뷰도 비교할 수 있습니다. 손목 카메라를 입력받는 정책에서는 월드 뷰 평가 화면과 물체의 보이는 영역이나 움직임이 다릅니다. [공식 주방 카메라·스키마 예제](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Kitchen#dataset-format)

## 활용 예시 — 궤적 하나로 로더 검증

G1의 물체 옮기기 궤적 하나를 읽고 대응하는 MP4를 디코딩합니다. 접촉 프레임을 기준으로 주요 관절의 행동과 관측을 그려 보거나 재생합니다. 차원, 관절 순서, 단위, 샘플링 시점과 제어기에 맞는 행동 표현인지 확인합니다. 실측과 합성을 섞을 때는 로봇 기종와 출처를 남기고 원본 에피소드 또는 수집 세션 단위로 분할합니다. [공식 G1 카드](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-Teleop-G1) · [GR00T 모델](groot-model.md)

## 데이터셋 상세

<a id="yam-bimanual"></a>
### YAM Bimanual FailureGen (Unannotated)

[에피소드 0의 영상](https://huggingface.co/datasets/nvidia/yam-bimanual-failuregen-unannotated/blob/2a561788b790b95742c5fae986933d1b36e2fa77/videos/chunk-000/observation.images.overhead/episode_000000.mp4)에서 16.33초로 이동해 보세요. 490번 프레임에서 두 그리퍼가 릴을 사이에 두고 만납니다. 위에서 촬영한 영상과 양쪽 손목 영상을 같은 프레임 번호로 비교해 보세요. 이 에피소드의 영상 세 개는 각각 859프레임이고, [Parquet 파일](https://huggingface.co/datasets/nvidia/yam-bimanual-failuregen-unannotated/blob/2a561788b790b95742c5fae986933d1b36e2fa77/data/chunk-000/episode_000000.parquet)도 859행입니다.

팔 하나에 관절값 6개와 그리퍼 값 1개가 있습니다. [항목 순서](https://huggingface.co/datasets/nvidia/yam-bimanual-failuregen-unannotated/blob/2a561788b790b95742c5fae986933d1b36e2fa77/meta/info.json)를 보면 0부터 셀 때 오른쪽 그리퍼는 13번입니다. 490번 프레임에서 오른쪽 그리퍼의 상태값은 0.751, 명령값은 0.746입니다. 소수점 셋째 자리까지 반올림한 값입니다. 상태값은 로봇이 실제로 측정한 값이고, 명령값은 제어기가 요청한 값입니다.

작업 설명은 있지만 실패 시점이나 작업 단계, 성공 여부를 표시한 라벨은 없습니다. 에피소드 0에서 `next.done`은 마지막 858번 프레임에서만 참이고 `next.reward`는 내내 0입니다. 성공 여부를 판정하려면 ‘그리퍼가 놓은 뒤에도 릴이 통 안에 남아 있는가’처럼 기준을 따로 정해야 합니다. FailureGen의 YAM 동역학 모델을 쓰려면 관절과 그리퍼 명령값 14개를 그대로 넣을 수 없습니다. [입력 준비 안내](https://huggingface.co/datasets/nvidia/yam-bimanual-failuregen-unannotated#intended-use-and-preparation)에 따라 로봇 팔 끝의 상대적인 움직임을 나타내는 20차원 명령으로 변환하고 정규화해야 합니다.

[NVIDIA Corporation · YAM Bimanual FailureGen](https://huggingface.co/datasets/nvidia/yam-bimanual-failuregen-unannotated) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

<a id="physicalai-robotics-gr00t-x-embodiment-sim"></a>
### PhysicalAI-Robotics-GR00T-X-Embodiment-Sim

여러 로봇 기종의 GR00T 후학습용 시뮬레이션 궤적.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-GR00T-X-Embodiment-Sim](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-X-Embodiment-Sim)

<a id="physicalai-gr00t-tuned-tasks"></a>
### PhysicalAI-GR00T-Tuned-Tasks

GR1 탁상 조작을 위한 멀티모달 궤적.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-GR00T-Tuned-Tasks](https://huggingface.co/datasets/nvidia/PhysicalAI-GR00T-Tuned-Tasks)

<a id="physicalai-robotics-gr00t-gr1"></a>
### PhysicalAI-Robotics-GR00T-GR1

GR1 로봇 작업을 촬영한 제3자 시점 영상.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-GR00T-GR1](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-GR1)

<a id="physicalai-robotics-gr00t-teleop-g1"></a>
### PhysicalAI-Robotics-GR00T-Teleop-G1

원격 조작으로 수집한 Unitree G1 시연.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-GR00T-Teleop-G1](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-Teleop-G1)

![PhysicalAI-Robotics-GR00T-Teleop-G1 official example](https://cdn-uploads.huggingface.co/production/uploads/67b8da81d01134f89899b4a7/nnQttu2PywkTLVMcuNL42.jpeg)

이미지 출처: [PhysicalAI-Robotics-GR00T-Teleop-G1](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-Teleop-G1)

<a id="gr00t-n1-7-appletoplate"></a>
### GR00T-N1.7-AppleToPlate

G1 사과 옮기기 원격 조작 시연.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [GR00T-N1.7-AppleToPlate](https://huggingface.co/datasets/nvidia/GR00T-N1.7-AppleToPlate)

<a id="physicalai-robotics-gr00t-teleop-sim"></a>
### PhysicalAI-Robotics-GR00T-Teleop-Sim

시뮬레이션 원격 조작 시연.

**라이선스·접근:** CC-BY-NC-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-GR00T-Teleop-Sim](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-Teleop-Sim)

<a id="physicalai-robotics-gr00t-teleop-gr1"></a>
### PhysicalAI-Robotics-GR00T-Teleop-GR1

GR1 원격 조작 데이터.

**라이선스·접근:** CC-BY-NC-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-GR00T-Teleop-GR1](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-Teleop-GR1)

<a id="physicalai-robotics-gr00t-eval"></a>
### PhysicalAI-Robotics-GR00T-Eval

GR00T 로봇 평가 데이터.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-GR00T-Eval](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-Eval)

![PhysicalAI-Robotics-GR00T-Eval official example](https://huggingface.co/datasets/nvidia/EVAL-175/resolve/main/gr1_behavior/0_Open%20the%20box.png)

이미지 출처: [PhysicalAI-Robotics-GR00T-Eval](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GR00T-Eval)

<a id="physicalai-robotics-manipulation-kitchen"></a>
### PhysicalAI-Robotics-Manipulation-Kitchen

LeRobot 형식의 주방 조작 시뮬레이션 궤적.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-Manipulation-Kitchen](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Kitchen)

![Robot dishwasher manipulation demonstration](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Kitchen/resolve/main/assets/episode_000009.gif)

이미지 출처: [PhysicalAI-Robotics-Manipulation-Kitchen](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Kitchen)

<a id="physicalai-robotics-manipulation-singlearm"></a>
### PhysicalAI-Robotics-Manipulation-SingleArm

단일 로봇 팔 조작 시뮬레이션 데이터.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-Manipulation-SingleArm](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-SingleArm)

<a id="physicalai-robotics-manipulation-objects"></a>
### PhysicalAI-Robotics-Manipulation-Objects

물체 집어 옮기기 시뮬레이션 궤적.

**라이선스·접근:** 라이선스 미확인; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-Manipulation-Objects](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Objects)

![PhysicalAI-Robotics-Manipulation-Objects official example](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Objects/resolve/main/assets/episode_000028.gif)

이미지 출처: [PhysicalAI-Robotics-Manipulation-Objects](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Objects)

<a id="physicalai-robotics-manipulation-augmented"></a>
### PhysicalAI-Robotics-Manipulation-Augmented

합성·주석 처리된 큐브 쌓기 시연.

**라이선스·접근:** 라이선스 미확인; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-Manipulation-Augmented](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Augmented)

<a id="physicalai-robotics-manipulation-kitchen-demos"></a>
### PhysicalAI-Robotics-Manipulation-Kitchen-Demos

사람의 원격 조작으로 수집한 주방 작업 시연.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-Manipulation-Kitchen-Demos](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Manipulation-Kitchen-Demos)

<a id="physicalai-robotics-graspgen"></a>
### PhysicalAI-Robotics-GraspGen

여러 그리퍼와 물체에 대한 파지 후보.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-GraspGen](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GraspGen)

![PhysicalAI-Robotics-GraspGen official example](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GraspGen/resolve/main/assets/cover.png)

이미지 출처: [PhysicalAI-Robotics-GraspGen](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-GraspGen)

<a id="physicalai-robotics-locomanipulation-grail"></a>
### PhysicalAI-Robotics-Locomanipulation-GRAIL

로봇 이동·조작 동작 데이터.

**라이선스·접근:** CC-BY-NC-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-Locomanipulation-GRAIL](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Locomanipulation-GRAIL)

![PhysicalAI-Robotics-Locomanipulation-GRAIL official example](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Locomanipulation-GRAIL/resolve/main/assets/videos/pickup_table.gif)

이미지 출처: [PhysicalAI-Robotics-Locomanipulation-GRAIL](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Locomanipulation-GRAIL)

<a id="physicalai-robotics-open-h-embodiment"></a>
### PhysicalAI-Robotics-Open-H-Embodiment

수술 로봇·초음파 자율화 데이터 이니셔티브.

**라이선스·접근:** CC-BY-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-Open-H-Embodiment](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-Open-H-Embodiment)

<a id="physicalai-robotics-mindmap-gr1-drill-in-box"></a>
### PhysicalAI-Robotics-mindmap-GR1-Drill-in-Box

GR1 드릴을 상자에 넣는 작업 궤적.

**라이선스·접근:** CC-BY-NC-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-mindmap-GR1-Drill-in-Box](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-mindmap-GR1-Drill-in-Box)

<a id="physicalai-robotics-mindmap-gr1-stick-in-bin"></a>
### PhysicalAI-Robotics-mindmap-GR1-Stick-in-Bin

GR1 막대를 통에 넣는 작업 궤적.

**라이선스·접근:** CC-BY-NC-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-mindmap-GR1-Stick-in-Bin](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-mindmap-GR1-Stick-in-Bin)

<a id="physicalai-robotics-mindmap-franka-mug-in-drawer"></a>
### PhysicalAI-Robotics-mindmap-Franka-Mug-in-Drawer

Franka 머그잔을 서랍에 넣는 작업 궤적.

**라이선스·접근:** CC-BY-NC-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-mindmap-Franka-Mug-in-Drawer](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-mindmap-Franka-Mug-in-Drawer)

<a id="physicalai-robotics-mindmap-franka-cube-stacking"></a>
### PhysicalAI-Robotics-mindmap-Franka-Cube-Stacking

Franka 큐브 쌓기 작업 궤적.

**라이선스·접근:** CC-BY-NC-4.0; 공개.  
**공식 데이터셋 카드:** [PhysicalAI-Robotics-mindmap-Franka-Cube-Stacking](https://huggingface.co/datasets/nvidia/PhysicalAI-Robotics-mindmap-Franka-Cube-Stacking)
