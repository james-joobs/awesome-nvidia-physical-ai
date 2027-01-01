# 로봇 파운데이션 모델 선택과 평가

[← 모델 목록](../../CATALOG.ko.md#로봇-파운데이션-모델과-vla) · [English](../en/robot-foundation-models.md)

먼저 어떤 로봇으로 무슨 작업을 시험할지 정하세요. 카메라와 그리퍼 구성에 맞는 체크포인트나 벤치마크용 체크포인트로 공식 예제를 실행해 보세요. 첫 결과를 저장해 두면 새 시연을 모으거나 파인튜닝한 뒤 성능이 얼마나 달라졌는지 비교할 수 있습니다.

| 가지고 있는 것 | 시작점 | 처음 확인할 결과 |
|---|---|---|
| SO-100 또는 SO-101 시연 | [LeRobot의 SmolVLA](https://huggingface.co/docs/lerobot/smolvla) 또는 로봇에 맞는 [MolmoAct 2](https://huggingface.co/allenai/MolmoAct2) 체크포인트 | 관절 순서와 그리퍼 규약이 일치하는 행동 시퀀스 |
| LIBERO 시뮬레이션 벤치마크 | [π₀.₅-LIBERO](physical-intelligence-pi.md) 또는 [Cosmos Policy LIBERO](https://huggingface.co/nvidia/Cosmos-Policy-LIBERO-Predict2-2B) | 체크포인트가 지원하는 벤치마크 작업의 실행 결과 |
| DROID 관측 샘플 | [GR00T N1.7](groot-model.md), [π₀.₅-DROID](physical-intelligence-pi.md) 또는 [Cosmos 3 Edge Policy DROID](https://huggingface.co/nvidia/Cosmos3-Edge-Policy-DROID) | 샘플의 관측 스키마와 일치하는 궤적 |
| Isaac Lab 조작 환경 | 정책 인터페이스가 맞는 [Isaac Lab-Arena](isaac-lab-arena.md) | 고정된 장면 변형과 재현 가능한 초기화 조건에서 측정한 성공률 |

## 관측값을 행동으로 바꾸고 평가하기

1. **입력을 맞춥니다.** 체크포인트와 공식 예제에서 카메라 이름과 순서, 이미지 전처리, 지시문, 로봇 상태 필드와 정규화 방식을 확인합니다.
2. **폐루프 제어 전에 행동 값을 읽어 봅니다.** 목표가 절댓값인지 현재 상태에서 바뀔 양인지 구분하세요. 단위와 좌표계, 관절 순서, 그리퍼 규약도 확인합니다. 모델이 한 번에 몇 스텝을 예측하고 다음 관측까지 그중 몇 스텝을 실행하는지 기록하세요.
3. **공식 예제를 실행해 기준 결과를 남깁니다.** 체크포인트 버전, 대상 로봇, 행동 주기, 추론 지연, 성공 기준과 초기화 조건을 기록하세요. 이후 물체 위치나 조명처럼 작업 조건을 하나씩 바꿔 같은 절차로 평가합니다.
4. **접근 방법과 이용 조건을 확인합니다.** 코드 라이선스와 사용할 체크포인트의 모델 카드를 각각 읽고, 해당할 경우 백본과 데이터 조건도 확인합니다. 공개 연구 페이지, 호스팅 API, 다운로드 가능한 가중치는 재현 방법이 각각 다릅니다.

### 같은 지시를 받은 다른 로봇도 바로 움직일 수 있을까요?

VLA는 보통 카메라 영상과 작업 지시, 체크포인트에 필요한 로봇 상태를 받아 행동을 예측합니다. 한 번에 예측한 여러 시점의 행동을 **액션 청크**라고 합니다. 예를 들어 배열의 크기가 `[8, 7]`이면 여덟 번의 제어 스텝마다 값이 일곱 개씩 들어 있습니다. 각 열이 가리키는 축이나 관절, 절대 목표와 변화량의 구분, 단위와 정규화 여부는 모델과 로봇 설정에서 확인하세요.

GR00T N1.6-DROID는 DROID의 제어 규약을 따릅니다. π 계열은 작업에 맞는 체크포인트와 관측 어댑터를 골라야 합니다. 배열의 모양이 같아도 제어 규약이 다르면 로봇이 다르게 움직일 수 있습니다. 저장한 관측 하나로 입력 키와 배열 모양을 확인한 뒤 시뮬레이션에서 작업 성공 조건을 검사하세요. [GR00T 데이터 설정](https://github.com/NVIDIA/Isaac-GR00T/blob/main/getting_started/data_config.md) · [Physical Intelligence openpi](https://github.com/Physical-Intelligence/openpi)

### GR00T N1.7 시뮬레이션 예제 따라가기

Apache-2.0으로 공개된 참조 워크플로는 Isaac Lab에서 시연을 기록하고 LeRobot 데이터로 변환한 뒤 정책을 파인튜닝하는 과정을 보여줍니다. G1은 사과까지 걸어가 집은 뒤 접시에 놓고, H2 Plus는 사과를 한 손에서 다른 손으로 건넨 뒤 접시에 놓습니다. G1의 모델과 데이터셋을 받으려면 Hugging Face에서 이용 조건에 동의해야 합니다. H2 Plus 자료는 바로 다운로드할 수 있으며, 공식 저장소에서는 학습된 H2 Plus 정책의 평가가 아직 검증되지 않았다고 안내합니다. [공식 워크플로](https://nvidia-isaac.github.io/GR00T-E2E-Reference-Workflow/) · [G1 모델 카드](https://huggingface.co/nvidia/GR00T-E2E-Reference-Workflow-SIM-G1-N1.7-AppletoPlate-Model) · [H2 Plus 모델 카드](https://huggingface.co/nvidia/GR00T-E2E-Reference-Workflow-SIM-H2-N1.7-AppleHandoverPlate-Model)

## Cosmos Policy

초기 [Cosmos Policy](https://github.com/NVlabs/cosmos-policy)는 Cosmos-Predict2를 로봇 조작에 맞게 후학습한 정책입니다. ALOHA 플래닝 경로는 미래 관측과 가치 추정치를 이용해 후보 행동을 비교합니다. [LIBERO 체크포인트](https://huggingface.co/nvidia/Cosmos-Policy-LIBERO-Predict2-2B#license)에는 NVIDIA One-Way Noncommercial License가 적용되고, 코드는 [Apache-2.0](https://github.com/NVlabs/cosmos-policy/blob/18a2accadf4e7a3531e56754102af5a24d2316da/LICENSE)입니다.

[Cosmos 3 Edge Policy DROID](https://huggingface.co/nvidia/Cosmos3-Edge-Policy-DROID)와 [Nano Policy DROID](https://huggingface.co/nvidia/Cosmos3-Nano-Policy-DROID)는 OpenMDW-1.1로 공개된 DROID 행동 정책입니다. [Cosmos 3 대화형 시뮬레이션 체크포인트](https://huggingface.co/blog/nvidia/cosmos-interactive-world-simulation)는 행동이나 시뮬레이션 제어값에서 관측을 생성합니다. 예를 들어 Sim-Bimanual은 로봇이나 카메라의 행동을 받아 다음 관측에 사용할 영상을 예측합니다.

## 다른 VLA

- **OpenVLA**는 7B 조작 기준 모델과 추론·파인튜닝 코드를 제공합니다. 모델 카드에는 MIT가 표시되며, 저장소는 Llama 2 조건도 적용된다고 명시합니다. [모델 카드](https://huggingface.co/openvla/openvla-7b) · [원본 저장소 이용 조건](https://github.com/openvla/openvla#pretrained-vlas)
- **MolmoAct 2**는 깊이 정보를 활용하며 베이스와 로봇별 체크포인트를 제공합니다. 사용할 로봇이나 평가 환경에 맞는 체크포인트를 고릅니다. [모델 카드](https://huggingface.co/allenai/MolmoAct2)
- **X-VLA**는 로봇 기종별 소프트 프롬프트를 사용합니다. 실행할 구현이 지원하는 관측과 행동 방식을 확인합니다. [베이스 모델 카드](https://huggingface.co/2toINF/X-VLA-Pt) · [LeRobot 연동](https://huggingface.co/docs/lerobot/xvla)

## 월드 액션 모델

비디오 액션 모델(VAM)은 영상에서 배운 특징으로 장면이 어떻게 바뀔지 예측하고 로봇에 보낼 명령을 만듭니다. **FLUX-mimic**에서는 영상 백본이 작업 지시와 최근 카메라 프레임을 받습니다. 행동 예측 모듈은 백본의 중간 특징과 로봇 상태를 바탕으로 궤적을 예측합니다. 학습에는 영상과 행동을 모두 씁니다. 명령을 만들 때는 영상 노이즈를 한 차례 제거하며 얻은 특징만으로도 충분해 전체 영상을 생성할 필요가 없습니다. [산업 조작 연구와 구성도](https://www.mimicrobotics.com/blog/video-action-models-for-data-efficient-industrial-manipulation)

| 이름 | 2026년 11월 17일 기준 공개 범위 |
|---|---|
| **FLUX 3** | 이미지·영상·오디오를 다루는 Black Forest Labs의 멀티모달 백본입니다. FLUX-mimic-x, FLUX-mimic, FLUX 3 Action이 이 모델을 기반으로 합니다. [FLUX 3 × mimic 협업 발표](https://bfl.ai/blog/flux-3-mimic) |
| **FLUX-mimic-x** | mimic robotics가 11월 16일(UTC)에 공개한 7B 모델 프리뷰입니다. FLUX 3에 개선된 mimic-video 학습 방식을 적용했습니다. 개발팀은 RoboLab의 실시간 ‘System 1’ 모델 중 1위라고 발표했습니다. 확인 당시 공개 리더보드에는 이 이름의 결과가 없었으며, 다운로드 가능한 코드·가중치와 이용 조건은 미확인입니다. [mimic 공식 발표](https://x.com/mimicrobotics/status/2122343940653224018) · [NVIDIA RoboLab 리더보드](https://research.nvidia.com/labs/srl/projects/robolab/leaderboard.html) |
| **FLUX-mimic** | mimic robotics와 Black Forest Labs가 앞서 발표한 산업 조작 연구 모델입니다. BMW Group과 진행한 연구에서 영상·행동을 함께 학습하는 구조와 네 가지 작업의 결과를 공개했습니다. 이 모델의 코드·가중치는 공개 여부가 미확인입니다. [논문](https://arxiv.org/abs/2611.15974) · [프로젝트와 시연](https://www.mimicrobotics.com/blog/video-action-models-for-data-efficient-industrial-manipulation) |
| **FLUX 3 Action** | Black Forest Labs가 별도로 공개한 7B 모델입니다. 코드는 Apache-2.0이며, SO-101·DROID 가중치는 Hugging Face 접근 절차와 FLUX Kommunity License v1.0이 적용됩니다. BFL은 NVIDIA의 Jetson 통합 지원과 Isaac Lab·RoboLab을 활용한 평가를 공개 자료에 명시했습니다. [공식 발표와 기술 자료](https://bfl.ai/models/flux-3-action) · [코드](https://github.com/black-forest-labs/flux-action) · [SO-101](https://huggingface.co/black-forest-labs/flux-3-action-so101) · [DROID](https://huggingface.co/black-forest-labs/flux-3-action-droid) |
| **mimic-video** | 앞서 공개한 연구 구현입니다. NVIDIA Cosmos Predict2를 기반으로 하며 코드는 Apache-2.0입니다. 영상 백본을 고정하고 중간 특징에서 행동을 예측하는 모듈을 학습하는 절차가 공개되어 있습니다. 가중치 이용 조건은 각 체크포인트에서 확인합니다. [논문](https://arxiv.org/abs/2512.15692) · [코드](https://github.com/mimic-video/mimic-video) |

### NVIDIA 정책과 비교할 만한 공개 모델

- **Cosmos3-Edge-Policy-DROID(4B)**와 **Cosmos3-Nano-Policy-DROID(16B)**는 NVIDIA가 OpenMDW-1.1로 공개한 DROID 조작 체크포인트입니다. 공식 예제에서 정책을 서버에 띄우고 RoboLab 클라이언트를 연결하는 과정을 확인할 수 있습니다. [Edge](https://huggingface.co/nvidia/Cosmos3-Edge-Policy-DROID) · [Nano](https://huggingface.co/nvidia/Cosmos3-Nano-Policy-DROID) · [정책 실행 예제](https://nvidia.github.io/cosmos-framework/action_policy_droid_server/)
- **GR00T 2 / Turbo**는 11월 9일에 발표된 NVIDIA의 Cosmos 기반 월드 액션 모델입니다. NVIDIA Research는 2026년 12월에 코드를 공개할 예정이라고 안내합니다. 다운로드 가능한 가중치와 적용 약관은 아직 확인되지 않았습니다. [연구와 시연](https://research.nvidia.com/labs/gear/gr00t-2/) · [GR00T 가이드](groot-model.md)
- **DreamZero-DROID**는 NVIDIA GEAR가 영상과 행동을 함께 예측하도록 만든 연구용 기준 모델입니다. 참조 코드는 Apache-2.0이며, 모델 카드의 14B 가중치는 다운로드할 수 있고 CC BY-NC 4.0이 적용됩니다. [프로젝트](https://dreamzero0.github.io/) · [코드](https://github.com/dreamzero0/dreamzero) · [체크포인트와 이용 조건](https://huggingface.co/GEAR-Dreams/DreamZero-DROID)
- **Praxis-1**은 영상과 행동을 함께 예측하는 Runway의 27.3B 모델입니다. 코드와 베이스·DROID·YAM 가중치는 Apache-2.0이며, 가중치 다운로드에는 Hugging Face 접근 절차가 있습니다. 11월 11일 공개 자료에 LeRobot 연동과 RTX 5090·Jetson Thor 실행 환경이 안내되어 있습니다. [공식 발표](https://runway.com/news/company-news/praxis-1-is-now-available) · [체크포인트 모음](https://huggingface.co/collections/runwayml/praxis-1)

### 평가 결과에서 무엇을 보면 될까요?

**카메라 프레임 + 작업 지시 + 로봇 상태 → 정책 → 행동 묶음 → 시뮬레이터에서 실행 → 다음 관측.** 물체를 집어 그릇에 넣는 작업을 예로 들면, 정책은 카메라 영상과 현재 자세를 보고 일련의 동작을 내놓습니다. 성공 여부는 시뮬레이터가 명령을 실행하고 난 뒤 물체가 실제로 어디에 놓였는지로 판단합니다. 정책이 따로 예측한 영상은 장면이 어떻게 바뀔지 보여주는 출력입니다.

11월 17일에 확인한 RoboLab 공개 집계에서는 Praxis-1이 **555/1,200회**, FLUX 3 Action이 **515/1,200회**, Cosmos3-Nano-Policy가 **441/1,200회**, Cosmos3-Edge-Policy가 **275/1,200회** 성공했습니다. 모두 시뮬레이션에서 발표된 결과입니다. 직접 비교할 때는 정책 버전, 지시문 설정, 평가 횟수, 하드웨어를 함께 기록합니다. [RoboLab-120 리더보드](https://research.nvidia.com/labs/srl/projects/robolab/leaderboard.html) · [정책 클라이언트 인터페이스](https://github.com/NVlabs/RoboLab/blob/main/policies/README.md) · [브라우저에서 GR00T 실행 결과 판정하기](labs/gr00t-placement.md#first-exercise)

RoboLab v0.3.3에서는 물체의 초기 배치를 시드로 재현하고 조명 프리셋을 선택할 수 있습니다. 같은 조건에서 다시 비교할 수 있도록 성공률과 함께 벤치마크 버전, 시드, 조명 설정을 남깁니다. [v0.3.3 릴리스 노트](https://github.com/NVlabs/RoboLab/releases/tag/v0.3.3)

<!-- research-events:023b7a1b3dcc2b774d03c226,02f211c38399e2b8db717f2a,06df69264017db131a59c9ec,25e98befe28f4b43e1ab112d,37e550bd43ed50918ed176c6,3dd92d1b6ac116f83aa4eadb,41e30500a422c7d4deb10a09,47260c73db2ee5a75f9ab2ef,4d9fef112e9b4667a98343d3,4de9878e5cdcdf5f1bbfc183,6602b2bb9ca155264ffe327f,7e978ad369b211dd042dbe2b,7f06732617499a4f9179ad8d,8045da058393aa3f49e77c1f,858d9fcd99453a4969b4e9c8,8c15476cf64f6c5838d50720,8f9e4ef230eb77e7f1f2be48,8fd2b237c86d4514e65369d1,96098f95415b8fe763007ddd,9d4d67bde8948aedff55f3e8,9d582b739490eac22e959e43,a3262c9cd887fc843c8427b0,ab43b99cf22accdaec6aa30c,b7696ef1e20e0452493cdb0d,b80a6941b29a78d524c4e938,bcf72deccd9bd61cdbc0c632,bffae56a4b305d48262e7131,caaef3cb98a20d92901b1b9e,cafdf7aad50c64a621b898a3,ccfd18439319bbf6601d5c1d,df4510cd6508bfaf472a6198,f0d1044dea1d5ba0419e40e3,f7141be847c5de5f108f2aeb,f8242312d1e37538045c785d,fa4daa163823614eae7ca287,fdf0c4d9e6c96d0f5f15d8bf -->

## 최근 월드 액션 연구

**최근 자료 확인: 2027년 1월 1일.** 논문·코드·가중치·데이터의 공개 범위와 이용 조건은 각 항목의 공식 자료에 따릅니다.

먼저 바꾸고 싶은 단계를 고르세요. 새 카메라 영상을 만들려면 BirdDreams나 OmniDreams, 시연 영상에 라벨을 붙이려면 FLORA, 로봇 작업이 어디까지 끝났는지 평가하려면 Grana부터 볼 수 있습니다. 각 행의 마지막 열에서 논문과 시연, 다운로드 가능한 자료를 찾을 수 있습니다.

| 연구 | 파이프라인에서 하는 일 | 확인하거나 활용할 수 있는 자료 |
|---|---|---|
| **[WorldRW](https://worldrw.github.io/)** (2026-12-31) | 이미지 한 장과 카메라 경로를 주면 3D 가우시안 장면에서 깊이를 읽고 새 영상 구간을 만들 때마다 장면을 갱신합니다. | [논문 그림 2 · CC BY 4.0](https://arxiv.org/html/2612.51197v1#S1.F2) · [코드 공개 예정](https://github.com/Dongjiahua/worldrw). 가중치 공개 여부는 확인되지 않았습니다. <!-- research-events:b2b84ba32e3cdc5173a8774f --> |
| **Dex-DAgger** (2026-12-07) | 실행 중인 GR00T 2 정책과 사람이 고친 손동작 → 보정한 로봇 손 궤적 기록 → 기존 시연과 보정 기록으로 정책 재학습 | [Method에서 드라이버 동작을 고치는 장면 보기](https://research.nvidia.com/labs/gear/dex-dagger/#method) · [논문 · CC BY 4.0](https://arxiv.org/html/2612.10550v1) · 하드웨어와 코드 공개 예정. <!-- research-events:571175dba3e35d66c47111d9 --> |
| **MAWAM** (2026-11-20) | 작업 지시와 로봇별 카메라 영상·상태·역할 → 팀 전체의 다음 동작과 화면을 함께 예측 → 로봇별 실행 명령 시퀀스와 시간축을 맞춘 미래 영상 | [논문 3.1절 · 로봇들의 동작과 다음 화면](https://arxiv.org/html/2611.25105v2#S3.SS1) · [논문 · arXiv 비독점 배포 라이선스](https://info.arxiv.org/help/license/index.html#licenses-available) · [로봇 시연](https://research.nvidia.com/labs/lpr/mawam/#real). 코드 공개 예정, 가중치 배포 미확인. <!-- research-events:421de2cb44780c59613dc8c0,42595dfa6d01d5e4f3877d54 --> |
| **Seoul World Model 2** (2026-12-03)   | 말로 설명한 가상의 상황을 실제 서울 배경에 그립니다. 지리 정보로 카메라 경로를 정하고, 같은 상황을 거리와 항공 시점에서 어떻게 보여주는지 데모에서 확인할 수 있습니다. | [논문](https://arxiv.org/abs/2612.05086) ([CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/)) · KAIST·네이버 등의 연구. [프로젝트와 시연](https://seoul-world-model-2.github.io/). 코드 공개 예정, 가중치·데이터 배포 여부 미확인 |
| **USDCraft v2** (2026-12-02)   | 수건은 휘는 막으로, 케이블은 굽는 막대로 지정합니다. 공식 뷰어의 Simulation에서 USD가 접기·집기 동작을 어떻게 재현하는지 보세요. | [논문](https://arxiv.org/abs/2612.03411) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [프로젝트](https://nvlabs.github.io/USDCraft/v2/) · [Apache-2.0 소스](https://github.com/NVlabs/USDCraft/blob/8522224eb333df7752bd7b8fe291720e3e54e467/LICENSE) · [공개 데이터](https://huggingface.co/datasets/nvidia/USDCraft-Daily-10K) (Apache-2.0) |
| **DexEngine** (2026-11-25)   | 사람이 물체를 집을 때 손과 물체가 움직인 경로를 로봇 관절에 맞추고 Isaac Lab에서 접촉을 다시 계산합니다. 논문 구성도에서 손가락이 물체 안으로 파고든 자세가 보정 후 어떻게 바뀌는지 살펴보세요. | [논문](https://arxiv.org/abs/2611.33579) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [Apache-2.0 코드](https://github.com/wongyun-yu/DexEngine/blob/038fbb98991b169988fc0175da56a4ae1fc1d9ba/LICENSE) · [데이터와 출처별 약관](https://huggingface.co/datasets/Wongyun/DexEngine#license). 배포본은 6개 출처에 한정되며 접근 동의 필요 |
| **OmniDreams** (2026-11-12 개정)   | 차량이 움직이면 AlpaSim이 다음 장면 상태를 넘기고, OmniDreams가 그 조건의 카메라 영상을 생성합니다. 정책이 그 영상을 보고 다시 행동하는 순서를 연구 소개에서 확인하세요. | [논문](https://arxiv.org/abs/2606.03159v4) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [NVIDIA 연구 소개](https://research.nvidia.com/labs/sil/projects/omnidreams-blog/) · [Apache-2.0 코드](https://github.com/nv-tlabs/omni-dreams/blob/50f36212c03012a85f12fe3b33e9deb23c8da749/LICENSE) · [가중치](https://huggingface.co/nvidia/omni-dreams-models)는 접근 동의 필요, NVIDIA Open Model License 적용 |
| **Grana** (2026-11-18)   | 여러 카메라의 영상으로 각 작업 단계를 얼마나 마쳤는지 평가합니다. 한 단계에서 실수하면 이미 끝낸 단계의 점수와 전체 보상은 각각 어떻게 바뀔까요? 프로젝트 예시에서 두 점수를 비교해 보세요. | [논문](https://arxiv.org/abs/2611.24926) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)) · [프로젝트](https://research.nvidia.com/labs/gear/grana/) · [저장소](https://github.com/NVlabs/Grana) ([Apache-2.0](https://github.com/NVlabs/Grana/blob/4cdd66a850070fa691aa3b263b0b0dbc4a83296d/LICENSE) 원본 코드). 백본·제3자 구성요소는 별도 조건; 학습된 Grana 가중치와 데이터셋 배포는 확인되지 않음 |
| **FLORA** (2026-10-22)   | 시연 영상에서 TempSeg가 동작별로 구간을 나누면 Captioner가 각 구간에 시간과 동작 설명을 붙입니다. Rewarder는 성공 여부와 수행 품질을 따로 기록합니다. 영상에서 동작이 바뀌는 시점과 라벨의 경계를 비교해 보세요. | [논문](https://arxiv.org/abs/2610.31779) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [프로젝트](https://research.nvidia.com/labs/gear/flora/) · [저장소](https://github.com/NVlabs/Flora) · [TempSeg](https://huggingface.co/nvidia/Flora-TempSeg) · [Captioner](https://huggingface.co/nvidia/Flora-Captioner) · [Rewarder](https://huggingface.co/nvidia/Flora-Rewarder) 공개. 추론 코드 [NVIDIA License §3.3](https://github.com/NVlabs/Flora/blob/d8b755ec9a990418b1f31c7f48c75341c7229ea6/LICENSE); 가중치는 세 모델 카드의 NVIDIA One-Way Noncommercial 조건. 비상업 연구·평가만 허용하며 학습 코드는 포함하지 않음 |
| **WorldTrace** (2026-11-11 개정)   | 카메라가 한참 이동했다가 처음 본 장소로 돌아와도 장면이 그대로일까요? WorldTrace는 영상 모델을 다시 학습하지 않고 이전 프레임의 캐시에서 중요한 관측을 남기고 중복된 정보는 압축합니다. | [논문](https://arxiv.org/abs/2608.07408v2) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [공식 프로젝트·데모](https://research.nvidia.com/labs/sil/projects/WorldTrace/). 코드·가중치 배포 링크와 해당 라이선스는 공식 페이지에서 확인되지 않음 |
| **LiDARVerse** (2026-10-13)   | 지도나 이전 센서 기록을 조건으로 다음 LiDAR 스윕을 생성합니다. 모델 카드에서 사용할 체크포인트가 지원하는 센서 입력을 먼저 확인하세요. 공개 PAI 가중치는 거리 정보만 다룹니다. | [논문](https://arxiv.org/abs/2610.19201) ([arXiv 배포 조건](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)) · [저장소](https://github.com/nv-tlabs/lidarverse) ([Apache-2.0](https://github.com/nv-tlabs/lidarverse/blob/423f72ccdfc2a11322e90ca4f3e13296ba95b7fc/LICENSE)) · [공개 가중치](https://huggingface.co/nvidia/lidarverse). [가중치 카드](https://huggingface.co/nvidia/lidarverse/blob/4de73fd566aabc60563f04fa48e0e383326d9f68/README.md)의 태그는 OpenMDW-1.1, 본문은 NVIDIA Open Model License로 표기가 달라 조건 확인 필요. [예제 데이터](https://huggingface.co/datasets/nvidia/Cosmos-Transfer-LidarGen-Example)는 접근 동의와 별도 이용 조건 필요 |
| **USDCraft / USDCraft-10K** (논문 2026-10-08; 데이터 확인 2026-11-21)   | 텍스트·사진 또는 메시·사진을 받아 관절과 물리 속성을 담은 USD를 만듭니다. 데이터셋에서 이미 생성된 에셋을 열어 관절과 충돌체, 질량 값을 찾아보세요. | [논문](https://arxiv.org/abs/2610.11322) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) · [공식 프로젝트](https://nvlabs.github.io/USDCraft/v1/) · [저장소](https://github.com/NVlabs/USDCraft) ([Apache-2.0](https://github.com/NVlabs/USDCraft/blob/46fec187bdce40845c30863a56143047edc4a263/LICENSE)) · [데이터셋](https://huggingface.co/datasets/nvidia/USDCraft-10K) ([Apache-2.0 선언](https://huggingface.co/datasets/nvidia/USDCraft-10K/blob/9265e910275b28e1317893141e1a838da9e657c1/README.md)). 외부 모델·API·입력 이미지 조건은 별도 확인 |
| **BirdDreams: Joint Perspective and BEV Video Generation for a Plausible, Reactive Driving World Model** | 카메라 사진 한 장으로 차량 시점의 영상과 도로를 위에서 내려다본 영상(BEV)을 함께 만듭니다. 데모에서 자차 경로를 바꾼 뒤 주변 차량 한 대를 골라 두 화면에서 움직임을 따라가 보세요. | 프리프린트 공개 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [프로젝트 페이지](https://research.nvidia.com/labs/sil/projects/birddreams/) · 코드 공개 여부 미확인 · 가중치 공개 여부 미확인 · [공식 출처](https://arxiv.org/abs/2611.14815) |
| **PGX: Physically Grounded Execution for Long-Horizon Humanoid Loco-Manipulation**   | 휴머노이드가 걷고 물체를 다루는 과제를 여러 단계로 나눕니다. 상태 머신이 다음 단계로 넘어갈 조건을 판단하고, VLA는 현재 조작 동작을 만듭니다. 논문의 Unitree G1 실험에서 전환과 복구 조건을 확인하세요. | 프리프린트 공개 · [arXiv 배포 약관](https://arxiv.org/licenses/nonexclusive-distrib/1.0/) · 코드 공개 여부 미확인 · 가중치 공개 여부 미확인 · [공식 출처](https://arxiv.org/abs/2611.26596) |
| **Vision-Language-Action Models: A Life-Cycle Survey of Design, Training and Deployment**   | VLA 22개를 관측 입력, 행동 출력, 학습 방식과 실시간 실행 조건으로 비교한 리뷰입니다. 모델을 고를 때는 내 로봇과 맞는 입력·행동 규약을 비교표에서 먼저 찾아보세요. | 프리프린트 공개 · [arXiv 배포 약관](https://arxiv.org/licenses/nonexclusive-distrib/1.0/) · 코드 공개 여부 미확인 · 가중치 공개 여부 미확인 · [공식 출처](https://arxiv.org/abs/2611.18372) |
| **PhyDEX: A Benchmark for Physical Reasoning in Vision-Language-Action Models via Dynamic Extrinsic Dexterity**   | 물체의 질량·무게중심·마찰을 바꿔 로봇 팔이 목표 지점에 물체를 던져 보낼 수 있는지 평가합니다. 논문에서 물성을 알려준 조건과 알려주지 않은 조건의 결과를 비교하세요. | 프리프린트 공개 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · 코드 공개 여부 미확인 · 가중치 공개 여부 미확인 · [공식 출처](https://arxiv.org/abs/2611.26565) |
| **Composable Driving Style for End-to-End Autonomous Driving**   | 학습한 주행 스타일을 추론 중 섞거나 강도를 조절해 새 궤적을 만듭니다. NAVSIM 결과에서 같은 장면의 가감속과 차간 거리, 주행 성능 점수가 어떻게 함께 바뀌는지 확인하세요. | 프리프린트 공개 · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · 코드 공개 여부 미확인 · 가중치 공개 여부 미확인 · [공식 출처](https://arxiv.org/abs/2610.14802) |
| **ThinkWAM** (11월 16일)   | 첫 번째 행동 묶음을 실행하면 장면이 어떻게 바뀔지 모델 내부에서 예측합니다. 이 예측을 바탕으로 실행할 행동을 다시 계산합니다. 논문에서 첫 예측과 수정한 행동을 비교해 보세요. | 원본 코드 MIT, 포함된 SIGReg는 CC BY-NC 4.0. 공개 가중치에는 Apache-2.0이 적용되며 전용 평가 설정을 제공합니다. [논문](https://arxiv.org/abs/2611.21258) · [코드와 외부 구성 요소 약관](https://github.com/HaoyunT/Thinkwam#license) · [체크포인트](https://huggingface.co/Adrain11/ThinkWAM) |
| **VLALagBench** (11월 16일 개정)   | 로봇이 명령을 기다리는 동안에도 대상은 움직입니다. 추론 지연을 넣고 LIBERO에서 동기·비동기 실행의 성공률을 비교합니다. 일부 조건의 Isaac Sim 결과도 함께 공개했습니다. | 벤치마크 코드와 결과 공개. 원본 코드·데이터·문서는 CC BY-NC 4.0이며 모델과 시뮬레이터 에셋은 별도 조건입니다. [논문](https://arxiv.org/abs/2611.03103v2) · [저장소와 라이선스](https://github.com/codestrongestx/vla-lag-bench#license) |
| **Ego2Sim2Humanoid** (11월 14일)   | 1인칭 RGB-D에서 시뮬레이션용 로봇 카메라 영상과 실행 가능한 전신 궤적을 만듭니다. 논문에서 이 데이터로 GR00T N1.7을 조정한 뒤 Unitree G1이 이동과 조작을 어떻게 수행했는지 보세요. | 논문과 평가 결과 그림 공개. 코드·데이터셋·파인튜닝 체크포인트 공개 여부 미확인. [논문](https://arxiv.org/abs/2611.19196) |
| **FOVI-Dex** (11월 12일)   | 카메라가 주시하는 영역은 더 자세히 그리면서 주변 시야도 남깁니다. 평가 영상에서 화면 전체를 같은 해상도로 렌더링할 때와 주시 영역만 자세히 그릴 때를 비교하세요. | 논문과 평가 영상 공개. 코드·가중치 공개 여부와 이용 조건 미확인. [NVIDIA Research](https://research.nvidia.com/publication/2026-11_fovi-dex-foveation-enables-efficient-perceptive-learning-dexterous-manipulation) · [프로젝트](https://fovi-dex.github.io/) |
| **SWAM** (11월 11일 개정)   | 영상만 있으면 언어와 장면의 관계를 학습하고, 사람이나 로봇의 시연에 행동 정보가 있으면 동작도 함께 학습합니다. 논문 구조도에서 영상 모듈과 행동 모듈이 어텐션을 통해 주고받는 정보를 살펴보세요. | Apache-2.0 코드와 사전 학습 데이터 일부를 공개했습니다. 데이터는 원본별 조건이 적용되며 정책 가중치의 다운로드 가능 여부와 이용 조건은 미확인입니다. [논문](https://arxiv.org/abs/2611.12870v2) · [코드](https://github.com/shaaaaron/SWAM) · [데이터 조건](https://huggingface.co/datasets/FreDERicia/SWAM-Pretrain#source-terms-and-attribution) |
| **WISE** (11월 2일)   | 후보 행동을 여러 개 만들어 예측 영상과 얼마나 맞고 과제를 얼마나 진행하는지 검사합니다. RoboLab 일부 과제에서 후보 4개를 쓴 Cosmos 3 Edge의 성공률은 6%에서 24%로, 실행 시간은 약 3.4배로 늘었다고 논문이 보고했습니다. | 프리프린트와 평가 절차 공개. 코드 공개 여부 미확인. [논문](https://arxiv.org/abs/2611.03585) |
| **DemoStream** (CoRL 2026 워크숍)   | 시뮬레이션에서 과제 계획과 동작 최적화를 병렬로 실행해 성공한 시연을 모읍니다. 연구 자료에서 시연 한 건을 골라 성공 판정부터 다음 학습에 쓰이기까지의 과정을 따라가 보세요. | 공식 연구 페이지와 논문 공개. 코드와 시연 데이터셋 공개 여부 미확인. [NVIDIA Research](https://research.nvidia.com/publication/2026-11_demostream-batched-task-and-motion-plan-optimization-automated-learning) · [논문](https://arxiv.org/abs/2610.22020) |
| **FlashRT-PAI** (2026년 10월)   | 추론에 쓰는 여러 연산을 합치고 실행 순서를 조정합니다. GR00T N1.7이나 Cosmos3-Edge에서 비교할 때는 모델 하나를 고르고 전체 추론 지연이 어떻게 바뀌는지 확인하세요. | 코드 Apache-2.0. 지연 시간을 비교할 때 모델·GPU·정밀도·런타임을 확인합니다. [논문](https://arxiv.org/abs/2610.24349) · [FlashRT 저장소](https://github.com/flashrt-project/FlashRT) |
| **ARC** (10월 8일)   | DROID 시연에 왜 특정 행동이 필요한지 설명을 달아 π₀.₅와 Cosmos3-Nano-Policy를 후학습합니다. 논문에서 같은 시연에 설명을 더했을 때 어떤 작업의 결과가 바뀌는지 보세요. | 코드·모델·데이터셋·RoboLab-Reasoning-50은 공개 예정으로 안내되어 있습니다. [프로젝트와 공개 상태](https://arc-robot-reasoning.github.io/) · [논문](https://arxiv.org/abs/2610.12386) |

[GR00T 모델 계열](groot-model.md) · [Physical Intelligence π](physical-intelligence-pi.md) · [LeRobot](lerobot.md) · [Isaac Lab](isaac-lab.md) · [Alpamayo 주행 VLA](alpamayo.md)
